import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { FiCopy } from 'react-icons/fi';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import { useParams } from 'react-router-dom';
 import trxIcon from '../../css/images/trx.webp';
   import btcIcon from '../../css/images/btc.webp';
   import ethIcon from '../../css/images/eth.webp';
   import bnbIcon from '../../css/images/bnb.webp';
   import solIcon from '../../css/images/Solana_logo.webp';
   import { apiGet, apiPost } from '../Authentication/Api';
import Modal from './Modal';
interface SpecifireResponse {
  network: number;
}

interface Token {
  token_address: string;
  name: string;
  symbol: string;
  balance: string;
  decimals: number;
}

interface WalletInfoResponse {
  wallet_address: string;
  native_token: {
    balance: string | number;
    symbol: string;
    decimals: number;
  };
  blockchain: string;      
  tokens: Token[];        
}
type NetworkType = 'btc' | 'ethereum' | 'bnb' | 'tron' | 'sol';
const networkLogos: Record<NetworkType, string> = {
  btc: btcIcon,
  ethereum: ethIcon,
  bnb: bnbIcon,
  tron: trxIcon,
  sol: solIcon
};
interface Token {
  token_address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: string;
}

interface WalletData {
  address: string;
  balance: string;
  symbol: string;
  blockchain: NetworkType;
  nativeDecimal: number;
  tokens: Token[];
}

interface NodeDatum extends d3.SimulationNodeDatum {
  id: string;
  type: 'wallet' | 'token';
  balance: string;
  symbol: string;
  address?: string;
  name?: string;
}

interface LinkDatum extends d3.SimulationLinkDatum<NodeDatum> {
  source: string;
  target: string;
  value: number;
  symbol: string;
}

