// src/components/pages/WalletModal.tsx
import { useState, useEffect } from 'react';
import { WalletFormData } from './WalletManager';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (wallet: WalletFormData) => void;
  wallet: WalletFormData | null;
  t: any;
  loading: boolean;
}

const WalletModal = ({ isOpen, onClose, onSave, wallet, t, loading }: WalletModalProps) => {
  const [formData, setFormData] = useState<WalletFormData>({
    name: '',
    address: '',
    category: 'saved',
    ownerid: 'شخصی',
    blockchain: '',
    amount: 0
  });

  // مقداردهی اولیه فرم
  useEffect(() => {
    if (wallet) {
      setFormData(wallet);
    } else {
      setFormData({
        name: '',
        address: '',
        category: 'saved',
        ownerid: 'شخصی',
        blockchain: '',
        amount: 0
      });
    }
  }, [wallet]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? Number(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-boxdark rounded-lg shadow-lg w-full max-w-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {wallet ? t.wallet_edit : t.wallet_add}
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <span className="text-2xl">×</span>
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  {t.wallet_text}
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder={t.wallet_text}
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  required
                  dir="rtl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  {t.wallet_text2}
                </label>
                <input
                  type="text"
                  name="address"
                  placeholder={t.wallet_text2}
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  required
                  dir="ltr"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  {t.wallet_text3}
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  dir="rtl"
                >
                  <option value="favorite">{t.wallet_option2}</option>
                  <option value="recent">{t.wallet_option3}</option>
                  <option value="saved">{t.wallet_option4}</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  مالکیت
                </label>
                <select
                  name="ownerid"
                  value={formData.ownerid}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  dir="rtl"
                >
                  <option value="شخصی">شخصی</option>
                  <option value="صرافی">صرافی</option>
                  <option value="گروهی">گروهی</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  {t.wallet_text4}
                </label>
                <select
                  name="blockchain"
                  value={formData.blockchain}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  required
                  dir="rtl"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="اتریوم">اتریوم</option>
                  <option value="بیت‌کوین">بیت‌کوین</option>
                  <option value="بایننس چین">بایننس چین</option>
                  <option value="پولکادات">پولکادات</option>
                  <option value="سولانا">سولانا</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-right">
                  موجودی (اختیاری)
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-800"
                  dir="ltr"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500"
                disabled={loading}
              >
                {t.wallet_cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="ml-2">در حال پردازش...</span>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  </>
                ) : (
                  wallet ? t.wallet_update : t.wallet_addbtn
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default WalletModal;