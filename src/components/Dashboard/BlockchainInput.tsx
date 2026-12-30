import React, { useState } from "react";
import { useLanguage } from "../Translation/LanguageContext";
import translations from "../Translation/translations";




interface BlockchainInputProps {
      onSubmit: () => void;
  }
  
  const BlockchainInput: React.FC<BlockchainInputProps> = ({ onSubmit }) => {
      const [wallet, setWallet] = useState("");
      const [blockchain, setBlockchain] = useState("binance");
    const { language } = useLanguage();
      const handleSubmit = () => {
          if (wallet.trim()) {
              onSubmit();
          } else {
              alert("Please enter a wallet address");
          }
      };
    
  
    const blockchainLogos: Record<string, string> = {
        binance: "https://cryptologos.cc/logos/binance-coin-bnb-logo.png",
        ethereum: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
        tron: "https://cryptologos.cc/logos/tron-trx-logo.png",
    };

    return (
      // items-center justify-center min-h-screen bg-gray-100
      <div className=" rounded-xl flex bg-white flex-col text-dark dark:text-white dark:bg-gray-800 border border-stroke dark:border-strokedark">
        <div className=" dark:text-white  dark:bg-dark p-4 rounded-xl shadow-lg  h-full  w-full dark:bg-gray-800 dark:border-gray-600">

          <h2 className="text-2xl font-semibold text-center mb-4 ">{translations[language].mainpage_box1_title}</h2>
          <div className="form-box">
        <form className="form">
            
            <div className="mt-2 grid grid-cols-1 gap-x-0 gap-y-2">
                <input
                    type="text"   
                    className="w-full p-1  input border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-800 dark:border-gray-600 "
                    placeholder={translations[language].mainpage_box1_placeholder1}
                    value={wallet}
                    onChange={(e) => setWallet(e.target.value)}
                    />
                <input
                    type="text"
                    className="w-full p-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-800 dark:border-gray-600 "
                    placeholder={translations[language].mainpage_box1_placeholder2}
                    value={wallet}
                    onChange={(e) => setWallet(e.target.value)}
                    />
                 <input
                    type="text"
                    className="w-full p-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-800 dark:border-gray-600 "
                    placeholder={translations[language].mainpage_box1_placeholder3}
                    value={wallet}
                    onChange={(e) => setWallet(e.target.value)}
                    />
            </div>
   
        </form>

</div>
         
          {/* <select
              className="w-full p-1 mt-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600"
              value={blockchain}
              onChange={(e) => setBlockchain(e.target.value)}
          >
            <option placeholder="d"></option>
              <option value="binance">Binance</option>
              <option value="ethereum">Ethereum</option>
              <option value="tron">Tron</option>
          </select> */}
            {/* <div className="flex justify-center mt-4">
              <img src={blockchainLogos[blockchain]} alt="Blockchain Logo" className="w-14 h-14" />
          </div> */}
          
          <button
              className="mt-3 w-full  bg-blue-600 text-white p-1 rounded-lg hover:bg-blue-700 transition dark:bg-blue-700 dark:hover:bg-blue-800"
              onClick={handleSubmit}
          >
             {translations[language].mainpage_box1_button}
          </button>
      </div>
  </div>
  
    );
};

export default BlockchainInput;
