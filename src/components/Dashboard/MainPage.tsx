import React, { useState, useEffect } from 'react';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import { FaWallet, FaDownload, FaList, FaCoins, FaFilter, FaFilePdf } from 'react-icons/fa';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import imglogo from '../../css/images/104.webp'
import { apiGet } from '../Authentication/Api';
import autoTable from 'jspdf-autotable';
import * as d3 from 'd3';
import html2canvas from 'html2canvas';
interface Transaction {
  hash: string;
  timestamp: string;
  from: string;
  to: string;
  amount: string;
  amount_formatted: string;
  token_symbol: string;
  status: string;
  block_number: number;
}

interface TokenBalance {
  contract_address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: string;
  balance_formatted: string;
}

interface ContractDetails {
  contract_address: string;
  blockchain: string;
  name: string;
  symbol: string;
  decimals: number;
  total_supply: string;
  total_supply_formatted: string;
  creator: string;
  creation_time: string;
  verified: boolean;
  holder_count: number;
  transfer_count: number;
  is_mintable: boolean;
  is_burnable: boolean;
}

interface ApiResponse {
  tokens: TokenBalance[];
  transactions: Transaction[];
}

interface Filters {
  fromDate: string;
  toDate: string;
  minAmount: string;
  maxAmount: string;
}
interface WalletInfoResponse {
  wallet_address: string;
  blockchain: string;
  native_token: {
    symbol: string;
    decimals: number;
    balance: number;
  };
  tokens: TokenInfo[];
}

interface TokenInfo {
  token_address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: number;
}

interface TokenValue {
  symbol: string;
  balance: number;
  valueUSD: number;
}
interface TokenPrice {
  usd: number;
}
const MainPage: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];
  
  const [walletAddress, setWalletAddress] = useState('');
  const [blockchain, setBlockchain] = useState<string>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [tokens, setTokens] = useState<TokenBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [, setError] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [contractDetails, setContractDetails] = useState<ContractDetails | null>(null);
  const [limit, setLimit] = useState(10);
  const [showModal, setShowModal] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    fromDate: '',
    toDate: '',
    minAmount: '',
    maxAmount: ''
  });
const [showFilters, setShowFilters] = useState(false);
const formatNumber = (value: string, decimals: number = 4): string => {
  try {
    const num = parseFloat(value);
    if (isNaN(num)) return value;

    // اگر عدد صفر باشد، "0" را برگردانید
    if (num === 0) {
      return "0";
    }

    // اگر اعشارها کوچک‌تر از مقداری مشخص (مثلاً 0.0001) باشد، نمایش نمایی آن‌ها.
    if (Math.abs(num) < 0.0001) {
      return num.toExponential(0).replace(/\.0+/, ''); // نمایش بدون رقم‌های اضافی
    }

    return num.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: decimals,
      useGrouping: true,
    });
  } catch {
    return value;
  }
};
  // تابع برای کوتاه کردن توکن‌های طولانی
  const formatTokenSymbol = (symbol: string): string => {
    if (!symbol) return '';
    if (symbol.length <= 8) return symbol;
    return `${symbol.slice(0, 6)}...`;
  };
  // تابع تشخیص شبکه بر اساس فرمت آدرس
  const detectBlockchainByAddress = (address: string): string => {
    if (!address) return '';
    
    // تشخیص بیت‌کوین
    if (address.match(/^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,59}$/)) {
      return 'bitcoin';
    }
    
    // تشخیص اتریوم و شبکه‌های EVM
    if (address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return 'ethereum';
    }
    
    // تشخیص TRON
    if (address.match(/^T[a-zA-Z0-9]{33}$/)) {
      return 'tron';
    }
    
    // تشخیص سولانا
    if (address.match(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)) {
      return 'solana';
    }
    
    return ''; // ناشناخته
  };
  // تابع تشخیص شبکه (ترجیحا از API، در صورت عدم دسترسی از تشخیص محلی)
