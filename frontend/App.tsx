
import React, { useState, useEffect } from 'react';
import { CurrencyConverter } from './components/CurrencyConverter';
import { CurrencyChart } from './components/CurrencyChart';
import { getLatestRates, getDailyRates } from './services/currencyService';
import { CurrencySelector } from './components/CurrencySelector';
import { Modal } from './components/Modal';
import type { ChartDataPoint } from './types';

const getInitialCurrency = (): string => {
    try {
        const savedCurrency = localStorage.getItem('targetCurrency');
        if (savedCurrency && ['BRL', 'ARS'].includes(savedCurrency)) {
            return savedCurrency;
        }
    } catch (e) {
        console.warn("Could not access localStorage. Using default currency.", e);
    }
    return 'BRL';
};

const CONVERTER_CACHE_KEY = 'converter-cache';

const getInitialConverterData = () => {
    try {
        const cached = localStorage.getItem(CONVERTER_CACHE_KEY);
        if (cached) {
            const { amounts, latestRates, dateString } = JSON.parse(cached);
            if (amounts && latestRates && dateString) {
                return { amounts, latestRates, dateString };
            }
        }
    } catch (e) {
        console.warn("Could not read converter state from cache", e);
    }
    return {
        amounts: { USD: '', BRL: '', RUB: '', EUR: '', GBP: '', ARS: '' },
        latestRates: null,
        dateString: '',
    };
};


