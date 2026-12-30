// src/components/pages/WalletManager.tsx
import { useState, useEffect } from 'react';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import WalletModal from './WalletModal';

// src/types/walletTypes.ts
export interface Wallet {
  id: number;
  name: string;
  address: string;
  category: 'favorite' | 'recent' | 'saved';
  ownerid: string;
  blockchain: string;
  lasttransaction: string;
  amount: number;
}

export type WalletFormData = Omit<Wallet, 'id' | 'lasttransaction'> & {
  id?: number;
};
// سرویس API (شبیه‌سازی شده)
const walletService = {
  getWallets: async (): Promise<Wallet[]> => {
    // در اپلیکیشن واقعی، اینجا فراخوانی API انجام می‌شود
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { id: 1, name: 'کیف پول اصلی', address: '0x12345511541', category: 'favorite', ownerid: "صرافی", blockchain: 'اتریوم', lasttransaction: '1403/03/12', amount: 100 },
          { id: 2, name: 'کیف پول پشتیبان', address: '0x56785561161', category: 'saved', ownerid: "شخصی", blockchain: 'بایننس چین', lasttransaction: '1403/03/10', amount: 50 },
        ]);
      }, 500);
    });
  },
  
  createWallet: async (wallet: WalletFormData): Promise<Wallet> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...wallet,
          id: Math.floor(Math.random() * 1000),
          lasttransaction: new Date().toLocaleDateString('fa-IR'),
        } as Wallet);
      }, 500);
    });
  },
  
  updateWallet: async (id: number, wallet: WalletFormData): Promise<Wallet> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...wallet,
          id,
          lasttransaction: new Date().toLocaleDateString('fa-IR'),
        } as Wallet);
      }, 500);
    });
  },
  
  deleteWallet: async (_id: number): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 500);
    });
  }
};

export default function WalletManager() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | Wallet['category']>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const { language } = useLanguage();
  const t = translations[language];

  // دریافت کیف پول‌ها از API
  useEffect(() => {
    const fetchWallets = async () => {
      try {
        setLoading(true);
        const data = await walletService.getWallets();
        setWallets(data);
        setError(null);
      } catch (err) {
        setError('خطا در دریافت کیف پول‌ها');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWallets();
  }, []);

  const handleAddWallet = () => {
    setEditingWallet(null);
    setIsModalOpen(true);
  };

  // const handleEdit = (wallet: Wallet) => {
  //   setEditingWallet(wallet);
  //   setIsModalOpen(true);
  // };

  // const handleDelete = async (id: number) => {
  //   try {
  //     setLoading(true);
  //     await walletService.deleteWallet(id);
  //     setWallets(wallets.filter(w => w.id !== id));
  //   } catch (err) {
  //     setError('خطا در حذف کیف پول');
  //     console.error(err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSaveWallet = async (walletData: WalletFormData) => {
    try {
      setLoading(true);
      
      if (editingWallet) {
        const updatedWallet = await walletService.updateWallet(editingWallet.id, walletData);
        setWallets(wallets.map(w => w.id === editingWallet.id ? updatedWallet : w));
      } else {
        const newWallet = await walletService.createWallet(walletData);
        setWallets([...wallets, newWallet]);
      }
      
      setIsModalOpen(false);
      setError(null);
    } catch (err) {
      setError(editingWallet ? 'خطا در به‌روزرسانی کیف پول' : 'خطا در ایجاد کیف پول');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredWallets = wallets.filter(wallet =>
    (category === 'all' || wallet.category === category) &&
    (wallet.name.toLowerCase().includes(search.toLowerCase()) || wallet.address.includes(search))
  );

  return (
    <div className="p-4 sm:px-4 lg:px-6 bg-gray-100 dark:bg-boxdark w-full ">
      <div className="flex justify-between items-center mb-4 rtl">
        <h1 className="text-2xl md:text-3xl font-bold text-right ">{t.wallet_title}</h1>
        <button
          onClick={handleAddWallet}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
        >
 
          {t.wallet_add}
        </button>
      </div>

      {/* وضعیت‌های بارگذاری و خطا */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2">در حال بارگیری...</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold block text-right">خطا! </strong>
          <span className="block text-right">{error}</span>
        </div>
      )}

      {/* کنترل‌ها */}
      <div className="flex flex-col md:flex-row gap-3 mb-4 w-full">
        <input
          type="text"
          placeholder={t.wallet_placeholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border bg-gray-50 rounded-md dark:bg-boxdark flex-grow"
          dir="rtl"
        />
        <select
          className="px-4 py-2 border rounded-md dark:bg-boxdark w-full md:w-48"
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
          dir="rtl"
        >
          <option value="all">{t.wallet_option}</option>
          <option value="favorite"> {t.wallet_option2}</option>
          <option value="recent">{t.wallet_option3}</option>
          <option value="saved"> {t.wallet_option4}</option>
        </select>
      </div>

      {/* جدول */}
      <div className="overflow-x-auto rtl shadow border rounded-lg">
        <table className="w-full text-sm text-right align-baseline bg-white dark:bg-boxdark dark:text-gray-100">
          <thead className="bg-gray-100 dark:bg-boxdark text-gray-700 dark:text-gray-300 border border-solid text-xs uppercase">
            <tr>
              <th className="px-4 py-3">{t.wallet_th1}</th>
              <th className="px-4 py-3">{t.wallet_th2}</th>
              <th className="px-4 py-3">{t.wallet_th3}</th>
              <th className="px-4 py-3">{t.wallet_th4}</th>
              <th className="px-4 py-3">{t.wallet_th5}</th>
              <th className="px-4 py-3">{t.wallet_th6} </th>
              {/* <th className="px-4 py-3">عملیات</th> */}
            </tr>
          </thead>
          <tbody>
            {filteredWallets.map((wallet) => (
              <tr key={wallet.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-950">
                <td className="px-4 py-3">{wallet.name}</td>
                <td className="px-4 py-3 font-mono text-left">{wallet.address}</td>
                <td className="px-4 py-3">{wallet.ownerid}</td>
                <td className="px-4 py-3">{wallet.blockchain}</td>
                <td className="px-4 py-3">
                  {wallet.category === 'favorite' && 'مورد علاقه'}
                  {wallet.category === 'recent' && 'اخیرا استفاده شده'}
                  {wallet.category === 'saved' && 'ذخیره شده'}
                </td>
                <td className="px-4 py-3">{wallet.lasttransaction} -- {wallet.amount.toLocaleString()}</td>
                {/* <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                     <button 
                      onClick={() => handleEdit(wallet)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded text-xs"
                    >
                      {t.wallet_edit}
                    </button>
                    <button 
                      onClick={() => handleDelete(wallet.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
                    >
                      حذف
                    </button> 
                  </div>
                </td> */}
              </tr>
            ))}
            {!loading && filteredWallets.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-400">
                   {t.wallet_404}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* مودال مدیریت کیف پول */}
      <WalletModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveWallet}
        wallet={editingWallet}
        t={t}
        loading={loading}
      />
    </div>
  );
}