const WalletGraph: React.FC = () => {
  // const zoomRef = useRef<SVGGElement | null>(null);
     const { language } = useLanguage();
        const t = translations[language];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [networkType, setNetworkType] = useState<NetworkType | null>(null);
  const { walletId } = useParams<{ walletId: string }>();
const NetworkBadge: React.FC<{ network: NetworkType }> = ({ network }) => (
  <div className="flex items-center bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
    <img 
      src={networkLogos[network]} 
      alt={network} 
      className="w-5 h-5 mr-2"
    />
    <span className="text-sm font-medium capitalize">{network}</span>
  </div>
);
  const colorScale = d3.scaleOrdinal<string>()
    .domain(['wallet', 'token'])
    .range(['#FFD700', '#4CAF50']);
// Token card component
const TokenCard: React.FC<{ token: Token; network: NetworkType }> = ({ token, network }) => (
  <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
    <div className="flex items-start justify-between mb-3">
      <h3 
        className="text-lg font-semibold text-gray-800 dark:text-white overflow-hidden text-ellipsis whitespace-nowrap max-w-[70%]" 
        title={`${token.name} (${token.symbol})`}
      >
        {token.name} ({token.symbol})
      </h3>
      <NetworkBadge network={network} />
    </div>
    <p 
      className="text-sm mb-2 text-gray-600 dark:text-gray-400 overflow-hidden text-ellipsis whitespace-nowrap" 
      title={`${t.balance} ${parseFloat(token.balance).toLocaleString()} ${token.symbol}`}
    >
      {t.balance}: <span dir="ltr">{parseFloat(token.balance).toLocaleString()} {token.symbol}</span>
    </p>
    <p className="text-xs mb-3 text-gray-500 dark:text-gray-500 break-all">
      {t.wallet_address}:<span dir="ltr"> {token.token_address}</span>
    </p>
    <button
      onClick={() => copyToClipboard(token.token_address)}
      className="flex items-center text-blue-500 hover:text-blue-700 transition-colors text-sm"
    >
      <FiCopy className="ml-1 mr-2" size={14} />
      {t.copy}
    </button>
  </div>
);
  const [showModal, setShowModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
 const userResponseRef = useRef<string | null>(null);
  const onConfirm = () => {
userResponseRef.current = 'bnb';
setShowModal(false);

  };

  const onCancel = () => {
    
    userResponseRef.current = 'ethereum';
    setShowModal(false);
  };
const isBNBAddress = async (_address: string): Promise<NetworkType | null> => {
  if (isProcessing) return null;
  setIsProcessing(true);

  setShowModal(true);

  return await new Promise((resolve) => {
    const checkResponse = setInterval(() => {
      if (userResponseRef.current !== null) {
        const chosenNet = userResponseRef.current === 'ethereum' ? 'ethereum' : 'bnb';
        clearInterval(checkResponse);
        clearTimeout(timeoutId);

        // cleanup بعد از گرفتن انتخاب کاربر (قبل از resolve یا بلافاصله بعدش)
        setShowModal(false);
  
        setIsProcessing(false);

        // پاک کردن ref بعد از resolve (یا قبلش) تا از تداخل جلوگیری بشه
        userResponseRef.current = null;

        resolve(chosenNet);
      }
    }, 100);

    const timeoutId = setTimeout(() => {
      clearInterval(checkResponse);
      setShowModal(false);
      setIsProcessing(false);
      // default
      resolve('ethereum');
    }, 5000);
  });
};

  const guessNetworkFromAddress = async (address: string): Promise<NetworkType | null> => {
    const addr = address.trim();
    if (addr.startsWith("T") && addr.length === 34) return "tron";
    if (addr.startsWith("0x") && addr.length === 42) {
    // فراخوانی isBNBAddress به صورت async
    return await isBNBAddress(addr);
  }
    if (addr.startsWith("bnb") && addr.length === 42) return "bnb";
    if (addr.startsWith("S") && (addr.length === 44 || addr.length > 50)) return "sol";
    if (addr.startsWith("1") || addr.startsWith("3") || addr.startsWith("bc1")) return "btc";
    return null;
  };
useEffect(() => {
  return () => {
    setShowModal(false);


    setIsProcessing(false);
  };
}, []);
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
const fetchWalletData = async (address: string, keepExisting = false) => {
  if (!address) return;
  setIsLoading(true);

  try {
    let netType: NetworkType | null = keepExisting ? networkType : await guessNetworkFromAddress(address);

    // 🔹 تشخیص شبکه
    if (!netType) {
      try {
        const response = await apiPost<SpecifireResponse>(`/specifire/${address}`);
        const data = response.data;

        const netMap: Record<number, NetworkType> = {
          1: 'btc',
          2: 'ethereum',
          3: 'bnb',
          4: 'tron',
          5: 'sol'
        };
        netType = netMap[data.network as keyof typeof netMap] || null;
      } catch (err) {
        console.warn("specifire API failed:", err);
        netType = await guessNetworkFromAddress(address) || 'tron'; // fallback
      }
    }

    if (!netType) {
      netType = 'tron';
      showMessage("شبکه شناسایی نشد، پیش‌فرض TRON استفاده می‌شود");
    }

    setNetworkType(netType);

    // 🔹 دریافت اطلاعات کیف پول
    const response = await apiGet<WalletInfoResponse>(
      `/wallet_info?wallet_address=${address}&blockchain=${netType}`
    );

    const data = response.data;
    console.log(data)
    const walletInfo: WalletData = {
      address: data.wallet_address,
      balance: data.native_token.balance.toString(),
      symbol: data.native_token.symbol,
blockchain: netType,
      nativeDecimal: data.native_token.decimals,
      tokens: data.tokens.map((token: any) => ({
        token_address: token.token_address,
        name: token.name,
        symbol: token.symbol,
        balance: token.balance.toString(),
        decimals: token.decimals
      }))
    };

    setWalletData(walletInfo);
  } catch (error) {
    console.error("Error fetching wallet info:", error);
    showMessage("خطا در دریافت اطلاعات کیف پول");
  } finally {
    setIsLoading(false);
  }
};


  useEffect(() => {
    if (walletId) {
      setWalletAddress(walletId);
      fetchWalletData(walletId);
    }
  }, [walletId]);

  useEffect(() => {
    if (!svgRef.current || !walletData) return;
    const nodes: NodeDatum[] = [
      {
        id: walletData.address,
        type: 'wallet',
        balance: walletData.balance,
        symbol: walletData.symbol,
        address: walletData.address
      },
      ...walletData.tokens.map(token => ({
        id: token.token_address,
        type: 'token' as const,
        balance: token.balance,
        symbol: token.symbol,
        address: token.token_address,
        name: token.name
      }))
    ];
    const links: LinkDatum[] = walletData.tokens.map(token => ({
      source: walletData.address,
      target: token.token_address,
      value: parseFloat(token.balance) || 1,
      symbol: token.symbol
    }));

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(150).strength(0.5))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(30));

    const zoomG = svg.append('g');

    svg.append('defs').selectAll('marker')
      .data(['arrow'])
      .enter().append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25) // تنظیم موقعیت پیکان
      .attr('refY', 0)
      .attr('markerWidth', 8) // اندازه ثابت
      .attr('markerHeight', 8) // اندازه ثابت
      .attr('orient', 'auto')
      .attr('fill', '#999')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5');
   const link = zoomG.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.8)
      .attr('stroke-width', 2) // ضخامت ثابت برای همه لینک‌ها
      .attr('marker-end', 'url(#arrow)');
    const node = zoomG.append('g')
      .selectAll('circle')
      .data(nodes)
      .enter().append('circle')
      .attr('r', d => d.type === 'wallet' ? 25 : 15)
      .attr('fill', d => colorScale(d.type))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .call(drag(simulation) as any);

  const nodeLabels = zoomG.append("g")
      .selectAll("text")
      .data(nodes)
      .enter().append("text")
      .attr("dy", d => d.type === 'wallet' ? -30 : -20)
      .attr("text-anchor", "middle")
      .text(d => {
        if (d.type === 'wallet') return `کیف شما (${d.address?.substring(0, 6)}...)`;
        return `${d.symbol} (${d.address?.substring(0, 6)}...)`;
      })
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("fill", "#333")
      .style("pointer-events", "none")
      .style("user-select", "none");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        zoomG.attr('transform', event.transform);
      });

    svg.call(zoom);
    node.on('mouseover', function(event, d) {
      d3.select(this)
        .attr('r', d.type === 'wallet' ? 30 : 20)
        .attr('stroke-width', 3);
      
      if (!tooltipRef.current) return;
      
      tooltipRef.current.innerHTML = `
        <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-w-xs">
          <h3 class="text-lg font-bold mb-2 text-gray-800 dark:text-white">${d.type === 'wallet' ? t.wallet0 : d.name || d.symbol}</h3>
          <p class="text-sm mb-1 text-gray-600 dark:text-gray-300">
            <span class="font-medium">${t.wallet_address}:</span> 
            <span class="font-mono">${d.address}</span>
          </p>
          <p class="text-sm mb-1 text-gray-600 dark:text-gray-300">
            <span class="font-medium">${t.balance}:</span> 
            <span class="font-mono">${parseFloat(d.balance).toLocaleString()} ${d.symbol}</span>
          </p>
          <button class="flex items-center text-blue-500 hover:text-blue-700 mt-2 transition-colors" onclick="navigator.clipboard.writeText('${d.address}')">
            <FiCopy class="mr-1" size={14} /> ${t.copy}
          </button>
        </div>
      `;
      
      tooltipRef.current.style.opacity = '1';
      tooltipRef.current.style.left = `${event.pageX + 15}px`;
      tooltipRef.current.style.top = `${event.pageY}px`;
    })
      .on('mouseout', function(_, d) {
      d3.select(this)
        .attr('r', d.type === 'wallet' ? 25 : 15)
        .attr('stroke-width', 2);
      
      if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
    });


     simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node
        .attr('cx', d => d.x!)
        .attr('cy', d => d.y!);

      nodeLabels
        .attr('x', d => d.x!)
        .attr('y', d => d.y!);
    });