const detectBlockchain = async (address: string): Promise<string> => {
  try {
    const response = await apiGet<string>(`/sepcifire/${address}`);
    const blockchainId = response.data;
    
    const blockchainMap: {[key: string]: string} = {
      '1': 'bitcoin',
      '2': 'ethereum',
      '3': 'bnb',
      '4': 'tron',
      '5': 'solana'
    };
    return blockchainMap[blockchainId] || '';
  } catch (err: any) {
    console.error('API detection failed, using fallback:', err);
    
    // فقط برای خطاهای 404 از fallback استفاده کن
    if (err.response?.status === 404) {
      return detectBlockchainByAddress(address);
    }
    
    // برای سایر خطاها، مقدار خالی برگردان یا خطا را دوباره throw کن
    return '';
  }
};
// تابع دریافت تراکنش‌ها
const fetchTransactions = async () => {
  if (!walletAddress) return;
  
  setLoading(true);
  setError('');
  
  try {
    // اگر شبکه تشخیص داده نشده، سعی می‌کنیم تشخیص دهیم
    let detectedBlockchain = blockchain;
    if (!detectedBlockchain) {
      detectedBlockchain = await detectBlockchain(walletAddress);
      setBlockchain(detectedBlockchain);
    }
    
    if (!detectedBlockchain) {
      throw new Error('Could not detect blockchain for this address');
    }
    
    const response = await apiGet<ApiResponse>(
      `/transactions_list?wallet_address=${walletAddress}&blockchain=${blockchain}&limit=${limit}`
    );
    
    const data = response.data;
    setTransactions(data.transactions);
    setFilteredTransactions(data.transactions);
    setTokens(data.tokens);
    
  } catch (err: any) {
    const errorMsg = 'Error fetching transaction data: ' + err.message;
    setError(errorMsg);
  } finally {
    setLoading(false);
  }
};
// تابع دریافت جزئیات قرارداد
const fetchContractDetails = async (contractAddress: string) => {
  try {
    const response = await apiGet<ContractDetails>(
      `/contract_details?contract_address=${contractAddress}&blockchain=${blockchain}`
    );
    
    const data = response.data;
    setContractDetails(data);
  } catch (err: any) {
    const errorMsg = 'Error fetching contract details: ' + err.message;
    setError(errorMsg);
  }
};
  // اعمال فیلترها
  const applyFilters = () => {
    let filtered = [...transactions];
    
    // فیلتر بر اساس تاریخ
    if (filters.fromDate) {
      const fromDate = new Date(filters.fromDate);
      filtered = filtered.filter(tx => new Date(tx.timestamp) >= fromDate);
    }
    
    if (filters.toDate) {
      const toDate = new Date(filters.toDate);
      toDate.setHours(23, 59, 59, 999); // پایان روز
      filtered = filtered.filter(tx => new Date(tx.timestamp) <= toDate);
    }
    
    // فیلتر بر اساس مقدار
    if (filters.minAmount) {
      const min = parseFloat(filters.minAmount);
      filtered = filtered.filter(tx => parseFloat(tx.amount_formatted) >= min);
    }
    
    if (filters.maxAmount) {
      const max = parseFloat(filters.maxAmount);
      filtered = filtered.filter(tx => parseFloat(tx.amount_formatted) <= max);
    }
    
    setFilteredTransactions(filtered);
  };

  // بازنشانی فیلترها
  const resetFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      minAmount: '',
      maxAmount: ''
    });
    setFilteredTransactions(transactions);

  };

  // هندل تغییر آدرس ولت
  const handleAddressChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const address = e.target.value;
    setWalletAddress(address);
    
    if (address.length > 10) {
    const detectedBlockchain = await detectBlockchain(address);
      setBlockchain(detectedBlockchain);
    } else {
      setBlockchain('');
    }
  };

  // هندل کلیک روی هش تراکنش
  const handleHashClick = async (tx: Transaction) => {
    setSelectedTransaction(tx);
    
    // پیدا کردن آدرس قرارداد مربوط به توکن این تراکنش
    const token = tokens.find(t => t.symbol === tx.token_symbol);
    if (token) {
      await fetchContractDetails(token.contract_address);
      setShowModal(true);
    } else {

    }
  };

  // فرمت تاریخ
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString(language === 'fa' ? 'fa-IR' : 'en-US');
  };

  // کوتاه کردن آدرس
  const shortenAddress = (address: string, start = 6, end = 4) => {
    if (!address) return '';
    return `${address.slice(0, start)}...${address.slice(-end)}`;
  };


async function loadImageDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch image: ' + res.status);
  const blob = await res.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// arrayBufferToBase64 and loadFontToDoc as before
function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return btoa(binary);
}
async function loadFontToDoc(doc: any, url = '/fonts/Vazir.ttf', vfsName = 'Vazir.ttf', fontName = 'Vazir') {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch font: ' + res.status);
  const ab = await res.arrayBuffer();
  const base64 = arrayBufferToBase64(ab);
  doc.addFileToVFS(vfsName, base64);
  doc.addFont(vfsName, fontName, 'normal');
}