const App: React.FC = () => {
  const [initialConverterData] = useState(getInitialConverterData);
  const [targetCurrency, setTargetCurrency] = useState<string>(getInitialCurrency);
  const [latestRates, setLatestRates] = useState<{ [key: string]: number } | null>(initialConverterData.latestRates);
  const [currentDateString, setCurrentDateString] = useState<string>(initialConverterData.dateString);
  const [amounts, setAmounts] = useState<{ [key: string]: string }>(initialConverterData.amounts);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalCurrency, setModalCurrency] = useState<string | null>(null);

  // State for converter/footer loading
  const [isFetchingRates, setIsFetchingRates] = useState<boolean>(true);

  // Chart specific state
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loadingChart, setLoadingChart] = useState<boolean>(true);
  const [chartError, setChartError] = useState<string | null>(null);


  useEffect(() => {
    try {
      localStorage.setItem('targetCurrency', targetCurrency);
    } catch (e) {
      console.warn("Could not save currency to localStorage.", e);
    }
  }, [targetCurrency]);

  // Effect for fetching latest rates for converter and footer (runs once on mount)
  useEffect(() => {
    const fetchLatestRates = async () => {
        setIsFetchingRates(true);
        try {
            const latest = await getLatestRates();
            const newRates = latest.rates;
            setLatestRates(newRates);

            const newAmounts = {
                USD: '1',
                BRL: newRates.BRL.toFixed(2),
                RUB: newRates.RUB.toFixed(2),
                EUR: newRates.EUR.toFixed(2),
                GBP: newRates.GBP.toFixed(2),
                ARS: newRates.ARS.toFixed(2),
            };
            setAmounts(newAmounts);

            const today = new Date();
            const newDateString = today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
            setCurrentDateString(newDateString);

            try {
                const cacheData = {
                    amounts: newAmounts,
                    latestRates: newRates,
                    dateString: newDateString
                };
                localStorage.setItem(CONVERTER_CACHE_KEY, JSON.stringify(cacheData));
            } catch (e) {
                console.warn("Could not save converter data to localStorage.", e);
            }

        } catch (err) {
            console.error('Не удалось загрузить курсы валют для конвертера.', err);
        } finally {
            setIsFetchingRates(false);
        }
    };
    fetchLatestRates();
  }, []);

  // Effect for fetching chart data
  useEffect(() => {
    let isMounted = true;
    const fetchChartData = async () => {
      // Delay showing the loader to prevent flashing for cached data
      const loaderTimer = setTimeout(() => {
        if (isMounted) {
          setLoadingChart(true);
        }
      }, 300);

      setChartError(null);
      try {
        const data = await getDailyRates(targetCurrency);
        if (isMounted) {
          setChartData(data);
        }
      } catch (err) {
        console.error('Не удалось загрузить данные для графика.', err);
        if (isMounted) {
          setChartError('Не удалось загрузить данные для графика.');
        }
      } finally {
        clearTimeout(loaderTimer);
        if (isMounted) {
          setLoadingChart(false);
        }
      }
    };

    fetchChartData();

    return () => {
      isMounted = false;
    };
  }, [targetCurrency]);


  const handleAmountChange = (changedCurrency: string, value: string) => {
    if (!latestRates) return;

    if (value && !/^\d*\.?\d*$/.test(value)) {
        return;
    }

    const numericValue = parseFloat(value);
    
    if (value === '' || isNaN(numericValue)) {
        setAmounts(prev => ({...prev, [changedCurrency]: value}));
        return;
    }
    
    const ratesWithUsd: { [key: string]: number } = { ...latestRates, USD: 1 };
    let valueInUsd: number;

    if (changedCurrency === 'USD') {
        valueInUsd = numericValue;
    } else {
        valueInUsd = numericValue / ratesWithUsd[changedCurrency];
    }
    
    const newAmounts = {
        USD: (valueInUsd * ratesWithUsd.USD).toFixed(2),
        BRL: (valueInUsd * ratesWithUsd.BRL).toFixed(2),
        RUB: (valueInUsd * ratesWithUsd.RUB).toFixed(2),
        EUR: (valueInUsd * ratesWithUsd.EUR).toFixed(2),
        GBP: (valueInUsd * ratesWithUsd.GBP).toFixed(2),
        ARS: (valueInUsd * ratesWithUsd.ARS).toFixed(2),
    };
    
    newAmounts[changedCurrency] = value;
    setAmounts(newAmounts);
  };

  const handleFocus = (currency: string) => {
    setAmounts(prev => ({...prev, [currency]: ''}));
  };

  const handleInfoClick = (currency: string) => {
    setModalCurrency(currency);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalCurrency(null);
  };

  const getModalInfo = (currency: string | null): { title: string; content: React.ReactNode } => {
    if (!currency) return { title: '', content: null };
    const linkClasses = "text-[#7c3aed] hover:underline transition-colors";

    const info: { [key: string]: { title: string; content: React.ReactNode } } = {
        USD: { title: 'Информация о USD', content: <p>Информация будет добавлена позже.</p> },
        BRL: { 
            title: 'Информация о BRL', 
            content: (
                <p>
                    Курс берётся с{' '}
                    <a href="https://www.frankfurter.app" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                        frankfurter.app
                    </a>
                </p>
            )
        },
        RUB: { 
            title: 'Информация о RUB (USDT)', 
            content: (
                <p>
                    Курс с{' '}
                    <a href="https://www.bestchange.com/tether-trc20-to-tinkoff.html" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                        bestchange.com
                    </a>
                </p>
            )
        },
        EUR: { 
            title: 'Информация о EUR', 
            content: (
                <p>
                    Курс берётся с{' '}
                    <a href="https://www.frankfurter.app" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                        frankfurter.app
                    </a>
                </p>
            )
        },
        GBP: { 
            title: 'Информация о GBP', 
            content: (
                <p>
                    Курс берётся с{' '}
                    <a href="https://www.frankfurter.app" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                        frankfurter.app
                    </a>
                </p>
            )
        },
        ARS: {
            title: 'Информация о ARS',
            content: (
                 <>
                    <p className="mb-2">
                        Курс для <strong>конвертера</strong> берётся с{' '}
                        <a href="https://criptoya.com" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                            criptoya.com
                        </a> (курс USDT).
                    </p>
                    <p>
                        Данные для <strong>графика</strong> берутся с{' '}
                        <a href="https://bluelytics.com.ar" target="_blank" rel="noopener noreferrer" className={linkClasses}>
                            bluelytics.com.ar
                        </a> (курс Dolar Blue).
                    </p>
                </>
            )
        },
    };
    return info[currency] || { title: 'Информация', content: <p>Информация будет добавлена позже.</p> };
  };


  return (
    <div className="bg-[#fcfaff] min-h-screen text-gray-800 flex flex-col items-center justify-start py-8 px-4 font-sans">
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
        <header className="w-full flex justify-between items-center mb-6 px-2">
          <h1 className="text-xl md:text-2xl font-medium text-gray-700">Курс валют v3</h1>
          <div className="flex items-center space-x-4">
            <CurrencySelector
              selected={targetCurrency}
              onSelect={setTargetCurrency}
              currencies={['BRL', 'ARS']}
            />
          </div>
        </header>

        <main className="w-full h-[40vh] md:h-[350px] bg-white rounded-lg shadow-sm p-4 flex items-center justify-center mb-6">
          {loadingChart ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500 animate-pulse">Загрузка графика...</p>
            </div>
          ) : chartError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-red-500 text-center">{chartError}</p>
            </div>
          ) : chartData.length > 0 ? (
            <CurrencyChart data={chartData} />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">Нет данных для отображения.</p>
            </div>
          )}
        </main>

        <div className="w-full px-2">
            <CurrencyConverter 
                amounts={amounts}
                onAmountChange={handleAmountChange}
                onFocus={handleFocus}
                onInfoClick={handleInfoClick}
                isStale={isFetchingRates}
            />
        </div>
        
        <footer className="w-full text-center mt-4 text-lg md:text-xl text-gray-600 h-7 flex items-center justify-center">
          {isFetchingRates && !currentDateString ? (
            <div className="h-full bg-gray-200 rounded-md w-48 mx-auto animate-pulse"></div>
          ) : (
            latestRates && latestRates[targetCurrency] && currentDateString && (
              <p className={`transition-opacity duration-300 ${isFetchingRates ? 'opacity-50' : 'opacity-100'}`}>
                {currentDateString} 1 USD = {latestRates[targetCurrency].toFixed(2)} {targetCurrency}
              </p>
            )
          )}
        </footer>
        
      </div>
       {modalCurrency && (
            <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                  {getModalInfo(modalCurrency).title}
                </h2>
                <div>{getModalInfo(modalCurrency).content}</div>
            </Modal>
        )}
    </div>
  );
};

export default App;