function drag(simulation: d3.Simulation<NodeDatum, undefined>) {
  function dragstarted(event: d3.D3DragEvent<SVGCircleElement, NodeDatum, NodeDatum>) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    event.subject.fx = event.subject.x;
    event.subject.fy = event.subject.y;
  }

  function dragged(event: d3.D3DragEvent<SVGCircleElement, NodeDatum, NodeDatum>) {
    event.subject.fx = event.x;
    event.subject.fy = event.y;
  }

  function dragended(event: d3.D3DragEvent<SVGCircleElement, NodeDatum, NodeDatum>) {
    if (!event.active) simulation.alphaTarget(0);
    event.subject.fx = null;
    event.subject.fy = null;
  }

  return d3.drag<SVGCircleElement, NodeDatum>()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended);
}

    return () => {
      simulation.stop();
    };
  }, [walletData]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showMessage(`${t.copied_to_clipboard}`);
    });
  };

  return (
   <div className="h-[89vh] relative flex flex-col lg:flex-row w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
  {/* Left Panel - Search and Graph */}
  <div className="w-full lg:w-2/3 flex flex-col">
    {/* Search Box */}
    <div className="p-4 bg-white dark:bg-gray-800 shadow-md">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={walletAddress}
          onChange={(e) => setWalletAddress(e.target.value)}
          placeholder={t.wallet_address_placeholder}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <button
          onClick={() => fetchWalletData(walletAddress)}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shadow"
          disabled={isLoading}
        >
          {isLoading ? t.loading : t.Search}
        </button>
      </div>
      {walletData && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner rtl">
          <p className="font-semibold">{t.network}: {walletData.blockchain}</p>
          <p className="font-semibold">{t.balance}: <span className=''>{walletData.balance} {walletData.symbol}</span></p>
        </div>
      )}
    </div>

    {/* Graph Container */}
    <div className="relative flex-1">
      {/* <svg ref={svgRef} width="100%" height="100%" className="absolute inset-0" /> */}
      <div
        ref={tooltipRef}
        className="fixed opacity-0 pointer-events-auto p-0 rounded-lg shadow-lg text-sm transition-opacity duration-200 z-50 overflow-hidden"
        style={{ maxWidth: '300px' }}
      />
    </div>
  </div>

  {/* Right Panel - Token Cards */}
  <div className="w-full lg:w-1/3 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-y-auto p-4">
    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">{t.wallet_tokens}</h2>

    {walletData && (
      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">{t.information_wallet}</h3>
          <NetworkBadge network={walletData.blockchain} />
        </div>
        <p className="text-sm mb-2">{t.wallet_address}: {walletData.address}</p>
        <p className="text-sm font-medium">{t.balance}: <span className='ltr'>{walletData.symbol}</span> {parseFloat(walletData.balance).toLocaleString()}</p>
        <p className="text-sm mt-2">{t.token_num}: {walletData.tokens.length}</p>
      </div>
    )}

    {walletData?.tokens.map((token) => (
      <TokenCard 
        key={token.token_address} 
        token={token} 
        network={walletData.blockchain} 
      />
    ))}

   {showModal && (
              <Modal
             message={t.error_detect_address}
                onConfirm={onConfirm}
                onCancel={onCancel}
                isOpen={showModal}
                confirmText={t.bnb}
                cancelText={t.ethereum}
              />
            )}
      </div>
    </div>
  );
};

export default WalletGraph;