// safe translation getter
const tr = (key: string, fallback: string) => {
  try { return (t as any)[key] ?? fallback; } catch { return fallback; }
};
// تابع برای دریافت قیمت توکن‌ها از API
// نوع بازگشتی تابع fetchTokenPrices را تغییر دهید
const fetchTokenPrices = async (tokens: TokenInfo[], blockchain: string): Promise<{ [symbol: string]: TokenPrice }> => {
  try {
    const result: { [symbol: string]: TokenPrice } = {};
    
    // Map blockchain to CoinGecko ID
    const blockchainIds: { [key: string]: string } = {
      'ethereum': 'ethereum',
      'bitcoin': 'bitcoin',
      'bnb': 'binancecoin',
      'tron': 'tron',
      'solana': 'solana'
    };

    // Get native token price
    const nativeToken = tokens.find(t => t.token_address === 'native');
    if (nativeToken && blockchainIds[blockchain]) {
      try {
        const nativeResponse = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${blockchainIds[blockchain]}&vs_currencies=usd`
        );
        const nativeData = await nativeResponse.json();
        result[nativeToken.symbol.toUpperCase()] = { 
          usd: nativeData[blockchainIds[blockchain]]?.usd || 0 
        };
      } catch (error) {
        console.error('Error fetching native token price:', error);
        result[nativeToken.symbol.toUpperCase()] = { usd: 0 };
      }
    }

    // Get other token prices (only for EVM chains for simplicity)
    const otherTokens = tokens.filter(t => t.token_address !== 'native');
    if (otherTokens.length > 0 && ['ethereum', 'bnb'].includes(blockchain)) {
      try {
        const contractAddresses = otherTokens.map(t => t.token_address).join(',');
        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/token_price/${blockchain}?contract_addresses=${contractAddresses}&vs_currencies=usd`
        );
        
        if (response.ok) {
          const contractData = await response.json();
          otherTokens.forEach(token => {
            const priceData = contractData[token.token_address.toLowerCase()];
            result[token.symbol.toUpperCase()] = { 
              usd: priceData?.usd || 0 
            };
          });
        }
      } catch (error) {
        console.error('Error fetching token prices by contract:', error);
        otherTokens.forEach(token => {
          result[token.symbol.toUpperCase()] = { usd: 0 };
        });
      }
    } else {
      // Set default values for non-EVM chains
      otherTokens.forEach(token => {
        result[token.symbol.toUpperCase()] = { usd: 0 };
      });
    }

    console.log('Final prices result:', result);
    return result;
  } catch (error) {
    console.error('Error in fetchTokenPrices:', error);
    return {};
  }
};
// تابع برای ایجاد نمودار دایره‌ای و تبدیل به تصویر
const createPieChartImage = async (tokenValues: TokenValue[]): Promise<string> => {
  return new Promise((resolve) => {
    if (tokenValues.length === 0) {
      console.log('No token values to display');
      resolve('');
      return;
    }

    // ایجاد یک div موقت برای نمودار
    const tempDiv = document.createElement('div');
    tempDiv.id = 'temp-chart-container';
    tempDiv.style.width = '400px';
    tempDiv.style.height = '400px';
    tempDiv.style.position = 'fixed';
    tempDiv.style.top = '-10';
    tempDiv.style.left = '15';
    tempDiv.style.backgroundColor = 'white';
    tempDiv.style.zIndex = '10000';
    document.body.appendChild(tempDiv);

    // ایجاد SVG برای نمودار
    const svg = d3.select('#temp-chart-container')
      .append('svg')
      .attr('width', 400)
      .attr('height', 400);

    const radius = Math.min(400, 400) / 2;
    const g = svg.append('g').attr('transform', `translate(${400 / 2}, ${400 / 2})`);

    // ایجاد رنگ‌های منحصر به فرد برای هر توکن
    const color = d3.scaleOrdinal(d3.schemeCategory10);

    // ایجاد داده برای نمودار
    const pie = d3.pie<TokenValue>().value(d => d.valueUSD);
    const arcs = pie(tokenValues);

    const arc = d3.arc<d3.PieArcDatum<TokenValue>>()
      .innerRadius(0)
      .outerRadius(radius);

    // رسم نمودار
    g.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', (_d, i) => color(i.toString()))
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    // اضافه کردن متن
    g.selectAll('text')
      .data(arcs)
      .enter()
      .append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('dy', '0.35em')
      .text(d => d.data.symbol)
      .style('text-anchor', 'middle')
      .style('fill', 'white')
      .style('font-size', '12px')
      .style('font-weight', 'bold');

    // تبدیل به تصویر
    setTimeout(async () => {
      try {
        const canvas = await html2canvas(tempDiv, {
          backgroundColor: '#ffffff',
          scale: 2,
          logging: true,
          useCORS: true
        });
        
        const imgData = canvas.toDataURL('image/png');
        console.log('Chart image created successfully');
        resolve(imgData);
      } catch (error) {
        console.error('Error creating chart image:', error);
        resolve('');
      } finally {
        document.body.removeChild(tempDiv);
      }
    }, 1000);
  });
};
// generatePDF
const generatePDF = async () => {
  try {
    const doc = new jsPDF('l', 'pt', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginLeft = 40;
    const marginRight = 40;

    // بارگذاری فونت فارسی
    let fontLoaded = false;
    try {
      await loadFontToDoc(doc, '/fonts/Vazir.ttf', 'Vazir.ttf', 'Vazir');
      doc.setFont('Vazir');
      fontLoaded = true;
    } catch (e) {
      console.warn('Font load failed', e);
      doc.setFont('helvetica');
    }

    // بارگذاری تصویر تیک
    const tickDataUrl = await loadImageDataUrl('/fonts/check.png');
    const zarbdarUrl = await loadImageDataUrl('/fonts/11.jpg');
    
    // افزودن لوگو
    try {
      const logoW = 100;
      const logoH = 100;
      const logoX = (pageWidth - logoW) / 2;
      const logoY = 20;
      doc.addImage(imglogo, 'PNG', logoX, logoY, logoW, logoH);
    } catch (err) {
      console.warn('Logo add error', err);
    }

    // تنظیمات تراز برای فارسی و انگلیسی
    const isRTL = language === 'fa';
    let currentY = 30 + 120 + 10;

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    // متن‌های هدر با تراز صحیح
    const headerTexts = [
      { 
        label: isRTL ? `:${tr('prepared_for', 'تهیه شده برای')}:` : `${tr('prepared_for', 'Prepared for')}:`,
        value: isRTL ? 'مراجع قضایی / دادگاه' : 'Legal Authorities / Court' 
      },
      { 
        label: isRTL ? `:${tr('prepared_by', 'تهیه شده توسط')}` : `${tr('prepared_by', 'Prepared by')}:`,
        value: isRTL ? 'سیستم تحلیل تراکنش‌های بلاکچین' : 'Blockchain Forensic Analysis System' 
      },
      { 
        label: isRTL ? `:${tr('date', 'تاریخ')}` : `${tr('date', 'Date')}:`,
        value: new Date().toLocaleDateString(isRTL ? 'fa-IR' : 'en-US') 
      },
      { 
        label: isRTL ? ':آدرس کیف پول' : 'Wallet Address:',
        value: walletAddress || '-' 
      },
      { 
        label: isRTL ? ':شبکه بلاکچین' : 'Blockchain:',
        value: (blockchain || '-').toUpperCase() 
      }
    ];

    headerTexts.forEach((text, _index) => {
      // برای فارسی: برچسب سمت راست، مقدار سمت چپ
      if (isRTL) {
        const labelX = pageWidth - marginRight;
        const valueX = labelX - 100; // فاصله 200 پیکسل از برچسب
        
        doc.text(text.label, labelX, currentY, { align: 'right' });
        doc.text(text.value, valueX, currentY, { align: 'right' });
      } else {
        doc.text(text.label, marginLeft, currentY, { align: 'left' });
        doc.text(text.value, marginLeft + 140, currentY, { align: 'left' });
      }

      currentY += 18;
    });

    currentY += 10;

    // تعریف ستون‌ها بر اساس زبان
    const columns = isRTL ? [
      tr('tx_hash', 'هش'),
      tr('date_time', 'تاریخ و زمان'),
      tr('from_to', 'فرستنده / گیرنده'),
      tr('amount', 'مقدار'),
      tr('token', 'توکن'),
      tr('', ''),
      tr('block', 'شماره بلاک')
    ] : [
      'Hash',
      'Date & Time',
      'From / To',
      'Amount',
      'Token',
      '',
      'Block number'
    ];

    // محاسبه عرض ستون‌ها
    const tableWidth = pageWidth - marginLeft - marginRight;
    const colWidths = [350, 100, 250, 60, 50, 20, 60];
    const totalWidth = colWidths.reduce((sum, width) => sum + width, 0);
    
    // مقیاس‌بندی عرض ستون‌ها در صورت نیاز
    if (totalWidth > tableWidth) {
      const scale = tableWidth / totalWidth;
      colWidths.forEach((width, index) => {
        colWidths[index] = Math.floor(width * scale);
      });
    }

    // رسم دستی سرستون‌ها با فونت صحیح
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    let currentX = marginLeft;
    
    columns.forEach((column, index) => {
      doc.setFillColor(41, 128, 185);
      doc.rect(currentX, currentY, colWidths[index], 20, 'F');
      
      // تنظیم تراز متن بر اساس زبان
      const textAlign = isRTL ? 'right' : 'left';
      const textX = isRTL ? 
        currentX + colWidths[index] - 5 : 
        currentX + 5;
      
      doc.text(column, textX, currentY + 12, { align: textAlign });
      currentX += colWidths[index];
    });

    // آماده کردن داده‌های جدول
    const body = filteredTransactions.map(tx => ([
      tx.hash,
      new Date(tx.timestamp).toLocaleString(isRTL ? 'fa-IR' : 'en-US'),
      isRTL ? ` ${tx.from} :از\n  ${tx.to} :به` : `F: ${tx.from}\nT: ${tx.to}`,  
      formatNumber(tx.amount_formatted),
      formatTokenSymbol(tx.token_symbol),
      (/^success$/i).test(String(tx.status)) ? 'CHECK_IMAGE' : (/^failed$/i).test(String(tx.status)) ? String("failed") : String(tx.status || "null"),
      String(tx.block_number ?? '')
    ]));

    // ایجاد فقط بدنه جدول با autoTable
    autoTable(doc, {
      startY: currentY + 20, // بعد از سرستون‌های دستی
      margin: { left: marginLeft, right: marginRight },
      body,
      styles: {
        font: fontLoaded ? 'Vazir' : 'helvetica',
        fontSize: 8,
        cellPadding: 4,
        overflow: 'linebreak'
      },
      bodyStyles: {
        halign: isRTL ? 'right' : 'left',
        valign: 'middle'
      },
      columnStyles: {
        0: { cellWidth: colWidths[0], overflow: 'ellipsize' },
        1: { cellWidth: colWidths[1] },
        2: { cellWidth: colWidths[2], overflow: 'linebreak' },
        3: { cellWidth: colWidths[3], halign: 'right' },
        4: { cellWidth: colWidths[4] },
        5: { cellWidth: colWidths[5], halign: 'center' },
        6: { cellWidth: colWidths[6] }
      },
      theme: 'grid',
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 5) {
          if (data.cell.raw === 'CHECK_IMAGE' || data.cell.raw === 'failed') {
            data.cell.text = [''];
          }
        }
        if (data.section === 'body') {
          data.cell.styles.halign = isRTL ? 'right' : 'left';
          if ((data.column.index === 5 && data.cell.raw === 'CHECK_IMAGE') || data.cell.raw === 'failed') {
            data.cell.text = [''];
          }
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 5) {
          if (data.cell.raw === 'CHECK_IMAGE') {
            const imgW = 10;
            const imgH = 10;
            const x = data.cell.x + (data.cell.width - imgW) / 2;
            const y = data.cell.y + (data.cell.height - imgH) / 2;
          
            try {
              doc.addImage(tickDataUrl, 'PNG', x, y, imgW, imgH);
            } catch (e) {
              doc.setFontSize(10);
              doc.text('✔', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 4, { align: 'center' });
            }
          }
          if (data.cell.raw === 'failed') {
            const imgW = 10;
            const imgH = 10;
            const x = data.cell.x + (data.cell.width - imgW) / 2;
            const y = data.cell.y + (data.cell.height - imgH) / 2;
          
            try {
              doc.addImage(zarbdarUrl, 'PNG', x, y, imgW, imgH);
            } catch (e) {
              doc.setFontSize(10);
              doc.text('✖', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 4, { align: 'center' });
            }
          }
        }
      }
    });

    // محاسبه موقعیت نهایی و جلوگیری از صفحه خالی
    let finalY = (doc as any).lastAutoTable.finalY + 20;
    
    // اضافه کردن نمودار دایره‌ای برای موجودی کیف پول
    try {
      const response = await apiGet<WalletInfoResponse>(
        `/wallet_info?wallet_address=${walletAddress}&blockchain=${blockchain}`
      );
      
      const walletInfo = response.data;
      console.log('Wallet Info:', walletInfo);
      // دریافت قیمت توکن‌ها
  const prices = await fetchTokenPrices([
  {
    token_address: 'native',
    name: walletInfo.native_token.symbol,
    symbol: walletInfo.native_token.symbol,
    decimals: walletInfo.native_token.decimals,
    balance: walletInfo.native_token.balance
  },
  ...walletInfo.tokens
], blockchain);
  console.log('Prices:', prices);
  // محاسبه ارزش هر توکن
  const tokenBalances: { [symbol: string]: number } = {};

// جمع‌آوری balances برای توکن‌های با symbol یکسان
walletInfo.tokens.forEach(token => {
  if (token.balance > 0) {
    if (!tokenBalances[token.symbol]) {
      tokenBalances[token.symbol] = 0;
    }
    tokenBalances[token.symbol] += token.balance;
  }
});

// محاسبه ارزش هر توکن - فقط توکن‌هایی که balance مثبت دارند
const tokenValues: TokenValue[] = [
  {
    symbol: walletInfo.native_token.symbol,
    balance: walletInfo.native_token.balance,
    valueUSD: walletInfo.native_token.balance * (prices[walletInfo.native_token.symbol]?.usd || 0)
  },
  ...walletInfo.tokens
    .filter(token => token.balance > 0) // فقط توکن‌های با موجودی مثبت
    .map(token => ({
      symbol: token.symbol,
      balance: token.balance,
      valueUSD: token.balance * (prices[token.symbol]?.usd || 0)
    }))
].filter(token => token.valueUSD > 0); // فقط توکن‌های با ارزش مثبت

console.log('Token values for chart:', tokenValues);

  // اگر توکنی با ارزش مثبت وجود دارد، نمودار ایجاد کنید
if (tokenValues.length > 0) {
  const chartImage = await createPieChartImage(tokenValues);
    
  if (chartImage) {
    // Check if we need a new page
    const chartHeight = 180;
    const chartWidth = 180;
    if (finalY + chartHeight > pageHeight - 100) {
      doc.addPage();
      finalY = 40;
    }
    const centerX = (pageWidth - chartWidth) / 2;
      // اضافه کردن نمودار به PDF
       doc.addImage(chartImage, 'PNG', centerX, finalY, chartWidth, chartHeight);
      
      // اضافه کردن عنوان برای نمودار
      doc.setFontSize(14);
    doc.setTextColor(40, 40, 150);
    doc.text(tr('token_distribution', 'توزیع توکن‌ها بر اساس ارزش'), centerX, finalY - 10);
      // اضافه کردن راهنمای رنگ
      const legendStartX = centerX + chartWidth + 20;
    const legendStartY = finalY;
     tokenValues.forEach((token, i) => {
      const y = legendStartY + (i * 15);
      
      // Color box
      doc.setFillColor(d3.schemeCategory10[i]);
      doc.rect(legendStartX, y, 10, 10, 'F');
      
      // Token symbol, balance and USD value
      const tokenText = `${token.symbol}: ${formatNumber(token.balance.toString())} ($${token.valueUSD.toFixed(2)})`;
      doc.text(tokenText, legendStartX + 15, y + 8);
    });
      
      // به روز رسانی موقعیت برای ادامه محتوا
   finalY += chartHeight + 20;
    }
  }
} catch (error) {
  
  console.error('Error adding chart to PDF:', error);
    doc.setFontSize(12);
  doc.setTextColor(255, 0, 0);
  doc.text('Error creating token distribution chart', marginLeft, finalY);
  doc.setTextColor(0, 0, 0);
  // tokenValues.forEach((token, i) => {
  //   const y = finalY + (i * 15);
  //   doc.text(`${token.symbol}: $${token.valueUSD.toFixed(2)}`, marginLeft, y);
  // });
}

    const signatureBlockHeight = 100;
    let signatureY = finalY + 100; // افزایش فاصله به دلیل اضافه شدن نمودار

    // بررسی فضای کافی برای بلوک امضا
    if (signatureY + signatureBlockHeight > pageHeight - 80) {
      doc.addPage();
      signatureY = 80; // فاصله از بالای صفحه جدید
    }
    
    // افزودن بلوک امضا - همیشه در سمت چپ
    const sigX = pageWidth - marginRight; // تغییر موقعیت به سمت راست
    const textAlign = 'right';
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 150);

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    
    const legalText = isRTL ? [
      tr('court_evidence', 'این سند به عنوان مدرک قانونی در مراجع قضایی قابل استناد است.'),
      tr('disclaimer', 'این گزارش صرفاً برای اهداف تحلیلی تهیه شده و مسئولیت استفاده از آن بر عهده کاربر است.'),
      `${walletAddress} :آدرس کیف پول `,
      `${blockchain}  :شبکه بلاکچین `,
      `${new Date().toLocaleDateString('fa-IR')}:تاریخ تولید گزارش`
    ] : [
      tr('court_evidence', 'This document is admissible as legal evidence in judicial authorities'),
      tr('disclaimer', 'This report is prepared for analytical purposes only and users are responsible for its use'),
      `Wallet: ${walletAddress}`,
      `Blockchain: ${blockchain}`,
      `Report generated on: ${new Date().toLocaleDateString('en-US')}`
    ];

    legalText.forEach((txt, idx) => {
      doc.text(txt, sigX, signatureY + idx * 18, { align: textAlign });
    });

    // خطوط امضا - همیشه در سمت چپ
    doc.text(`${tr('signature & date:', '  :امضا و تاریخ')} `, sigX, signatureY + legalText.length * 18 + 10, { align: 'right' });

    // شماره صفحات
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`${isRTL ? 'صفحه' : 'Page'} ${i} ${isRTL ? 'از' : 'of'} ${pageCount}`, pageWidth / 2, pageHeight - 20, { align: 'center' });
    }

    doc.save(`${walletAddress || 'report'}_legal_report.pdf`);
    console.log('PDF generated successfully');
  } catch (err) {
    console.error('Error in generatePDF', err);
    alert('Failed to generate PDF. Please check console for details.');
  }
};

  useEffect(() => {
    if (walletAddress && blockchain) {
      fetchTransactions();
    }
  }, [walletAddress, blockchain, limit]);

  return (
 
    <div className={`h-[90vh] dark:bg-gray-900 p-4 bg-gray-50 overflow-hidden ${language === 'fa' ? 'rtl' : 'ltr'}`}>
      <div className="max-w-7xl mx-auto h-full ">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold dark:text-white">{t.dashboard}</h1>
  
        </div>
        
        {/* بخش اصلی با دو ستون */}
        <div className="flex flex-col lg:flex-row gap-5 h-[calc(100%-3rem)]">
          {/* ستون چپ - جدول تراکنش‌ها */}
          <div className="lg:w-2/3 h-full flex flex-col">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden flex-grow flex flex-col ">
              <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-lg font-semibold dark:text-white flex items-center">
                  {language === 'fa' ? <FaList className="ml-2" /> : <FaList className="mr-2" />}
                  {t.recent_transactions}
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center text-sm text-blue-500 hover:text-blue-700"
                  >
                    {language === 'fa' ? (
                      <>
                        {t.filter_by_date} <FaFilter className="mr-1" />
                      </>
                    ) : (
                      <>
                        <FaFilter className="mr-1" /> {t.filter_by_date}
                      </>
                    )}
                  </button>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {filteredTransactions.length} {t.transactions}
                  </span>
                </div>
              </div>
              
              {/* بخش فیلترها */}
              {showFilters && (
                <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.from_date}</label>
                      <input
                        type="date"
                        value={filters.fromDate}
                        onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                        className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.to_date}</label>
                      <input
                        type="date"
                        value={filters.toDate}
                        onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                        className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.min_amount}</label>
                      <input
                        type="number"
                        value={filters.minAmount}
                        onChange={(e) => setFilters({...filters, minAmount: e.target.value})}
                        className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.max_amount}</label>
                      <input
                        type="number"
                        value={filters.maxAmount}
                        onChange={(e) => setFilters({...filters, maxAmount: e.target.value})}
                        className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className={`flex ${language === 'fa' ? 'justify-start' : 'justify-end'} mt-4 space-x-2`}>
                    <button
                      onClick={resetFilters}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md text-sm"
                    >
                      {t.reset_filters}
                    </button>
                    <button
                      onClick={applyFilters}
                      className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm"
                    >
                      {t.apply_filters}
                    </button>
                  </div>
                </div>
              )}
              
              {/* جدول تراکنش‌ها */}
              <div className="flex-grow overflow-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.hash}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.time}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.sender}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.recipient}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.amount}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {t.token}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredTransactions.map((tx, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleHashClick(tx)}
                            className="text-blue-500 hover:text-blue-700 text-sm font-medium"
                          >
                            {shortenAddress(tx.hash)}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(tx.timestamp)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {shortenAddress(tx.from)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {shortenAddress(tx.to)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {formatNumber(tx.amount_formatted)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {tx.token_symbol}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {filteredTransactions.length === 0 && !loading && (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    {walletAddress ? t.no_transactions_found : t.enter_wallet_to_analyze}
                  </div>
                )}
                
                {loading && (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">{t.loading_transactions}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* ستون راست - فرم استعلام */}
          <div className="lg:w-1/3 h-full">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 h-full flex flex-col">
              <h2 className="text-lg font-semibold mb-4 dark:text-white flex items-center">
                {language === 'fa' ? (
                  <>
                    {t.wallet_address} <FaWallet className="mr-2" />
                  </>
                ) : (
                  <>
                    <FaWallet className="mr-2" /> {t.wallet_address}
                  </>
                )}
              </h2>
              
              {blockchain && (
                <div className="mb-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-md">
                  <p className="dark:text-white">{t.network}: <span className="font-medium">{blockchain.toUpperCase()}</span></p>
                </div>
              )}
              
              <div className="mb-2">
               
                <input
                  type="text"
                  value={walletAddress}
                  onChange={handleAddressChange}
                  placeholder="Enter wallet address"
                  className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.network}</label>
                <select
                  value={blockchain}
                  onChange={(e) => setBlockchain(e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                >
                <option value="">{t.auto_detect}</option>
          <option value="bitcoin">{t.bitcoin}</option>
          <option value="ethereum">{t.ethereum}</option>
          <option value="bnb">{t.bnb}</option>
          <option value="tron">{t.tron}</option>
          <option value="solana">{t.solana}</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.transaction_limit}</label>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="w-full p-2 border rounded-md dark:bg-gray-600 dark:text-white"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                   <option value={30}>30</option>
                  <option value={50}>50</option>
                </select>
              </div>
              
              <button
                onClick={fetchTransactions}
                disabled={loading || !walletAddress}
                className="w-full mb-4 bg-blue-500 text-white px-4 py-2 rounded-md disabled:bg-gray-400 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                   {t.loading}
                  </>
                ) : (
                  <span> {t.fetch_btn}</span>
               
               
                )}
              </button>
              
                <div className="mb-4">
                <h3 className="text-lg font-semibold dark:text-white flex items-center">
                  {language === 'fa' ? (
                    <>
                      {t.generate_pdf_report} <FaFilePdf className="mr-2" />
                    </>
                  ) : (
                    <>
                      <FaFilePdf className="mr-2" /> {t.generate_pdf_report}
                    </>
                  )}
                </h3>
          
                <button
                  onClick={generatePDF}
                  disabled={filteredTransactions.length === 0}
                  className="w-full bg-red-600 text-white px-4 py-2 rounded-md flex items-center justify-center disabled:bg-gray-400 hover:bg-red-700 transition-colors"
                >
                  <FaDownload className={language === 'fa' ? 'mr-2' : 'ml-2'} />
                  {t.download_report}
                </button>
                
                {/* نمایش خلاصه فیلترها */}
                {(filters.fromDate || filters.toDate || filters.minAmount || filters.maxAmount) && (
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                    <h4 className="text-sm font-medium dark:text-white mb-2">Active Filters:</h4>
                    <ul className="text-xs space-y-1 dark:text-gray-300">
                      {filters.fromDate && <li>From: {filters.fromDate}</li>}
                      {filters.toDate && <li>To: {filters.toDate}</li>}
                      {filters.minAmount && <li>Min Amount: {filters.minAmount}</li>}
                      {filters.maxAmount && <li>Max Amount: {filters.maxAmount}</li>}
                    </ul>
                  </div>
                )}
              </div>
              
              {/* نمایش توکن‌ها */}
              {tokens.length > 0 && (
                <div className="mt-auto">
                  <h3 className="text-md font-semibold mb-2 dark:text-white flex items-center">
                    {language === 'fa' ? (
                      <>
                        {t.balances} <FaCoins className="mr-2" />
                      </>
                    ) : (
                      <>
                        <FaCoins className="mr-2" /> {t.balances}
                      </>
                    )}
                  </h3>
                  <div className="max-h-40 overflow-y-auto">
                    {tokens.filter(t => parseFloat(t.balance_formatted) > 0).map((token, index) => (
                      <div key={index} className="flex justify-between py-1 border-b dark:border-gray-600">
                        <span className="text-sm dark:text-gray-300">{token.symbol}</span>
                        <span className="text-sm font-medium dark:text-gray-300">{token.balance_formatted}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* مودال نمایش جزئیات قرارداد */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold dark:text-white">{t.transaction_details}</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    ×
                  </button>
                </div>
                
                {selectedTransaction && (
                  <div className="mb-6">
                    <h4 className="font-medium mb-2 dark:text-white">Transaction Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.hash}:</p>
                        <p className="font-medium dark:text-white break-all">{selectedTransaction.hash}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.time}:</p>
                        <p className="font-medium dark:text-white">{formatDate(selectedTransaction.timestamp)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.sender}:</p>
                        <p className="font-medium dark:text-white break-all">{selectedTransaction.from}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.recipient}:</p>
                        <p className="font-medium dark:text-white break-all">{selectedTransaction.to}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.amount}:</p>
                        <p className="font-medium dark:text-white">{selectedTransaction.amount_formatted}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">{t.token}:</p>
                        <p className="font-medium dark:text-white">{selectedTransaction.token_symbol}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {contractDetails ? (
                  <div>
                    <h4 className="font-medium mb-2 dark:text-white">Contract Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Contract Address</p>
                        <p className="font-medium dark:text-white break-all">{contractDetails.contract_address}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Blockchain</p>
                        <p className="font-medium dark:text-white">{contractDetails.blockchain}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Name</p>
                        <p className="font-medium dark:text-white">{contractDetails.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Symbol</p>
                        <p className="font-medium dark:text-white">{contractDetails.symbol}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Decimals</p>
                        <p className="font-medium dark:text-white">{contractDetails.decimals}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Total Supply</p>
                        <p className="font-medium dark:text-white">{contractDetails.total_supply_formatted}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Creator</p>
                        <p className="font-medium dark:text-white break-all">{contractDetails.creator}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Verified</p>
                        <p className="font-medium dark:text-white">{contractDetails.verified ? 'Yes' : 'No'}</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t dark:border-gray-700">
                      <h5 className="font-medium mb-2 dark:text-white">Additional Information</h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">Holder Count</p>
                          <p className="font-medium dark:text-white">{contractDetails.holder_count}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">Transfer Count</p>
                          <p className="font-medium dark:text-white">{contractDetails.transfer_count}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">Mintable</p>
                          <p className="font-medium dark:text-white">{contractDetails.is_mintable ? 'Yes' : 'No'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">Burnable</p>
                          <p className="font-medium dark:text-white">{contractDetails.is_burnable ? 'Yes' : 'No'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">Loading contract details...</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

  );
};

export default MainPage;