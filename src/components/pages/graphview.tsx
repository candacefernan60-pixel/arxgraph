import React, { useRef, useState, useEffect, useMemo } from "react";
import * as d3 from "d3";
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import { FiFilter, FiX, FiCheck,FiSearch} from 'react-icons/fi';
import trxIcon from '../../css/images/trx.webp';
import btcIcon from '../../css/images/btc.webp';
import ethIcon from '../../css/images/eth.webp';
import bnbIcon from '../../css/images/bnb.webp';
import solIcon from '../../css/images/Solana_logo.webp';
import { apiGet} from "../Authentication/Api";
import Modal from './Modal';
import axios from "axios";
import walletLogo from "../../css/images/walletLogo.webp";
// interface SpecifireResponse {
//   network: number;
// }

interface WalletInfoResponse {
  wallet_address: string;
  native_token: {
    balance: number;
    symbol: string;
    decimals: number;
  };
  blockchain: string;
  tokens: Array<{
    name: string;
    symbol: string;
    balance: number;
    decimals: number;
    token_address: string;
  }>;
}

interface TransactionsListResponse {
  transactions: Array<any>;
  tokens?: TokenInfo2[];
}
export interface TokenInfo2 {
  contract_address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: string;
  balance_formatted: string;
}
type NetworkName = 'tron' | 'btc' | 'ethereum' | 'bnb' | 'sol' ;
interface FilterFields {
  amountMin: string;
  amountMax: string;
  date: string;
  hash?: string;
  includeOnlyUSDT: boolean;
  usdtMin: string;
  usdtMax: string;
  tokenAddress: string;
  tokenSymbol: string; 
}
type FiltersType = Record<NetworkName, Partial<FilterFields>>;
type Node = d3.SimulationNodeDatum & {
  id: string;
  color: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
  network?: string; 
};
interface Link {
    source: string | Node;
    target: string | Node;
    amount: number;
    value: number;
    count: number;
    type: NetworkType;
    txMeta?: TxMeta;
    curveIndex: number;
    id?:string;
}interface TxMeta {
    hash: string;
    tokenName?: string;
    tokenAbbr?: string;
    tokenDecimal?: number;
    contractType?: number;
    block?: number;
    timestamp?: number;
    tokenAddress?:string;
}
interface TokenInfo {
  token_name: string;
  token_symbol: string;
  balance: string;
  token_decimal: number;
}
interface WalletData {
    address: string;
    balance: string;
    symbol: string;
    blockchain: string;
    tokens: TokenInfo[];
}
type NetworkType =  'sol' |'btc' | 'ethereum' | 'bnb' | 'tron'  ;
const networks: { value: NetworkType; label: string; color: string; icon: string }[] = [
  { 
    value: 'tron', 
    label: 'TRON (TRX)', 
    color: '#ff0000', 
    icon: trxIcon 
  },
  { 
    value: 'btc', 
    label: 'Bitcoin', 
    color: '#F7931A', 
    icon: btcIcon 
  },
  { 
    value: 'ethereum', 
    label: 'Ethereum', 
    color: '#627EEA',
    icon: ethIcon
  },
  { 
    value: 'bnb', 
    label: 'BNB', 
    color: '#F3BA2F', 
    icon: bnbIcon 
  },
  { 
    value: 'sol', 
    label: 'Solana', 
    color: '#00FFA3', 
    icon: solIcon  
  },
];
  const knownTokens: Record<string, { network: NetworkType; symbol: string }> = {
  'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t': { network: 'tron', symbol: 'USDT' },
  '0xdac17f958d2ee523a2206206994597c13d831ec7': { network: 'ethereum', symbol: 'USDT' },
  '0x55d398326f99059ff775485246999027b3197955': { network: 'bnb', symbol: 'USDT' },
   '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { network: 'ethereum', symbol: 'UNI' },
  // Add more token contracts as needed
};
interface NetworkFilterProps {
  selectedNetworks: NetworkType[];
  setSelectedNetworks: (networks: NetworkType[]) => void;
  filters: FiltersType;
  setFilters: React.Dispatch<React.SetStateAction<FiltersType>>;
  walletTokens: { [network in NetworkType]?: TokenInfo[] };
  address: string; // Add this
  fetchData: (addr: string, keepExisting?: boolean) => void; // Add this
   setIsFilterChange: React.Dispatch<React.SetStateAction<boolean>>;
}
const NetworkFilter: React.FC<NetworkFilterProps> = ({ 
  selectedNetworks, 
  setSelectedNetworks,
  filters,
  setFilters,
  walletTokens,
address, 
  fetchData,
  setIsFilterChange 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { language } = useLanguage();
        const t = translations[language];
  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
      >
        <FiFilter className="text-gray-700 dark:text-gray-300" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {t.filter_button}  
        </span>
      </button>

      {isModalOpen && (
        <NetworkFilterModal
          selectedNetworks={selectedNetworks}
          setSelectedNetworks={setSelectedNetworks}
          networks={networks}
          filters={filters}
          setFilters={setFilters}
          onClose={() => setIsModalOpen(false)}
          walletTokens={walletTokens}     
          address={address} 
          fetchData={fetchData}
          setIsFilterChange={setIsFilterChange}
        />
      )}
    </>
  );
};
const popularTokens: Record<NetworkType, Array<{symbol: string, address: string, name: string}>> = {
  tron: [
    { symbol: 'USDT', address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', name: 'Tether USD' },
    // { symbol: 'TRX', address: 'TRX', name: 'Tron' }, // برای توکن اصلی شبکه از مقدار خاصی استفاده کنید
    // { symbol: 'BTT', address: 'TAFjULxiVgT4qWk6UZwjqwZXTSaGaqnVp4', name: 'BitTorrent' },
    // { symbol: 'JST', address: 'TCFLL5dx5ZJdKnWuesXxi1VPwjLVmWZZy9', name: 'JUST' },
    // { symbol: 'WIN', address: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7', name: 'WINkLink' },
    // سایر توکن‌های معروف TRON
  ],
  ethereum: [
    { symbol: 'USDT', address: '0xdac17f958d2ee523a2206206994597c13d831ec7', name: 'Tether USD' },
    // { symbol: 'ETH', address: 'ETH', name: 'Ethereum' },
    { symbol: 'USDC', address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', name: 'USD Coin' },
    // { symbol: 'DAI', address: '0x6b175474e89094c44da98b954eedeac495271d0f', name: 'Dai Stablecoin' },
    // سایر توکن‌های معروف Ethereum
  ],
  bnb: [
    { symbol: 'USDT', address: '0x55d398326f99059ff775485246999027b3197955', name: 'Tether USD' },
    // { symbol: 'BNB', address: 'BNB', name: 'Binance Coin' },
    { symbol: 'BUSD', address: '0xe9e7cea3dedca5984780bafc599bd69add087d56', name: 'Binance USD' },
    // سایر توکن‌های معروف BNB Chain
  ],
  btc: [
    // { symbol: 'BTC', address: 'BTC', name: 'Bitcoin' },
  ],
  sol: [
    // { symbol: 'SOL', address: 'SOL', name: 'Solana' },
    // { symbol: 'USDT', address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', name: 'Tether USD' },
    // سایر توکن‌های معروف Solana
  ],
} 
;

const NetworkFilterModal = ({
  selectedNetworks,
  setSelectedNetworks,
  networks,
  filters,
  setFilters,
  onClose,
   walletTokens,
    address,
  fetchData ,
  setIsFilterChange
}: {
  selectedNetworks: NetworkType[];
  setSelectedNetworks: (networks: NetworkType[]) => void;
  networks: { value: NetworkType; label: string; color: string; icon: string }[];
  filters: FiltersType;
  setFilters: React.Dispatch<React.SetStateAction<FiltersType>>;
  onClose: () => void;
 walletTokens: { [network in NetworkType]?: TokenInfo[] };
   address: string; 
  fetchData: (addr: string, keepExisting?: boolean) => void;
  setIsFilterChange?: React.Dispatch<React.SetStateAction<boolean>>;
  
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'networks' | 'filters'>('networks');

  const filteredNetworks = networks.filter(network =>
    network.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleNetwork = (networkValue: NetworkType) => {
    if (selectedNetworks.includes(networkValue)) {
      if (selectedNetworks.length > 1) {
        setSelectedNetworks(selectedNetworks.filter(n => n !== networkValue));
      }
    } else {
      setSelectedNetworks([...selectedNetworks, networkValue]);
    }
  };
const handleFilterChange = (network: NetworkType, field: keyof FilterFields, value: string | boolean) => {
  setFilters(prev => ({
    ...prev,
    [network]: {
      ...prev[network],
      [field]: value
    }
  }));

    if (typeof setIsFilterChange === 'function') {
    setIsFilterChange(true);
  }


};

const resetTokenFilter = (network: NetworkType) => {
  setFilters(prev => ({
    ...prev,
    [network]: {
      ...prev[network],
      tokenAddress: '',
      tokenSymbol: ''
    }
  }));
  
  if (address) {
    fetchData(address, false);
  }
};
const resetFilters = () => {
  const allNetworks = networks.map(n => n.value);
  setSelectedNetworks(allNetworks);

  const newFilters: FiltersType = {} as FiltersType;
  allNetworks.forEach(n => {
    newFilters[n] = { 
      amountMin: '', 
      amountMax: '', 
      date: '', 
      hash: '', 
      includeOnlyUSDT: false,
      tokenAddress: ''
    };
  });
  setFilters(newFilters);
};
  const { language } = useLanguage();
  const t = translations[language];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{t.advancedfilter}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <FiX className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('networks')}
            className={`flex-1 py-3 font-medium text-sm transition-colors ${
              activeTab === 'networks' 
                ? 'text-indigo-600 border-b-2 border-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            {t.networks}
          </button>
          <button
            onClick={() => setActiveTab('filters')}
            className={`flex-1 py-3 font-medium text-sm transition-colors ${
              activeTab === 'filters' 
                ? 'text-indigo-600 border-b-2 border-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
           {t.filtersetting}
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'networks' ? (
            <>
              <div className="relative mb-4">
                <FiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={t.Searchnetwork}
                  className="w-full pr-10 pl-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                {filteredNetworks.map(network => (
                  <div
                    key={network.value}
                    onClick={() => toggleNetwork(network.value)}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedNetworks.includes(network.value)
                        ? 'bg-indigo-50 dark:bg-indigo-900/30'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <img 
                      src={network.icon}
                      alt={network.label}
                      className="w-6 h-6 rounded-full mr-3 object-contain"
                      onError={e => { (e.target as HTMLImageElement).src = 'https://static.tronscan.org/production/upload/logo/default.png'; }}
                    />
                    <span className="flex-1 text-gray-800 dark:text-gray-200">{network.label}</span>
                    {selectedNetworks.includes(network.value) && <FiCheck className="text-indigo-600 dark:text-indigo-400" />}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
{selectedNetworks.map(networkValue => {
  const network = networks.find(n => n.value === networkValue);
  if (!network) return null;
  const availableTokens = [
      ...(popularTokens[networkValue] || []),
      ...((walletTokens[networkValue] || []).map(token => ({
        symbol: token.token_symbol,
        address: token.token_address,
        name: token.token_name
      })))
    ];
    
    // حذف توکن‌های تکراری بر اساس آدرس
    const uniqueTokens = availableTokens.filter((token, index, self) =>
      index === self.findIndex(t => t.address === token.address)
    );

  return (
    <div key={networkValue} className="mb-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
      <div className="flex items-center mb-4">
        <img 
          src={network.icon}
          alt={network.label}
          className="w-6 h-6 rounded-full mr-2"
        />
        <h4 className="font-medium text-gray-800 dark:text-gray-200">{network.label}</h4>
      </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              {t.min_amount}
                        </label>
                        <input
                          type="number"
                          placeholder="0.00"
                          className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                          value={filters[networkValue]?.amountMin || ''}
                          onChange={e => handleFilterChange(networkValue, 'amountMin', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          {t.max_amount}                        </label>
                        <input
                          type="number"
                          placeholder="0.00"
                          className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                          value={filters[networkValue]?.amountMax || ''}
                          onChange={e => handleFilterChange(networkValue, 'amountMax', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                     {t.datetransaction}
                        </label>
                        <input
                          type="date"
                          className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                          value={filters[networkValue]?.date || ''}
                          onChange={e => handleFilterChange(networkValue, 'date', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
{t.hash}
                        </label>
                        <input
                          type="text"
                          placeholder={t.searchhash}
                          className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                          value={filters[networkValue]?.hash || ''}
                          onChange={e => handleFilterChange(networkValue, 'hash', e.target.value)}
                        />
                      </div>
                   
                    </div>
         {(networkValue === 'tron' || networkValue === 'ethereum' || networkValue === 'bnb') && (
  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
{/* <label className="flex items-center text-sm font-medium text-blue-800 dark:text-blue-200">
  <input
    type="checkbox"
    className="mr-2"
    checked={filters[networkValue]?.includeOnlyUSDT ?? false}
    onChange={e => handleFilterChange(networkValue, 'includeOnlyUSDT', e.target.checked)} 
  />
  نمایش فقط تراکنش‌های USDT 
</label>
    
    {filters[networkValue]?.includeOnlyUSDT && (  // حفظ شرط
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-blue-600 dark:text-blue-300 mb-1">
            حداقل USDT
          </label>
          <input
            type="number"
            placeholder="0.00"
            className="w-full p-2 border border-blue-300 rounded focus:ring-1 focus:ring-blue-500 dark:bg-blue-800/30 dark:border-blue-600"
            value={filters[networkValue]?.usdtMin || ''}
            onChange={e => handleFilterChange(networkValue, 'usdtMin', e.target.value)}
          />
        </div>
        
        <div>
          <label className="block text-xs text-blue-600 dark:text-blue-300 mb-1">
            حداکثر USDT
          </label>
          <input
            type="number"
            placeholder="0.00"
            className="w-full p-2 border border-blue-300 rounded focus:ring-1 focus:ring-blue-500 dark:bg-blue-800/30 dark:border-blue-600"
            value={filters[networkValue]?.usdtMax || ''}
            onChange={e => handleFilterChange(networkValue, 'usdtMax', e.target.value)}
          />
        </div>
      </div>
    )} */}
     <div className="mt-4">
              <label className="block text-xs text-blue-600 dark:text-blue-300 mb-1">
               {t.selecttoken}
                </label>
              <select
                className="w-full p-2 border border-blue-300 rounded focus:ring-1 focus:ring-blue-500 dark:bg-blue-800/30 dark:border-blue-600"
                value={filters[networkValue]?.tokenSymbol || ''}
                onChange={e => {
                  const symbol = e.target.value;
                  handleFilterChange(networkValue, 'tokenSymbol', symbol);
                  
                  // پیدا کردن آدرس قرارداد بر اساس نماد توکن
                  const token = uniqueTokens.find(t => t.symbol === symbol);
                  if (token) {
                    handleFilterChange(networkValue, 'tokenAddress', token.address);
                  } else {
                    handleFilterChange(networkValue, 'tokenAddress', '');
                  }
                }}
              >
             <option value="">{t.all_tokens}</option>
                {uniqueTokens.map(token => (
                  <option key={token.symbol} value={token.symbol}>
                    {token.symbol} - {token.name}
                  </option>
                ))}
              </select>
            </div>
       <div className="mt-4">
      <label className="block text-xs text-blue-600 dark:text-blue-300 mb-1">
       {t.specific_token_address}
      </label>
      <input
        type="text"
      placeholder={t.token_contract_placeholder}

        className="w-full p-2 border border-blue-300 rounded focus:ring-1 focus:ring-blue-500 dark:bg-blue-800/30 dark:border-blue-600"
        value={filters[networkValue]?.tokenAddress || ''}
        onChange={e => handleFilterChange(networkValue, 'tokenAddress', e.target.value)}
      />
      <p className="text-xs text-gray-500 mt-1">
         {t.token_filter_desc}
      </p>
    </div>
<button
  onClick={() => resetTokenFilter(networkValue)}
  className="mt-2 px-3 py-1 bg-gray-200 rounded text-sm"
>
  {t.removefiltertoken}
</button>
  </div>
  
)}
                  </div>
                );
              })}
            </>
          )}
          <div className="mt-6 flex justify-end gap-3">
         <button
  onClick={resetFilters}
  className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-gray-800 dark:text-gray-200"
>
  {t.reset_filters}
</button>
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {t.fetch_btn}
             
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
interface WalletData {
  address: string;
  balance: string;
  nativeDecimal: number; 
  tokens: TokenInfo[];
}
interface TokenInfo {
  token_name: string;
  token_symbol: string;
  balance: string;
  token_decimal: number;
  token_address: string;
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
  const formatBalance = (balance: string, decimals: number) => {
    const value = parseFloat(balance);
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: decimals
    });
  };
  const { language } = useLanguage();
        const t = translations[language];
  return (
    <div dir='rtl' className="absolute left-[-10px] top-0 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 border rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col mx-4 overflow-hidden">
        <div className="flex justify-between items-center border-b p-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">{t.wallet_details_title}</h3>
          <button
            onClick={onClose}
            className="text-red-500 font-bold hover:text-red-700 text-xl"
            title="Close"
          >
            ✕
          </button>
        </div>

          <div className="p-4 flex-grow overflow-y-auto text-sm text-gray-800 dark:text-gray-100">
          <div className="mb-4">
            <p className="font-semibold">آدرس:</p>
            <p className="break-all text-left text-xs ltr">{data.address}</p>
             <p className="break-all text-left text-xs ltr">{data.blockchain}</p>
          </div>
          <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded mb-4">
            <p className="text-xs text-gray-600 dark:text-gray-300">موجودی اصلی</p>
            <p className="font-bold text-lg">
              {formatBalance(data.balance, data.nativeDecimal)}
              <span>{data.symbol}</span>
            </p>
          </div>
          {hasTokens ? (
            <div>
              <h4 className="font-semibold mb-3 text-gray-700 dark:text-white">توکن‌ها</h4>
              <div className="max-h-60 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-600 text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-3 py-2 text-right">نام</th>
                      <th className="px-3 py-2 text-right">نماد</th>
                      <th className="px-3 py-2 text-right">مقدار</th>
                         <th className="px-3 py-2 text-right">آدرس</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {data.tokens.map((token, index) => {
                      const formattedBalance = formatBalance(token.balance, token.token_decimal);
                      return (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-3 py-2 flex items-center gap-2">
                            {/* {token.token_url && (
                              <img
                                src={token.token_url}
                                alt={token.token_name}
                                className="w-5 h-5 rounded-full"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://static.tronscan.org/production/upload/logo/default.png";
                                }}
                              />
                            )} */}
                             <span className="truncate max-w-[100px]">{token.token_name}</span>
                          </td>
                          <td className="px-3 py-2 text-right">{token.token_symbol}</td>
                          <td className="px-3 py-2 text-left ltr">{formattedBalance}</td>
                           <td className="px-3 py-2 text-left ltr">{token.token_address}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
           <div className="text-center py-6 text-gray-500 dark:text-gray-400">
  {t.notfoundtoken}
</div>
          )}
        </div>
      </div>
    </div>
  );
};
const fetchContractDetails = async (contractAddress: string, blockchain: string) => {
  try {
    const token = sessionStorage.getItem('access_token');
    const headers: HeadersInit = {
      'Accept': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await apiGet(`/api/contract_details?contract_address=${contractAddress}&blockchain=${blockchain}`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching contract details:", error);
    return null;
  }
};

const WalletDetailsModal = ({ data, onClose }: { data: any; onClose: () => void }) => {
    const [copied, setCopied] = useState(false);
    const [contractDetails, setContractDetails] = useState<any>(null);

    useEffect(() => {
        if (data && data.tokenAddress) {
            const fetchData = async () => {
                const details = await fetchContractDetails(data.tokenAddress, data.blockchain);
                setContractDetails(details);
            };
            fetchData();
        }
    }, [data]);
    const handleCopy = (text: string) => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            
            
        } finally {
            document.body.removeChild(textarea);
        }
    };
    const { language } = useLanguage();
    const t = translations[language];
    return (
            <div className="absolute top-4 left-4 bg-white dark:bg-gray-800 border rounded-2xl shadow-2xl overflow-auto z-50 p-6 text-sm w-[340px] max-h-[80vh]">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{t.transaction_details_title}</h3>
                <button onClick={onClose} className="text-red-500 hover:text-red-600 font-bold text-xl">✕</button>
            </div>
            <div className="space-y-3 text-gray-700 dark:text-gray-200 leading-relaxed">
              {contractDetails && (
    <div className="mt-4 border-t pt-3">
        <h4 className="font-semibold text-gray-800 dark:text-white mb-1">{t.contract_info}</h4>
        <p><strong>{t.name_colon}</strong> {contractDetails.name}</p>
        <p><strong>{t.symbol_colon}</strong> {contractDetails.symbol}</p>
  
        <p><strong>{t.decimals}</strong> {contractDetails.decimals}</p>
        <p><strong>{t.total_supply}</strong> {contractDetails.total_supply_formatted}</p>
        <p><strong>{t.creator}</strong> {contractDetails.creator}</p>
        <p><strong>{t.verified}</strong> {contractDetails.verified ? t.yes : t.no}</p>
    </div>
)}
                {data.address && <p><strong>{t.address_label}</strong> {data.address}</p>}
                {data.from && <p><strong>{t.from_label}</strong> {data.from}</p>}
                {data.to && <p><strong>{t.to_label}</strong> {data.to}</p>}
                {data.count !== undefined && <p><strong>{t.transaction_count}</strong> {data.count}</p>}
                {data.totalAmount !== undefined && (
                    <p><strong>{t.total_amount}</strong> {data.totalAmount.toFixed(2)}</p>
                )}
                {data.amount !== undefined && (
                    <p><strong>{t.amount_colon}</strong> {data.amount.toFixed(2)} {data.token || data.type?.replace('-token', '').toUpperCase()}</p>
                )}
                {data.tokenName && <p><strong>{t.token_colon}</strong> {data.tokenName} ({data.token})</p>}
                {data.hash && (
                    <div className="flex items-center text-right gap-2" style={{direction:'rtl'}}>
                        <p className="truncate max-w-[200px]">
                            <strong>{t.hash_label}</strong>{' '}
                            {data.hash.slice(0, 6)}...{data.hash.slice(-6)}
                        </p>
                        <button
                            onClick={() => handleCopy(data.hash)}
                            className="text-gray-500 hover:text-blue-500"
                            title={t.copy_hash}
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
                        {copied && <span className="text-green-500 text-xs">{t.copied}</span>}
                    </div>
                )}
                {data.block && <p><strong>{t.block_label}</strong> {data.block}</p>}
                {data.timestamp && <p><strong>{t.date_label}</strong> {data.timestamp}</p>}

                {data.contractInfo && data.token && data.contractInfo[data.token] && (
                    <div className="mt-4 border-t pt-3">
                        <h4 className="font-semibold text-gray-800 dark:text-white mb-1">{t.token_info}</h4>
                        <p><strong>{t.token_type}</strong> {data.contractInfo[data.token].isToken ? t.token_word : t.coin_word}</p>
                        {data.contractInfo[data.token].tag1 && (
                            <p>
                                <strong>{t.public_tag}</strong>{' '}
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
                            <p><strong>{t.name_colon}</strong> {data.contractInfo[data.token].name}</p>
                        )}
                        {data.contractInfo[data.token].vip && (
                            <p><strong>{t.vip_status}</strong> {t.active}</p>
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
const exchangeAddresses = new Map<string, { name: string; icon: string }>([
  ["TJDENsfBJs4RFETt1X1Z8xKo2W5K6LpQs5", { name: "Binance", icon: "/icons/binance.svg" }],
  ["TXFBqBbqJommqZf7BV8TyYBJZmZNcryyEP", { name: "OKX", icon: "/icons/okx.svg" }],
  ["TLGDj6Y7uK5H1w9HQ1f4mHyKZ5hTsKqBQh", { name: "KuCoin", icon: "/icons/kucoin.svg" }],
  ["TM1zzNDZD7HjvDS3tjK2tD4dRo6Xq8r5Dp", { name: "Bybit", icon: "/icons/bybit.svg" }],
  ["TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR", { name: "MEXC", icon: "/icons/mexc.svg" }],
]);

const TransactionGraph: React.FC = () => {
  const fetchTimer = useRef<number | null>(null);
        const { language } = useLanguage();
        const [isFilterChange, setIsFilterChange] = useState<boolean>(false);
        const t = translations[language];
        const [walletInfo, setWalletInfo] = useState<WalletData & { address: string } | null>(null);
        const [selectedInfo, setSelectedInfo] = useState<any | null>(null);
        const svgRef = useRef<SVGSVGElement | null>(null);
        const zoomRef = useRef<SVGGElement | null>(null);
        const [address, setAddress] = useState("");
        const [nodes, setNodes] = useState<Node[]>([]);
        const [links, setLinks] = useState<Link[]>([]);
        const [isLoading, setIsLoading] = useState(false);
        const colorMap = useRef<Map<string, string>>(new Map());
        const simulationRef = useRef<d3.Simulation<Node, Link> | null>(null);
        const [isGuideOpen, setIsGuideOpen] = useState(false);
        const [dimensions, setDimensions] = useState({
            width: Math.min(window.innerWidth * 0.9, 1200),
            height: Math.min(window.innerHeight * 0.8, 800)
        });
const [filters, setFilters] = useState<FiltersType>({
  tron: { amountMin: '', amountMax: '', date: '', hash: '', includeOnlyUSDT: false, tokenAddress: '' },
  btc: { amountMin: '', amountMax: '', date: '', hash: '' },
  ethereum: { amountMin: '', amountMax: '', date: '', hash: '', includeOnlyUSDT: false, tokenAddress: '' },
  bnb: { amountMin: '', amountMax: '', date: '', hash: '', includeOnlyUSDT: false, tokenAddress: '' },
  sol: { amountMin: '', amountMax: '', date: '', hash: '' },
});
const [walletTokens, setWalletTokens] = useState<{ [network in NetworkType]?: TokenInfo[] }>({});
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
const [networkType, setNetworkType] = useState<NetworkType | null>(null);
const [txLimit, setTxLimit] = useState<number>(10);
const [selectedNetworks, setSelectedNetworks] = useState<NetworkType[]>(['tron', 'ethereum', 'bnb']);
const fetchWalletInfo = async (address: string, networkType: NetworkType) => {
  try {
    const chainMap: Record<NetworkType, string> = {
      btc: "bitcoin",
      tron: "tron", 
      ethereum: "ethereum",
      bnb: "bnb",
      sol: "solana",
    };
  
    const chain = chainMap[networkType];
    const response = await apiGet<WalletInfoResponse>(`/wallet_info?wallet_address=${address}&blockchain=${chain}`);
    const data = response.data;
    const walletData: WalletData = {
        address: data.wallet_address,
        balance: data.native_token.balance.toString(),
        symbol: data.native_token.symbol,
        blockchain: data.blockchain,
        nativeDecimal: data.native_token.decimals,
        tokens: data.tokens.map((token: any) => ({
          token_name: token.name,
          token_symbol: token.symbol,
          balance: token.balance.toString(),
          token_decimal: token.decimals,
          token_address: token.token_address
        }))
      };
      console.log("Wallet tokens:", walletData.tokens);
        setWalletInfo(walletData);
    // ذخیره توکن‌ها در state جداگانه
    setWalletTokens(prev => ({
      ...prev,
      [networkType]: walletData.tokens
    }));

  } catch (error) {
    console.error("Error fetching wallet info:", error);
    showMessage("خطا در دریافت اطلاعات کیف پول");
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
    const copyToClipboard = (text: string): void => {
        
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
         
            showMessage(`${t.address_copied} ${text}`);
        } catch (err) {
            console.error('خطا در کپی کردن:', err);
            showMessage(t.copy_error);
        } finally {
            document.body.removeChild(textarea);
        }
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

async function guessNetworkFromAddress(address: string): Promise<NetworkType | null> {
  const addr = address.trim();

  if (addr.startsWith("T") && addr.length === 34) return "tron"; 
  if (addr.startsWith("0x") && addr.length === 42) {

    return await isBNBAddress(addr);
  }
  if (addr.startsWith("bnb") && addr.length === 42) return "bnb"; 
  if (addr.startsWith("S") && (addr.length === 44 || addr.length > 50)) return "sol"; 
  if (addr.startsWith("1") || addr.startsWith("3") || addr.startsWith("bc1")) return "btc"; 
  return null;
}
    
async function fetchData(addr: string, keepExisting = false): Promise<void> {
  if (!addr) return;
  setIsLoading(true);
  try {
    // مرحله 1: تصمیم‌گیری شبکه (netType)
    let netType: NetworkType | null = null;

    if (keepExisting && networkType) {
      netType = networkType;
    } else {
      netType = await guessNetworkFromAddress(addr);
    }

    if (!netType) {
      // شبکه پشتیبانی نمیشه یا تشخیص داده نشد
      setShowModal(false);
      setIsLoading(false);
      console.warn(t.network_not_supported, addr);
      return;
    }

    // اگر لازم بود state شبکه رو به‌روزرسانی کن
    if (netType !== networkType) {
      setNetworkType(netType);
    }

    // تنظیم selectedNetworks (مطابق منطق قبلی شما)
    const baseNetworks: Record<string, NetworkType[]> = {
      btc: ['btc'],
      tron: ['tron'],
      ethereum: ['ethereum'],
      bnb: ['bnb'],
      sol: ['sol']
    };
    setSelectedNetworks(baseNetworks[netType] || [netType]);

    // map برای پارامتر blockchain که backend میفهمه
    const chainMap: Record<string, string> = {
      btc: "bitcoin",
      tron: "tron",
      ethereum: "ethereum",
      bnb: "bnb",
      sol: "solana"
    };
    const chain = chainMap[netType] || "tron";
    // 4. دریافت تراکنش‌ها
      const myFilter = (filters as any)[netType as string] || {};
    const rawToken = myFilter?.tokenAddress || '';
    const tokenAddress = rawToken ? String(rawToken).toLowerCase() : '';

   let txData: TransactionsListResponse;
    try {
      

           console.log("Token address from filters:", tokenAddress);
  let txUrl = `/transactions_list?wallet_address=${encodeURIComponent(addr)}&blockchain=${encodeURIComponent(chain)}&limit=${txLimit}`;
    if (tokenAddress) {
      txUrl += `&token=${encodeURIComponent(tokenAddress)}`;
    }
   

  console.log("Sending request to:", txUrl);
const response = await apiGet<TransactionsListResponse>(txUrl);
console.log("Received response status:", response?.status ?? 'no-status', response?.data);

   
      txData = response.data;
      console.log('response from:',txData)
    } catch (error) {
           setShowModal(false);
       console.error(t.unknown_error, error);
      
       if (axios.isAxiosError(error)) {

    if (error.code === 'ECONNABORTED') {
      showMessage(t.request_timeout);
    } else if (error.response) {
      console.error("Response error:", error.response.status, error.response.data);
      showMessage(`${t.server_error} ${error.response.status}`);
    } else if (error.request) {
      console.error("No response received:", error.request);
      showMessage(t.no_response);
    }
  } else if (error instanceof TypeError && error.message === "Failed to fetch") {
    showMessage(t.connection_issue);
  } else {
    showMessage(t.unknown_error);

  }
       txData = { transactions: [] };
    }

    // 5. فیلتر کردن تراکنش‌ها با استفاده از فیلترهای کاربر
    let  filteredTx = txData.transactions.filter((tx: any) => {
      // فیلترهای کاربر برای شبکه فعلی
      const networkFilter = filters[netType as keyof FiltersType];
      
      // فیلتر مقدار
      const min = networkFilter?.amountMin ? parseFloat(networkFilter.amountMin) : null;
      const max = networkFilter?.amountMax ? parseFloat(networkFilter.amountMax) : null;
const amount = parseFloat(tx.amount_formatted ?? tx.amount ?? "0");

      
      if (min !== null && amount < min) return false;
      if (max !== null && amount > max) return false;
      
      // فیلتر تاریخ
      if (networkFilter?.date) {
        const txDate = new Date(tx.timestamp);
        const filterDate = new Date(networkFilter.date);
        
        if (
          txDate.getFullYear() !== filterDate.getFullYear() ||
          txDate.getMonth() !== filterDate.getMonth() ||
          txDate.getDate() !== filterDate.getDate()
        ) {
          return false;
        }
      }
      // فیلتر هش
      if (networkFilter?.hash && !tx.hash.toLowerCase().includes(networkFilter.hash.toLowerCase())) {
        return false;
      }

// --- فیلتر توکن ---
if (networkFilter?.tokenAddress) {
  const filterToken = networkFilter.tokenAddress.toLowerCase();

  // 1. اولویت با token_address داخل خود تراکنش
  let txToken = tx.token_address?.toLowerCase();

  // 2. اگر نبود، contract_address رو چک کن (بعضی API ها اینو میدن)
  if (!txToken && tx.contract_address) {
    txToken = tx.contract_address.toLowerCase();
  }

  // 3. اگر باز هم نبود، از tokens[] ریسپانس استفاده کن
  if (!txToken && txData.tokens?.length) {
    txToken = txData.tokens[0].contract_address?.toLowerCase();
  }

  // فیلتر نهایی
  if (!txToken || txToken !== filterToken) {
    return false;
  }
}

//console.log("Checking tx:", tx);

      return true;
    });
    
console.log("Filtered transactions:", filteredTx);
    // 6. پردازش داده‌ها برای گراف
   const newNodes: Node[] = [];
  const newLinks: Link[] = [];
  const nodeMap = new Map<string, Node>();
const linkGroups = new Map<string, Link[]>();
// Collect all token addresses from transactions and walletTokens
const tokenAddrs = new Set<string>();

// From transactions
(filteredTx || []).forEach((tx: any) => {
  if (tx.token_address) tokenAddrs.add(tx.token_address.toLowerCase());
});

// From walletTokens (dynamic)
const walletTokenAddrs = (walletTokens[netType] || []).map((t: any) => (t.token_address || '').toLowerCase()).filter(Boolean);
walletTokenAddrs.forEach(a => tokenAddrs.add(a));

// Create nodes for token contracts if they don't exist
tokenAddrs.forEach(addr => {
  if (!nodeMap.has(addr)) {
    const contractNode: Node = {
      id: addr,
      color: getColor(addr, colorMap.current),
      network: netType || 'ethereum',
      x: Math.random() * dimensions.width,
      y: Math.random() * dimensions.height
    };
    nodeMap.set(addr, contractNode);
    newNodes.push(contractNode);
  }
});
  filteredTx.forEach((tx: any, index: number) => {
    const addresses = [tx.from, tx.to].filter(Boolean);
    
  addresses.forEach(address => {
    if (!nodeMap.has(address)) {
      const node: Node = {
        id: address,
        color: getColor(address, colorMap.current),
        network: netType || 'trx',
        x: Math.random() * dimensions.width,
        y: Math.random() * dimensions.height
      };
      nodeMap.set(address, node);
      newNodes.push(node);
    }
  });


    // ایجاد لینک‌های جداگانه برای هر تراکنش
 if (tx.from && tx.to) {
    const key = `${tx.from}-${tx.to}-${tx.hash}-${index}-${tx.token_address || 'native'}`;
const amount = parseFloat(tx.amount_formatted ?? tx.amount ?? "0");

let effectiveTokenAddr: string | undefined = tx.token_address?.toLowerCase();
if (!effectiveTokenAddr && tx.contract_address) {
  effectiveTokenAddr = tx.contract_address.toLowerCase();
}
if (!effectiveTokenAddr && txData.tokens?.length) {
  effectiveTokenAddr = txData.tokens[0].contract_address?.toLowerCase();
}
      // تشخیص شبکه برای تراکنش‌های توکن
      let transactionNetworkType = netType || 'trx';
    if (tx.token_address) {
      const tokenInfo = knownTokens[tx.token_address.toLowerCase()];
      if (tokenInfo) {
        transactionNetworkType = tokenInfo.network;
      }
    }
      
      // ایجاد لینک جدید
   const newLink: Link = {
  source: tx.from,
  target: tx.to,
  amount,
  value: amount,
  count: 1,
  type: transactionNetworkType,
  txMeta: {
    hash: tx.hash,
    tokenAbbr: tx.token_symbol || netType?.toUpperCase() || 'TRX',
    tokenAddress: effectiveTokenAddr,   // ✅ حالا همیشه پر میشه
    block: tx.block_number,
    timestamp: tx.timestamp
  },
  id: key,
  curveIndex: 0
};

    const linkKey = `${tx.from}-${tx.to}`;
    if (!linkGroups.has(linkKey)) linkGroups.set(linkKey, []);
    linkGroups.get(linkKey)!.push(newLink);

       if (tx.token_address) {
      const tokenAddr = tx.token_address.toLowerCase();
  const tokenAddressFilter = filters[netType]?.tokenAddress?.toLowerCase();
  const shouldCreateContractEdges = 
    !tokenAddressFilter || tokenAddressFilter === tokenAddr;

  console.log("Contract edge check:", {
    txHash: tx.hash,
    txToken: tx.token_address?.toLowerCase(),
    filter: tokenAddressFilter,
    shouldCreateContractEdges
  });



  if (!tokenAddressFilter || tokenAddressFilter === tokenAddr) {
        // نود قرارداد
        if (!nodeMap.has(tokenAddr)) {
          const contractNode: Node = {
            id: tokenAddr,
            color: getColor(tokenAddr, colorMap.current),
            network: netType || 'tron',
            x: Math.random() * dimensions.width,
            y: Math.random() * dimensions.height
          };
          nodeMap.set(tokenAddr, contractNode);
          newNodes.push(contractNode);
        }
    // 1) wallet -> contract
     const contractLink1: Link = {
          source: tx.from,
          target: tokenAddr,
          amount,
          value: amount,
          count: 1,
          type: transactionNetworkType,
          txMeta: {
            hash: tx.hash,
            tokenAbbr: tx.token_symbol,
            tokenAddress: tx.token_address,
            block: tx.block_number,
            timestamp: tx.timestamp
          },
          id: `${tx.from}-${tokenAddr}-contract-${tx.hash}`,
          curveIndex: 0
        };
        const k1 = `${tx.from}-${tokenAddr}`;
        if (!linkGroups.has(k1)) linkGroups.set(k1, []);
        linkGroups.get(k1)!.push(contractLink1);

        // لینک contract → to
        const contractLink2: Link = {
          source: tokenAddr,
          target: tx.to,
          amount,
          value: amount,
          count: 1,
          type: transactionNetworkType,
          txMeta: {
            hash: tx.hash,
            tokenAbbr: tx.token_symbol,
            tokenAddress: tx.token_address,
            block: tx.block_number,
            timestamp: tx.timestamp
          },
          id: `${tokenAddr}-${tx.to}-contract-${tx.hash}`,
          curveIndex: 0
        };
        const k2 = `${tokenAddr}-${tx.to}`;
        if (!linkGroups.has(k2)) linkGroups.set(k2, []);
        linkGroups.get(k2)!.push(contractLink2);
        console.log("Adding contract links:", contractLink1, contractLink2);

  }
}
}
    

  });
  console.log("linkGroups before pushing to newLinks:", linkGroups);

    linkGroups.forEach((groupLinks) => {
    const mid = (groupLinks.length - 1) / 2;
    groupLinks.forEach((link, idx) => {
      link.curveIndex = idx - mid; // مثلاً برای 3 لینک: -1, 0, 1
      newLinks.push(link);
    });
    
  });
  
    // 7. به‌روزرسانی state با حذف نودهای تکراری
if (!keepExisting) {
  setNodes(newNodes);
  setLinks(newLinks);
} else {
  setNodes(prev => {
    const prevNodes = [...prev];
    const uniqueNodes = newNodes.filter(newNode =>
      !prevNodes.some(prevNode => prevNode.id === newNode.id)
    );
    return [...prevNodes, ...uniqueNodes];
  });

  setLinks(prev => {
    const prevLinks = [...prev];
    // const uniqueLinks = newLinks.filter(newLink =>
    //   !prevLinks.some(prevLink =>
    //     prevLink.source === newLink.source &&
    //     prevLink.target === newLink.target
    //   )
    // );
    const uniqueLinks = newLinks.filter(newLink =>
  !prevLinks.some(prevLink =>
    prevLink.id === newLink.id // چک با id یکتا
  )
);

    return [...prevLinks, ...uniqueLinks];
  });
}
console.log("Filtered transactions:", filteredTx);
console.log("Generated newNodes:", newNodes);
console.log("Generated newLinks:", newLinks);
  } catch (err) {
    console.error("Error fetching data:", err);
    showMessage(t.network_error);
  } finally {
    setIsLoading(false);
  }
};

const filteredLinks = useMemo(() => {
  return links.filter(link => {
    if (!selectedNetworks.includes(link.type)) return false;
    
    const networkType = link.type as NetworkName;
    const linkFilters = filters[networkType];
    const tokenAddressFilter = linkFilters?.tokenAddress;
    if (tokenAddressFilter) {
      const linkTokenAddress = link.txMeta?.tokenAddress;
      if (!linkTokenAddress || linkTokenAddress.toLowerCase() !== tokenAddressFilter.toLowerCase()) {
        return false;
      }
    } // حذف اگر نیاز ندارید: if (link.txMeta?.tokenAddress && !linkFilters?.includeTokens) return false;

    const isUSDT = link.txMeta?.tokenAbbr === 'USDT' || 
                   (link.txMeta?.tokenAddress && knownTokens[link.txMeta.tokenAddress.toLowerCase()]?.symbol === 'USDT');
    
    if (linkFilters?.includeOnlyUSDT) {  // اگر چک true باشه (فقط USDT)
      if (!isUSDT) return false;  // غیر USDT رو فیلتر کن
      // فیلترهای خاص USDT
      if (linkFilters?.usdtMin && link.amount < parseFloat(linkFilters.usdtMin)) return false;
      if (linkFilters?.usdtMax && link.amount > parseFloat(linkFilters.usdtMax)) return false;
    } else {  // پیش‌فرض: همه رو نشون بده (شامل USDT بدون فیلتر خاص)
      // هیچ فیلتر اضافی برای USDT اعمال نکن (فقط عمومی‌ها)
    }

    // فیلترهای عمومی برای همه (شامل USDT)
    if (linkFilters?.amountMin && link.amount < parseFloat(linkFilters.amountMin)) return false;
    if (linkFilters?.amountMax && link.amount > parseFloat(linkFilters.amountMax)) return false;
    if (linkFilters?.date) {
      const timestamp = link.txMeta?.timestamp;
      if (!timestamp) return false;
      
      const txDate = new Date(timestamp);
      const filterDate = new Date(linkFilters.date);
        const tokenFilter = linkFilters?.tokenAddress;
    if (tokenFilter) {
      const linkTokenAddress = link.txMeta?.tokenAddress;
      if (!linkTokenAddress || linkTokenAddress.toLowerCase() !== tokenFilter.toLowerCase()) {
        return false;
      }
    }
      return (
        txDate.getFullYear() === filterDate.getFullYear() &&
        txDate.getMonth() === filterDate.getMonth() &&
        txDate.getDate() === filterDate.getDate()
      );
    }
     const tokenFilter = linkFilters?.tokenAddress;
    if (tokenFilter) {
      const linkTokenAddress = link.txMeta?.tokenAddress;
      if (!linkTokenAddress || linkTokenAddress.toLowerCase() !== tokenFilter.toLowerCase()) {
        return false;
      }
    }
    return true;
  });
}, [links, selectedNetworks, filters]);


useEffect(() => {
  return () => {
    setShowModal(false);


    setIsProcessing(false);
  };
}, []);

  
useEffect(() => {
  if (!address) return;

  // clear previous timer
  if (fetchTimer.current) {
    window.clearTimeout(fetchTimer.current);
    fetchTimer.current = null;
  }

  fetchTimer.current = window.setTimeout(async () => {
    const useExistingNetwork = !!networkType; // اگر شبکه قبلا تشخیص داده شده باشه
    console.log("Debounced fetch start", { address, networkType, useExistingNetwork, filters });

    try {
      await fetchData(address, useExistingNetwork);
    } catch (err) {
      console.error("fetchData failed:", err);
    } finally {
      setIsFilterChange(false);
      fetchTimer.current = null;
    }
  }, 600);

  return () => {
    if (fetchTimer.current) {
      window.clearTimeout(fetchTimer.current);
      fetchTimer.current = null;
    }
  };
}, [filters, address, networkType, isFilterChange]);

useEffect(() => {
  if (nodes.length === 0 && filteredLinks.length === 0) return;

  const svg = d3.select(svgRef.current);
  const zoomG = d3.select(zoomRef.current);
  
  zoomG.selectAll("*").remove();
  svg.selectAll("defs").remove();
  
  // Set up zoom behavior
  const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
    .scaleExtent([0.1, 8])
    .on("zoom", (event) => {
      zoomG.attr("transform", event.transform);
    });

  if (svgRef.current) {
    d3.select(svgRef.current).call(zoomBehavior as any);
  }

  // Create arrow markers with border and smaller size
  const defs = svg.append("defs");
  
  networks.forEach(network => {
    defs.append("marker")
      .attr("id", `arrowhead-${network.value}`)
      .attr("viewBox", "0 -4 8 8") // Smaller viewBox
      .attr("refX", 38) // Adjusted for curve
      .attr("refY", 0)
      .attr("orient", "auto")
      .attr("markerWidth", 4) // Smaller marker
      .attr("markerHeight", 4) // Smaller marker
      .append("path")
      .attr("d", "M0,-4L8,0L0,4") // Smaller path
      .attr("fill", network.color)
      .attr("stroke", "#fff") // Add border (white for visibility, adjust as needed)
      .attr("stroke-width", 0.5); // Border thickness
  });

  // Create straight lines with proper spacing
  const link = zoomG.append("g")
    .selectAll("path")
    .data(filteredLinks)
    .enter()
    .append("path")
    .attr("fill", "none")
    .attr("stroke", d => {
      const baseType = d.type.split('-')[0] as NetworkType;
      switch(baseType) {
        case 'tron': return '#ff0000';
        case 'ethereum': return '#627EEA';
        case 'bnb': return '#F3BA2F';
        case 'btc': return '#F7931A';
        case 'sol': return '#00FFA3';
        default: return '#616161';
      }
    })
    .attr("stroke-width", d => Math.max(1, Math.min(4, Math.log((d.amount || 0) + 1) * (1 + Math.log(d.count || 1))))) // Adjusted width: thinner max, consider count
    .attr("marker-end", d => {
      const baseType = d.type.split('-')[0] as NetworkType;
      return `url(#arrowhead-${baseType})`;
    })
    .on("click", (event, d) => {
      event.stopPropagation();
          const symbol = d.txMeta?.tokenAbbr || d.type.split('-')[0].toUpperCase()
      const amount = d.amount || 0;
       const blockchainMap: Record<NetworkType, string> = {
    'tron': 'tron',
    'btc': 'bitcoin',
    'ethereum': 'ethereum',
    'bnb': 'bnb',
    'sol': 'solana'
  };
  const blockchain = blockchainMap[d.type as NetworkType] || 'tron';

  setSelectedInfo({
    ...d.txMeta,
    type: d.type,
    from: typeof d.source === 'string' ? d.source : d.source.id,
    to: typeof d.target === 'string' ? d.target : d.target.id,
    amount: amount,
    transaction: symbol,
    tokenAddress: d.txMeta?.tokenAddress,
    blockchain: blockchain
  });
});

  // Create nodes
  const node = zoomG.append("g")
    .selectAll("g")
    .data(nodes)
    .enter()
    .append("g")
    .attr("transform", d => `translate(${d.x}, ${d.y})`)
    .call(
      d3.drag<SVGGElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended)
    )
    .on("click", async (event, d) => {
      event.stopPropagation();
      fetchData(d.id, true);
      if (networkType) {
        await fetchWalletInfo(d.id, networkType);
      }
    });

  // Add circles to nodes
  node.each(function(d) {
    const g = d3.select(this);
    const exchange = exchangeAddresses.get(d.id);
    
    if (exchange) {
      g.append("image")
        .attr("xlink:href", exchange.icon)
        .attr("width", 30)
        .attr("height", 30)
        .attr("x", -15)
        .attr("y", -15)
        .attr("class", "exchange-node");
    } else {
       g.append("image")
          .attr("xlink:href", walletLogo)
          .attr("width", 40)
.attr("height", 40)
.attr("x", -15)   // نصف width
.attr("y", -20)
        .attr("r", 15)
        // .attr("fill", d.color)
        .attr("stroke", "#fff")
        .attr("stroke-width", 2);
    }
  });

  // Add node labels
  const nodeLabels = zoomG.append("g")
    .selectAll("text")
    .data(nodes)
    .enter()
    .append("text")
    .attr("dy", -20)
    .attr("text-anchor", "middle")
    .text(d => `${d.id.substring(0, 4)}...${d.id.substring(d.id.length - 4)}`)
    .style("font-size", "10px")
    .style("fill", "#333")
    .style("cursor", "pointer")
    .on("click", (event, d) => {
      event.stopPropagation();
      copyToClipboard(d.id);
    });

  // Add link labels
 // تغییر در بخش linkLabels - استفاده از group به جای text مستقیم
// تغییر در بخش linkLabels - استفاده از group به جای text مستقیم
const linkLabels = zoomG.append('g')
  .selectAll('g')
  .data(filteredLinks)
  .enter()
  .append('g')
  .attr('class', 'link-label-group');

// برای هر گروه، هم آیکون و هم متن اضافه می‌کنیم
linkLabels.each(function(d) {
  const g = d3.select(this);
  const baseType = d.type.split('-')[0] as NetworkType;
  const network = networks.find(n => n.value === baseType);
  
  // محاسبه متن مانند قبل
  const symbol = d.txMeta?.tokenAbbr || d.type.split('-')[0].toUpperCase();
  const amount = d.amount || 0;
  
  let displayText = '';
  if (amount === 0) {
    displayText = `0 ${symbol}`;
  } else if (amount < 0.000001) { 
    displayText = `${amount} ${symbol}`; 
  } else if (amount < 0.0001) {
    displayText = `${parseFloat(amount.toFixed(8)).toString()} ${symbol}`;
  } else if (amount < 1) {
    displayText = `${amount.toFixed(6)} ${symbol}`;
  } else if (amount < 1000) {
    displayText = `${amount.toFixed(1)} ${symbol}`;
  } else {
    displayText = `${(amount / 1000).toFixed(1)}K ${symbol}`;
  }

  // اضافه کردن آیکون شبکه
  if (network) {
    g.append('image')
      .attr('xlink:href', network.icon)
      .attr('width', 16)
      .attr('height', 16)
      .attr('x', -25) // فاصله از متن
      .attr('y', -8)
      .attr('class', 'network-icon');
  }

  // اضافه کردن متن
  g.append('text')
    .attr('font-size', d.amount > 100 ? '10px' : '8px')
    .attr('text-anchor', 'middle')
    .attr('fill', () => {
      switch (baseType) {
        case 'tron': return '#000';
        case 'ethereum': return '#000';
        case 'bnb': return '#000';
        case 'btc': return '#000';
        case 'sol': return '#000';
        default: return '#000';
      }
    })
    .attr('dy', '0.3em')
    .text(displayText);
});

const linkForce = d3.forceLink<Node, Link>(filteredLinks)
  .id(d => d.id)
  .distance(200)
  .strength(0.5); 

const simulation = d3.forceSimulation<Node>(nodes)
  .force("link", linkForce)
  .force("charge", d3.forceManyBody().strength(-1500)) 
  .force("center", d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
  .force("collision", d3.forceCollide().radius(60)) 
  .alphaMin(0.01)
  .alphaDecay(0.05)
  .restart();

simulationRef.current = simulation;

// Update positions on each tick
simulation.on("tick", () => {
  // Update link positions
  link.attr("d", d => {
    const source = d.source as Node;
    const target = d.target as Node;
    const dx = target.x! - source.x!;
    const dy = target.y! - source.y!;
    const dr = Math.sqrt(dx * dx + dy * dy);
    const normalize = dr > 0 ? 1 / dr : 0;
    const offset = d.curveIndex * 30; // Increased offset for better separation
    const offsetX = dy * normalize * offset;
    const offsetY = -dx * normalize * offset;
    const midX = (source.x! + target.x!) / 2 + offsetX;
    const midY = (source.y! + target.y!) / 2 + offsetY;
    return `M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`;
  });

  // Update node positions
  node.attr("transform", d => `translate(${d.x},${d.y})`);
  
  // Update node label positions
  nodeLabels
    .attr("x", d => d.x!)
    .attr("y", d => d.y!);
  
  // Update link label positions - حالا برای گروه‌ها
  // Update link label positions - حالا برای گروه‌ها
linkLabels.each(function(d) {
  const source = d.source as Node;
  const target = d.target as Node;
  const dx = target.x! - source.x!;
  const dy = target.y! - source.y!;
  const dr = Math.sqrt(dx * dx + dy * dy);
  const normalize = dr > 0 ? 1 / dr : 0;
  const offset = d.curveIndex * 30;
  const offsetX = dy * normalize * offset;
  const offsetY = -dx * normalize * offset;

  // مختصات نقطه کنترل (Q)
  const midX = (source.x! + target.x!) / 2 + offsetX;
  const midY = (source.y! + target.y!) / 2 + offsetY;

  // محاسبه نقطه وسط منحنی (t=0.5)
  const t = 0.5;
  const x = (1 - t) * (1 - t) * source.x! + 2 * (1 - t) * t * midX + t * t * target.x!;
  const y = (1 - t) * (1 - t) * source.y! + 2 * (1 - t) * t * midY + t * t * target.y!;

  // محاسبه زاویه
  const dx_dt = 2 * (1 - t) * (midX - source.x!) + 2 * t * (target.x! - midX);
  const dy_dt = 2 * (1 - t) * (midY - source.y!) + 2 * t * (target.y! - midY);
  const angle = Math.atan2(dy_dt, dx_dt) * (180 / Math.PI);

  const g = d3.select(this);
  
  // تنظیم موقعیت گروه - بدون چرخش
  g.attr("transform", `translate(${x}, ${y})`);
  
  // تنظیم موقعیت داخلی آیکون و متن
  g.select('image')
    .attr('x', -10) // فاصله آیکون از مرکز
    .attr('y', -20);
  
  g.select('text')
    .attr('x', 0) // متن در مرکز
    .attr('y', 0);
});
});

  // Drag functions
  function dragstarted(event: any, d: Node) {
    if (!event.active && simulationRef.current) {
      simulationRef.current.alphaTarget(0.3).restart();
    }
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event: any, d: Node) {
    d.fx = event.x;
    d.fy = event.y;
    if (simulationRef.current) {
      simulationRef.current.alpha(0.3).restart();
    }
  }

  function dragended(event: any, d: Node) {
    if (!event.active && simulationRef.current) {
      simulationRef.current.alphaTarget(0);
    }
    d.fx = null;
    d.fy = null;
  }

  return () => {
    if (simulationRef.current) {
      simulationRef.current.stop();
    }
  };
}, [nodes, filteredLinks, dimensions.width, dimensions.height, selectedNetworks]);
    return (
    <div className="relative p-4 flex flex-col items-center gap-4 bg-gray-50 dark:bg-gray-900 max-h-[100vh]">
  <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{t.wallet_graph_title}</h1>
  <div id="message" className="message" style={{ display: 'none' }}></div>

  <div className="flex flex-row-reverse justify-end gap-3">
    <div className=" flex gap-2">
      <input
        className="border border-gray-300 px-3 py-1 rounded w-80"
        placeholder={t.mainpage_box1_placeholder1}
        value={address}
        onChange={e => setAddress(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && fetchData(address)}
      />
        <input
          type="number"
          min={1}
          className="border px-3 py-1 rounded w-20"
          value={txLimit}
          onChange={e => setTxLimit(Number(e.target.value))}
          title={t.transaction_limit}
        />
      <button
        onClick={() => fetchData(address)}
        disabled={isLoading}
        className="bg-indigo-600 text-white px-4 py-1 rounded hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
      >
        {isLoading ? t.wallet_loading : t.wallet_fetch_button}
      </button>
    </div>

    {/* فیلترهای کشویی */}
    <div className="relative">

<NetworkFilter 
  selectedNetworks={selectedNetworks}
  setSelectedNetworks={setSelectedNetworks}
  filters={filters}
  setFilters={setFilters}
    walletTokens={walletTokens}
 address={address}
  fetchData={fetchData} 
  setIsFilterChange={setIsFilterChange}
/>
  </div>
  </div> 

           <div className="relative">
  {isLoading && (
    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      <span className="sr-only">{t.wallet_loading_spinner}</span>
    </div>
  )}
  
  <div 
    id="link-tooltip"
    className="absolute hidden p-2 text-xs bg-white border rounded shadow-lg pointer-events-none dark:bg-gray-800 dark:border-gray-700 z-50"
  >
    <div className="font-semibold text-gray-800 dark:text-white">
      {t.wallet_tooltip_transaction_amount}: <span id="tooltip-amount"></span>
    </div>
    <div className="font-semibold text-gray-800 dark:text-white">
      {t.wallet_tooltip_transaction_count}: <span id="tooltip-count"></span>
    </div>
    <div className="font-semibold text-gray-800 dark:text-white">
      {t.wallet_tooltip_transaction_type}: <span id="tooltip-type"></span>
    </div>
  </div>

  <svg
    ref={svgRef}
    className="
      w-[80vw] h-[68vh]
      max-w-[calc(1500px+20%*(100vw-1536px))]
      min-w-[300px] max-h-[89vh]
      border border-gray-300 dark:border-gray-700
      bg-white dark:bg-gray-900 rounded shadow-xl
    "
  >
    <g ref={zoomRef} />
  </svg>
</div>

<div 
  dir={language === 'fa' ? 'rtl' : 'ltr'}
  className={`
    fixed bottom-4 z-50 flex items-start
    ${language === 'fa' ? 'left-0' : 'right-0'}
  `}
>
  {/* Guide Toggle Button */}
  <button
    onClick={() => setIsGuideOpen(!isGuideOpen)}
    className={`
      bg-white dark:bg-gray-800 p-2 shadow-md border
      ${language === 'fa' ? 
        'rounded-r-lg border-r-0' : 
        'rounded-l-lg border-l-0'
      }
      border-gray-200 dark:border-gray-700
    `}
    aria-label={isGuideOpen ? t.wallet_guide_hide : t.wallet_guide_show}
  >
  
    {isGuideOpen ? (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-4 w-4" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor"
        aria-hidden="true"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d={language === 'fa' ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} 
        />
      </svg>
    ) : (
      <h6 className="text-xs flex items-center">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 mr-1" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
          aria-hidden="true"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d={language === 'fa' ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
          />
        </svg>
        {t.wallet_guide_button}
      </h6>
    )}
  </button>

  {/* Guide Panel */}
            {isGuideOpen && (
              <div className="bg-white dark:bg-gray-800 bg-opacity-90 dark:bg-opacity-90 rounded-r-xl rounded-l-none shadow-xl p-4 text-right text-xs text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 max-w-xs">
                <h3 className="font-bold text-gray-800 dark:text-white mb-2 flex items-center gap-1">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4 text-indigo-500" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                    />
                  </svg>
                  {t.wallet_guide_title}
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="inline-block w-3 h-3 mt-1 rounded-full bg-green-500" aria-hidden="true"></span>
                    <span>{t.wallet_guide_point1}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="inline-block w-3 h-3 mt-1 rounded-full bg-blue-500" aria-hidden="true"></span>
                    <span>{t.wallet_guide_point2}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="inline-block w-3 h-3 mt-1 rounded-full bg-purple-500" aria-hidden="true"></span>
                    <span>{t.wallet_guide_point3}</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
<div id="link-tooltip"></div>
{selectedInfo && (
  <div dir="rtl" className="absolute top-[-26px] left-[-50px] text-right bg-opacity-90 rounded-lg text-xs text-gray-700 space-y-1 max-w-xs z-50">
    <WalletDetailsModal
      data={selectedInfo}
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
    );
};

export default TransactionGraph;