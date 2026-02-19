
import React from 'react';

interface CurrencyConverterProps {
  amounts: { [currency: string]: string };
  onAmountChange: (currency: string, value: string) => void;
  onFocus: (currency: string) => void;
  onInfoClick: (currency: string) => void;
  isStale: boolean;
}

const currencies = ['USD', 'BRL', 'RUB', 'EUR', 'GBP', 'ARS'];

const currencyLabels: { [key: string]: string } = {
    USD: 'USD',
    BRL: 'BRL',
    RUB: 'RUB (USDT)',
    EUR: 'EUR',
    GBP: 'GBP',
    ARS: 'ARS',
};


export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ amounts, onAmountChange, onFocus, onInfoClick, isStale }) => {

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {currencies.map((currency) => (
        <div key={currency} className="flex flex-col">
          <div className="flex items-center mb-1.5">
              <label htmlFor={currency} className="text-sm font-medium text-gray-500">
              {currencyLabels[currency]}
              </label>
              <button
                  onClick={() => onInfoClick(currency)}
                  className="ml-1.5 w-4 h-4 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer hover:bg-gray-300 transition-colors"
                  aria-label={`More info about ${currencyLabels[currency]}`}
              >
                  i
              </button>
          </div>
          <input
            id={currency}
            type="text"
            inputMode="decimal"
            value={amounts[currency] || ''}
            onFocus={() => onFocus(currency)}
            onChange={(e) => onAmountChange(currency, e.target.value)}
            readOnly={isStale}
            className={`px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent transition ${
              isStale ? 'text-gray-400 cursor-wait' : 'text-gray-800'
            }`}
            aria-label={`Amount in ${currencyLabels[currency]}`}
            placeholder="0.00"
          />
        </div>
      ))}
    </div>
  );
};
