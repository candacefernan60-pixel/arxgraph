import React, { useRef, useState, useEffect } from "react";
import * as d3 from "d3";
import './t.css';

type Node = { 
  id: string; 
  color: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
};

type Link = { 
  source: string | Node; 
  target: string | Node; 
  type: 'trx' | 'trc20';
  amount: number;
  value?: number;
  count?: number;
  txMeta?: TxMeta;
};

type TxMeta = {
  hash: string;
  tokenName: string;
  tokenAbbr: string;
  tokenDecimal: number;
  contractType: number;
  block: number;
  timestamp: number;
};
interface TokenInfo {
  token_name: string;
  token_abbr: string;
  balance: string;
  token_value_in_usd: string;
  token_decimal: number;
  vip?: boolean;
  token_url?: string;
}

interface WalletData {
  address: string;
  balance: string;
  tokens: TokenInfo[];
}


const WalletInfoModal = ({
  data,
  onClose,
}: {
  data: WalletData;
  onClose: () => void;
}) => {
  if (!data) return null;

  const hasTokens = Array.isArray(data.tokens) && data.tokens.length > 0;

  return (
    <div dir='rtl'className="absolute z-50 left-[-50px] top-0   flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 border rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center border-b p-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">جزئیات کیف پول</h3>
          <button
            onClick={onClose}
            className="text-red-500 font-bold hover:text-red-700 text-xl"
            title="بستن"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex-grow overflow-y-auto text-sm text-gray-800 dark:text-gray-100">
          <div className="mb-4">
            <p className="font-semibold">آدرس:</p>
            <p className="break-all dir-ltr text-left text-xs">{data.address}</p>
          </div>

          <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded mb-4">
            <p className="text-xs text-gray-600 dark:text-gray-300">موجودی TRX</p>
            <p className="font-bold text-lg">
              {(parseFloat(data.balance)).toFixed(2)}
            </p>
          </div>

          {hasTokens ? (
            <div>
              <h4 className="font-semibold mb-3 text-gray-700 dark:text-white">توکن‌ها</h4>
              <div className="max-h-60 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-600 text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-right">
                    <tr>
                      <th className="px-3 py-2">نام</th>
                      <th className="px-3 py-2">نماد</th>
                      <th className="px-3 py-2">مقدار</th>
                      <th className="px-3 py-2">ارزش (USD)</th>
                      <th className="px-3 py-2">VIP</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {data.tokens.map((token, index) => {
                      const balance = parseFloat(token.balance || "0");
                      const valueUsd = parseFloat(token.token_value_in_usd || "0");
                      const formattedBalance = (balance).toFixed(2);

                      return (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-3 py-2 flex items-center gap-2">
                            {token.token_url && (
                              <img
                                src={token.token_url}
                                alt={token.token_name}
                                className="w-5 h-5 rounded-full"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://static.tronscan.org/production/upload/logo/default.png";
                                }}
                              />
                            )}
                            <span className="truncate max-w-[100px]">{token.token_name}</span>
                          </td>
                          <td className="px-3 py-2">{token.token_abbr}</td>
                          <td className="px-3 py-2 dir-ltr text-left">{formattedBalance}</td>
                        <td className="px-3 py-2">{valueUsd < 1 ? valueUsd.toFixed(6) : valueUsd.toFixed(2)}</td>
                          <td className="px-3 py-2">{token.vip ? "✅" : "❌"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">
              توکنی برای این آدرس یافت نشد.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
const WalletDetailsModal = ({ data, onClose }: { data: any; onClose: () => void }) => {
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="absolute top-4 left-4 bg-white dark:bg-gray-800 border rounded-2xl shadow-2xl overflow-auto z-50 p-6 text-sm w-[340px] max-h-[80vh]">
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h3 className="font-bold text-lg text-gray-900 dark:text-white">جزئیات تراکنش</h3>
        <button onClick={onClose} className="text-red-500 hover:text-red-600 font-bold text-xl">✕</button>
      </div>
      <div className="space-y-3 text-gray-700 dark:text-gray-200 leading-relaxed">
        {data.address && <p><strong>آدرس:</strong> {data.address}</p>}
        {data.from && <p><strong>فرستنده:</strong> {data.from}</p>}
        {data.to && <p><strong>گیرنده:</strong> {data.to}</p>}
        {data.count !== undefined && <p><strong>تعداد تراکنش:</strong> {data.count}</p>}
        {data.totalAmount !== undefined && (
          <p><strong>مقدار کل:</strong> {data.totalAmount.toFixed(2)}</p>
        )}
        {data.amount !== undefined && (
          <p><strong>مقدار:</strong> {data.amount.toFixed(2)} {data.token || 'TRX'}</p>
        )}
        {data.tokenName && <p><strong>ارز:</strong> {data.tokenName} ({data.token})</p>}

        {data.hash && (
          <div className="flex items-center text-right gap-2" style={{direction:'rtl'}}>
            <p className="truncate max-w-[200px]">
              <strong>هش:</strong>{' '}
              {data.hash.slice(0, 6)}...{data.hash.slice(-6)}
            </p>
            <button
              onClick={() => handleCopy(data.hash)}
              className="text-gray-500 hover:text-blue-500"
              title="کپی هش"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2M16 8h2a2 2 0 012 2v8a2 2 0 01-2 2h-8a2 2 0 01-2-2v-2"
                />
              </svg>
            </button>
            {copied && <span className="text-green-500 text-xs">کپی شد!</span>}
          </div>
        )}

        {data.block && <p><strong>بلاک:</strong> {data.block}</p>}
        {data.timestamp && <p><strong>تاریخ:</strong> {data.timestamp}</p>}

        {data.contractInfo && data.token && data.contractInfo[data.token] && (
          <div className="mt-4 border-t pt-3">
            <h4 className="font-semibold text-gray-800 dark:text-white mb-1">اطلاعات توکن</h4>
            <p><strong>نوع توکن:</strong> {data.contractInfo[data.token].isToken ? 'توکن' : 'کوین'}</p>
            {data.contractInfo[data.token].tag1 && (
              <p>
                <strong>تگ عمومی:</strong>{' '}
                <a
                  href={data.contractInfo[data.token].tag1Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {data.contractInfo[data.token].tag1}
                </a>
              </p>
            )}
            {data.contractInfo[data.token].name && (
              <p><strong>نام:</strong> {data.contractInfo[data.token].name}</p>
            )}
            {data.contractInfo[data.token].vip && (
              <p><strong>وضعیت VIP:</strong> فعال</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const getColor = (address: string, map: Map<string, string>) => {
  if (!map.has(address)) {
    const color = d3.interpolateRainbow(Math.random());
    map.set(address, color);
  }
  return map.get(address)!;
};

const TransactionGraph: React.FC = () => {
  const [walletInfo, setWalletInfo] = useState<WalletData & { address: string } | null>(null);
  const [selectedInfo, setSelectedInfo] = useState<any | null>(null);
  const [contractInfo, ] = useState<Record<string, any>>({});
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomRef = useRef<SVGGElement | null>(null);
  const [address, setAddress] = useState("");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const colorMap = useRef<Map<string, string>>(new Map());
  const simulationRef = useRef<d3.Simulation<Node, Link> | null>(null);
  const [showTrx, setShowTrx] = useState(true);
  const [showTrc20, setShowTrc20] = useState(true);
  const [showBoth, ] = useState(true);
  const [isGuideOpen, setIsGuideOpen] = useState(true);
  const [dimensions, setDimensions] = useState({
    width: Math.min(window.innerWidth * 0.9, 1200),
    height: Math.min(window.innerHeight * 0.8, 800)
  });
const fetchWalletData = async (address: string) => {
  try {
    const res = await fetch(`http://185.179.216.81:8090/wallet_info/${address}`);
    if (!res.ok) throw new Error("API پاسخ نداد");

    const data = await res.json();

const tokenList: TokenInfo[] = Array.isArray(data.data)
  ? data.data.map((token: any) => ({
      token_name: token.token_name,
      token_abbr: token.token_abbr,
      balance: token.balance?.toString() || "0",
      token_value_in_usd: token.token_value_in_usd?.toString() || "0",
      token_decimal: token.token_decimal || 6,
      vip: token.vip,
      token_url: token.token_url
    }))
  : [];


    // استخراج مقدار TRX به عنوان balance
    const trxToken = tokenList.find(t  => t.token_abbr.toLowerCase() === 'trx');
    const balance = trxToken ? trxToken.balance : "0";

    const formattedData: WalletData = {
      address,
      balance,
      tokens: tokenList
    };

    setWalletInfo(formattedData);
  } catch (err) {
    console.error("خطا در دریافت اطلاعات کیف پول:", err);
    setWalletInfo({
      address,
      balance: "0",
      tokens: []
    });
  }
};

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: Math.min(1300, window.innerWidth - 40),
        height: Math.min(600, window.innerHeight * 0.7)
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

const processLinks = (newLinks: Link[]) => {
  const linkMap = new Map<string, Link>();
  
  newLinks.forEach(link => {
    const key = `${link.source}-${link.target}-${link.type}`;
    if (linkMap.has(key)) {
      const existing = linkMap.get(key)!;
      existing.amount += link.amount;
      existing.value = (existing.value || 0) + (link.value || 0);
      existing.count = (existing.count || 1) + 1;
    } else {
      linkMap.set(key, { ...link, count: 1 });
    }
  });
  
  return Array.from(linkMap.values());
};

  const copyToClipboard = (text: string): void => {
    navigator.clipboard.writeText(text)
      .then(() => {
        console.log('Copied to clipboard:', text);
        showMessage(`آدرس کپی شد: ${text}`);
      })
      .catch(err => {
        console.error('خطا در کپی کردن:', err);
        showMessage('خطا در کپی کردن آدرس!');
      });
  };

  const showMessage = (msg: string): void => {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
      messageDiv.innerText = msg;
      messageDiv.style.display = 'block';
      messageDiv.style.opacity = '1';

      setTimeout(() => {
        messageDiv.style.opacity = '0';
        setTimeout(() => {
          messageDiv.style.display = 'none';
        }, 500); 
      }, 1000); 
    }
  };
const fetchData = async (addr: string) => {
  if (!addr) return;
  
  setIsLoading(true);
  try {
    // دریافت تمام تراکنش‌ها
    const [trxRes, trc20Res] = await Promise.all([
      fetch(`http://185.179.216.81:8090/trx_transfers/${addr}`),
      fetch(`http://185.179.216.81:8090/trc20_transfers/${addr}`)
    ]);
    
    const trxData = await trxRes.json();
    const trc20Data = await trc20Res.json();
    
    const newNodes: Node[] = [];
    const newLinks: Link[] = [];
    
    // پردازش تراکنش‌های TRX
    trxData.data.forEach((tx: any) => {
      // حذف تراکنش‌های FeeContract
      if (tx.contractType === 300) return;
      
      const from = tx.from || tx.ownerAddress;
      const to = tx.to || tx.toAddress;
      const amount = parseFloat(tx.amount || "0") / 1e6;
      
      if (!from || !to) return;
      
      if (!newNodes.find(n => n.id === from)) {
        newNodes.push({
          id: from,
          color: getColor(from, colorMap.current),
          x: 0,
          y: 0,
          fx: null,
          fy: null
        });
      }
      
      if (!newNodes.find(n => n.id === to)) {
        newNodes.push({
          id: to,
          color: getColor(to, colorMap.current),
          x: 0,
          y: 0,
          fx: null,
          fy: null
        });
      }
      
      newLinks.push({
        source: from,
        target: to,
        amount,
        value: amount,
        count: 1,
        type: 'trx',
        txMeta: {
          hash: tx.hash,
          tokenName: 'TRON',
          tokenAbbr: 'TRX',
          tokenDecimal: 6,
          contractType: tx.contractType,
          block: tx.block,
          timestamp: tx.block_timestamp,
        }
      });
    });
    
    // پردازش تراکنش‌های TRC20
    trc20Data.data.forEach((tx: any) => {
      const from = tx.from;
      const to = tx.to;
      const amount = parseFloat(tx.amount || "0") / Math.pow(10, tx.decimals || 6);
      
      if (!from || !to) return;
      
      if (!newNodes.find(n => n.id === from)) {
        newNodes.push({
          id: from,
          color: getColor(from, colorMap.current),
          x: 0,
          y: 0,
          fx: null,
          fy: null
        });
      }
      
      if (!newNodes.find(n => n.id === to)) {
        newNodes.push({
          id: to,
          color: getColor(to, colorMap.current),
          x: 0,
          y: 0,
          fx: null,
          fy: null
        });
      }
      
      newLinks.push({
        source: from,
        target: to,
        amount,
        value: amount,
        count: 1,
        type: 'trc20',
        txMeta: {
          hash: tx.hash,
          tokenName: tx.token_name || trc20Data.tokenInfo?.tokenName,
          tokenAbbr: tx.tokenAbbr || trc20Data.tokenInfo?.tokenAbbr,
          tokenDecimal: tx.decimals || trc20Data.tokenInfo?.tokenDecimal,
          contractType: tx.contractType,
          block: tx.block,
          timestamp: tx.block_timestamp,
        }
      });
    });
    
    // پردازش و ادغام لینک‌ها
    const processedLinks = processLinks(newLinks);
    
    setNodes(prev => {
      const merged = [...prev];
      newNodes.forEach(newNode => {
        if (!prev.find(n => n.id === newNode.id)) {
          merged.push(newNode);
        }
      });
      return merged;
    });
    
    setLinks(prev => [...prev, ...processedLinks]);
  } catch (err) {
    console.error('خطا در دریافت داده:', err);
  } finally {
    setIsLoading(false);
  }
};

  const processTransaction = (
    tx: any, 
    type: 'trx' | 'trc20', 
    nodes: Node[], 
    links: Link[]
  ) => {
    const from = type === 'trx' ? tx.ownerAddress : tx.from;
    const to = type === 'trx' ? (tx.toAddress || (tx.toAddressList && tx.toAddressList[0])) : tx.to;
    
    if (!from || !to) return;
    
    const amount = type === 'trx' 
      ? parseFloat(tx.amount || tx.trigger_info?.parameter?._value || "0") / 1e6
      : parseFloat(tx.amount || "0") / Math.pow(10, tx.decimals || 6);
    
    if (!nodes.find(n => n.id === from)) {
      nodes.push({
        id: from,
        color: getColor(from, colorMap.current),
        x: 0,
        y: 0,
        fx: null,
        fy: null
      });
    }
    
    if (!nodes.find(n => n.id === to)) {
      nodes.push({
        id: to,
        color: getColor(to, colorMap.current),
        x: 0,
        y: 0,
        fx: null,
        fy: null
      });
    }
    
    links.push({
      source: from,
      target: to,
      amount,
      value: amount,
      count: 1,
      type: type,
      txMeta: {
        hash: tx.hash,
        tokenName: type === 'trx' 
          ? tx.tokenInfo?.tokenName || 'TRON' 
          : tx.token_name || tx.tokenInfo?.tokenName,
        tokenAbbr: type === 'trx' 
          ? tx.tokenInfo?.tokenAbbr || 'TRX' 
          : tx.tokenAbbr || tx.tokenInfo?.tokenAbbr,
        tokenDecimal: type === 'trx' 
          ? tx.tokenInfo?.tokenDecimal || 6 
          : tx.decimals || tx.tokenInfo?.tokenDecimal || 6,
        contractType: tx.contractType,
        block: tx.block,
        timestamp: tx.timestamp,
      }
    });
  };

  useEffect(() => {
    if (nodes.length === 0 || links.length === 0) return;

    const svg = d3.select(svgRef.current);
    const zoomG = d3.select(zoomRef.current);
    
    zoomG.selectAll("*").remove();
    svg.selectAll("defs").remove();

    svg.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 30)
      .attr("refY", 0)
      .attr("stroke-opacity", 0.6)
      .attr("orient", "auto")
      .attr("markerWidth", 5)
      .attr("markerHeight", 4)
      .attr("xoverflow", "visible")
      .append("path")
      .attr("d", "M 0,-5 L 10,0 L 0,5")
      .attr("fill", "#999");

    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 8])
      .on("zoom", (event) => {
        zoomG.attr("transform", event.transform);
      });

    if (svgRef.current) {
      d3.select(svgRef.current).call(zoomBehavior);
    }

    const linkForce = d3.forceLink<Node, Link>(links)
      .id(d => d.id)
      .distance(d => {
        const baseDistance = 450;
        const amountFactor = Math.log(d.amount + 1) * 60;
        const countFactor = (d.count || 1) * 20;
        return Math.min(Math.max(baseDistance + amountFactor + countFactor, 150), 600);
      });

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", linkForce)
      .force("charge", d3.forceManyBody().strength(-500))
      .force("center", d3.forceCenter(
        dimensions.width / 2,
        dimensions.height / 2
      ))
      .force("collision", d3.forceCollide().radius(0)); 

    simulationRef.current = simulation;

    const filteredLinks = links.filter(link => {
      if (showTrx && showTrc20 && showBoth) return true;
      
      const isBoth = links.some(l => 
        ((l.source === link.source && l.target === link.target) || 
        (l.source === link.target && l.target === link.source)) && 
        l.type !== link.type
      );
      
      if (showBoth && isBoth) return true;
      if (showTrx && link.type === 'trx') return true;
      if (showTrc20 && link.type === 'trc20') return true;
      
      return false;
    });

    const link = zoomG.append("g")
      .selectAll("line")
      .data(filteredLinks)
      .enter().append("line")
    .attr("stroke", d => {
    if (d.type === 'trx') return '#ff0000'; // قرمز برای TRX
    if (d.type === 'trc20') return '#00ff00'; // سبز برای TRC20
    return '#616516'; // سیاه برای ترکیبی
  })
      .attr("stroke-width", d => Math.min(6, Math.max(1, Math.log(d.amount + 1))))
      .attr("marker-end", "url(#arrowhead)")
      .on("click", (_event, d) => {
        const meta = (d as any).txMeta;
        setSelectedInfo({
          from: (d.source as Node).id,
          to: (d.target as Node).id,
          amount: d.amount,
          token: meta?.tokenAbbr,
          tokenName: meta?.tokenName,
          hash: meta?.hash,
          block: meta?.block,
          timestamp: new Date(meta?.timestamp).toLocaleString("fa-IR"),
          contractInfo: contractInfo[meta?.tokenAbbr] || null,
        });
      })
      .on("mouseover", function(_event: MouseEvent, d: Link) {
        const tooltip = document.getElementById("link-tooltip");
        if (tooltip) {
          tooltip.style.display = "block";
          document.getElementById("tooltip-amount")!.textContent = d.amount.toFixed(2);
        }
      })
      .on("mousemove", function(event) {
        const tooltip = document.getElementById("link-tooltip");
        if (tooltip) {
          tooltip.style.top = `${event.pageY - 10}px`;
          tooltip.style.left = `${event.pageX + 10}px`;
        }
      })
      .on("mouseout", function() {
        const tooltip = document.getElementById("link-tooltip");
        if (tooltip) tooltip.style.display = "none";
      });

    const node = zoomG.append("g")
      .selectAll("circle")
      .data(nodes)
      .enter().append("circle")
      .attr("r", 15)
      .attr("fill", d => d.color)
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")
      .call(
        d3.drag<SVGCircleElement, Node>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      )
      .on("click", (event, d) => {
        event.stopPropagation();
        copyToClipboard(d.id);
        fetchData(d.id);
        fetchWalletData(d.id);
      });

    const nodeLabels = zoomG.append("g")
      .selectAll("text")
      .data(nodes)
      .enter().append("text")
      .attr("dy", -20)
      .attr("text-anchor", "middle")
      .text(d => d.id.substring(0, 4) + "..." + d.id.substring(d.id.length - 4))
      .style("font-size", "10px")
      .style("fill", "#333")
      .style("cursor", "pointer") 
      .on("click", (_event, d) => copyToClipboard(d.id));

const linkLabels = zoomG.append('g')
  .selectAll('text')
  .data(links)
  .enter()
  .append('text')
  .style('display', d => {
    if (showTrx && showTrc20) return 'block'; // اگر هر دو انتخاب شده‌اند همه را نمایش بده
    if (showTrx && d.type === 'trx') return 'block'; // اگر فقط TRX انتخاب شده
    if (showTrc20 && d.type === 'trc20') return 'block'; // اگر فقط TRC20 انتخاب شده
    return 'none'; // در غیر این صورت نمایش نده
  })
  .attr('font-size', d => d.amount > 1000 ? '10px' : '12px')
  .attr('dx', (_d, i) => i % 2 === 0 ? -10 : 10)
  .attr('dy', (_d, i) => i % 2 === 0 ? -10 : 10)
  .attr('fill', '#555')
  .text(d => {
    const meta = (d as any).txMeta;
    const symbol = meta?.tokenAbbr || 'TRX';
    return `${d.amount.toFixed(6)} ${symbol}`;
  });

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as Node).x!)
        .attr("y1", d => (d.source as Node).y!)
        .attr("x2", d => (d.target as Node).x!)
        .attr("y2", d => (d.target as Node).y!);

      node
        .attr("cx", d => d.x!)
        .attr("cy", d => d.y!);

      nodeLabels
        .attr("x", d => d.x!)
        .attr("y", d => d.y!);

      linkLabels
        .attr("x", d => ((d.source as Node).x! + (d.target as Node).x!) / 2)
        .attr("y", d => ((d.source as Node).y! + (d.target as Node).y!) / 2);
    });

    function dragstarted(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: Node) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [nodes, links, showTrx, showTrc20, showBoth, dimensions.width, dimensions.height]);
const filteredLinks = links.filter(link => {
  if (showTrx && showTrc20) return true;
  if (showTrx && link.type === 'trx') return true;
  if (showTrc20 && link.type === 'trc20') return true;
  return false;
});
  return (
    <div className="relative p-4 flex flex-col items-center gap-4 bg-gray-50 dark:bg-gray-900 h-[89vh]">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white"> گراف تراکنش کیف پول</h1>
      <div id="message" className="message" style={{display: 'none'}}></div>
      
<div className="flex flex-row-reverse justify-end gap-3">
  <div className="flex gap-2">
    <input
      className="border border-gray-300 px-3 py-1 rounded w-80"
      placeholder="آدرس کیف پول را وارد کنید"
      value={address}
      onChange={e => setAddress(e.target.value)}
      onKeyPress={e => e.key === 'Enter' && fetchData(address)}
    />
    <button
      onClick={() => fetchData(address)}
      disabled={isLoading}
      className="bg-indigo-600 text-white px-4 py-1 rounded hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
    >
      {isLoading ? 'در حال بارگیری...' : 'استعلام'}
    </button>
  </div>

  <div dir="rtl" className="flex flex-wrap gap-3 items-center">
    <label className="inline-flex items-center cursor-pointer">
      <div className="relative ">
        <input 
          type="checkbox" 
          checked={showTrx}
          onChange={() => setShowTrx(!showTrx)}
          className="sr-only peer"
        />
        <div className={`w-9 h-5 rounded-full peer ${showTrx ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-600'} peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600`}></div>
      </div>
      <span className="ml-2 text-xs font-medium text-gray-700 dark:text-gray-300">تراکنش‌های TRX</span>
    </label>
    
    <label className="inline-flex items-center cursor-pointer">
      <div className="relative">
        <input 
          type="checkbox" 
          checked={showTrc20}
          onChange={() => setShowTrc20(!showTrc20)}
          className="sr-only peer"
        />
        <div className={`w-9 h-5 rounded-full peer ${showTrc20 ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-600'} peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600`}></div>
      </div>
      <span className="ml-2 text-xs font-medium text-gray-700 dark:text-gray-300">تراکنش‌های TRC20</span>
    </label>
  </div>
</div>
      
      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        )}
        <div id="link-tooltip"
          className="absolute hidden p-2 text-xs bg-white border rounded shadow-lg pointer-events-none dark:bg-gray-800 dark:border-gray-700 z-50">
          <div className="font-semibold text-gray-800 dark:text-white">
            مقدار تراکنش: <span id="tooltip-amount"></span>
          </div>
        </div>

        <svg
          ref={svgRef}
          className="
            w-[75vw] h-[70vh] 
            max-w-[calc(1500px+20%*(100vw-1536px))] 
            min-w-[300px] max-h-[89vh]
            border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900 rounded shadow-xl


          "
        >
          <g ref={zoomRef} />
        </svg>
      </div>
    <div dir="rtl" className="fixed bottom-4 left-0 flex items-start z-50">
  {/* دکمه بازکننده */}
  <button 
    onClick={() => setIsGuideOpen(!isGuideOpen)}
    className="bg-white dark:bg-gray-800 p-2 rounded-r-lg shadow-md border border-r-0 border-gray-200 dark:border-gray-700"
  >
    {isGuideOpen ? (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    ) : (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    )}
  </button>

  {/* پنل راهنما */}
  {isGuideOpen && (
    <div className="bg-white dark:bg-gray-800 bg-opacity-90 dark:bg-opacity-90 rounded-r-xl rounded-l-none shadow-xl p-4 text-right text-xs text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 max-w-xs">
      <h3 className="font-bold text-gray-800 dark:text-white mb-2 flex items-center gap-1">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        راهنمای استفاده
      </h3>
      <ul className="space-y-2">
        <li className="flex items-start gap-2">
          <span className="inline-block w-3 h-3 mt-1 rounded-full bg-green-500"></span>
          <span>کلیک روی دایره: مشاهده تراکنش‌ها</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="inline-block w-3 h-3 mt-1 rounded-full bg-blue-500"></span>
          <span>کلیک روی متن دایره: کپی آدرس</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="inline-block w-3 h-3 mt-1 rounded-full bg-purple-500"></span>
          <span>برای مشاهده ارتباط بین چند کیف پول، آدرس‌ها را به ترتیب وارد کنید</span>
        </li>
      </ul>
    </div>
  )}
</div>

      {selectedInfo && (
        <div dir="rtl" className="absolute top-[-26px] left-[-55px] text-right bg-opacity-90 rounded-lg text-xs text-gray-700 space-y-1 max-w-xs z-50">
          <WalletDetailsModal 
            data={{
              ...selectedInfo,
              contractInfo: {
                ...selectedInfo.contractInfo,
                isToken: selectedInfo.token !== 'TRX',
                tokenLogo: selectedInfo.token === 'USDT' 
                  ? 'https://static.tronscan.org/production/logo/usdtlogo.png'
                  : 'https://static.tronscan.org/production/logo/trx.png'
              }
            }} 
            onClose={() => setSelectedInfo(null)} 
          />
        </div>
      )}
      {walletInfo && (
        
        <WalletInfoModal 
          data={walletInfo} 
          onClose={() => setWalletInfo(null)}
        
        />
      )}
    </div>
  );
};

export default TransactionGraph;