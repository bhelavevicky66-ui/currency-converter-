
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeftRight, Info, AlertCircle, TrendingUp, RefreshCcw, Moon, Sun } from 'lucide-react';
import { CURRENCY_LIST, POPULAR_CURRENCIES } from './constants.tsx';
import { fetchRates, generateMockHistory } from './services/currencyService';
import { getCurrencyInsight } from './services/geminiService';
import { ExchangeRates, HistoryPoint } from './types';
import { ChartSection } from './components/ChartSection';
import { Skeleton } from './components/Skeleton';

const App: React.FC = () => {
  const [amount, setAmount] = useState<number>(1);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [insightLoading, setInsightLoading] = useState<boolean>(false);
  const [historyData, setHistoryData] = useState<HistoryPoint[]>([]);

  // Derived Values
  const conversionResult = useMemo(() => {
    if (!rates) return 0;
    const fromRate = rates[fromCurrency];
    const toRate = rates[toCurrency];
    return (amount / fromRate) * toRate;
  }, [amount, fromCurrency, toCurrency, rates]);

  const currentRate = useMemo(() => {
    if (!rates) return 0;
    return rates[toCurrency] / rates[fromCurrency];
  }, [fromCurrency, toCurrency, rates]);

  // Fetch Logic
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRates('USD'); // Always fetch with USD as base for global rates table
      setRates(data.rates);
      setLastUpdate(new Date(data.lastUpdate).toLocaleString());
    } catch (err) {
      setError("Failed to fetch live exchange rates. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInsight = useCallback(async () => {
    setInsightLoading(true);
    const insight = await getCurrencyInsight(fromCurrency, toCurrency);
    setAiInsight(insight);
    setInsightLoading(false);
  }, [fromCurrency, toCurrency]);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (rates) {
      setHistoryData(generateMockHistory(currentRate));
      fetchInsight();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromCurrency, toCurrency, !!rates]);

  // Handlers
  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const getFlagUrl = (code: string) => {
    const currency = CURRENCY_LIST.find(c => c.code === code);
    return `https://flagcdn.com/w40/${currency?.flag || 'us'}.png`;
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 flex items-center justify-center p-4 sm:p-6 lg:p-8 ${isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'}`}>
      
      {/* Background Decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full blur-[120px] opacity-30 ${isDarkMode ? 'bg-purple-900' : 'bg-purple-200'}`}></div>
        <div className={`absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full blur-[120px] opacity-30 ${isDarkMode ? 'bg-blue-900' : 'bg-blue-200'}`}></div>
      </div>

      <div className="relative w-full max-w-4xl animate-in fade-in zoom-in duration-700">
        
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>ZenCurrency</h1>
              <p className="text-xs text-slate-500 font-medium">PREMIUM MARKET EXCHANGE</p>
            </div>
          </div>
          <button 
            onClick={toggleDarkMode}
            className={`p-3 rounded-full transition-all hover:scale-110 active:scale-95 glass ${isDarkMode ? 'text-yellow-400 border-yellow-500/20' : 'text-slate-600 border-slate-200 shadow-sm'}`}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>

        {/* Main Card */}
        <div className={`glass rounded-3xl overflow-hidden shadow-2xl transition-all border ${isDarkMode ? 'border-white/5 shadow-black/50' : 'border-white/20 shadow-slate-200/50'}`}>
          
          {error && (
            <div className="bg-red-500/10 border-b border-red-500/20 p-4 flex items-center gap-3">
              <AlertCircle className="text-red-500 w-5 h-5 shrink-0" />
              <p className="text-red-500 text-sm font-medium">{error}</p>
              <button onClick={loadData} className="ml-auto text-xs underline font-semibold text-red-600">Retry</button>
            </div>
          )}

          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Conversion Controls */}
              <div className="space-y-8">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">Amount to Convert</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                      className={`w-full text-4xl font-bold bg-transparent border-b-2 outline-none py-4 transition-all focus:border-blue-500 ${isDarkMode ? 'text-white border-white/10' : 'text-slate-900 border-slate-200'}`}
                      placeholder="0.00"
                    />
                    <div className="absolute right-0 bottom-6">
                      <span className="text-xl font-medium text-slate-400">{fromCurrency}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="w-full">
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">From</label>
                    <div className={`relative flex items-center gap-3 p-4 rounded-2xl glass transition-all hover:border-blue-500/50 cursor-pointer ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      <img src={getFlagUrl(fromCurrency)} alt={fromCurrency} className="w-8 h-6 rounded-sm object-cover shadow-sm" />
                      <select 
                        value={fromCurrency}
                        onChange={(e) => setFromCurrency(e.target.value)}
                        className="flex-1 bg-transparent text-lg font-bold outline-none cursor-pointer appearance-none dark:text-white"
                      >
                        {CURRENCY_LIST.map(c => (
                          <option key={c.code} value={c.code} className="bg-slate-800 text-white">{c.code} - {c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={handleSwap}
                    className="p-4 rounded-full bg-blue-600 text-white shadow-xl shadow-blue-500/30 hover:rotate-180 transition-all duration-500 hover:scale-110 active:scale-95 z-10"
                  >
                    <ArrowLeftRight className="w-6 h-6" />
                  </button>

                  <div className="w-full">
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">To</label>
                    <div className={`relative flex items-center gap-3 p-4 rounded-2xl glass transition-all hover:border-blue-500/50 cursor-pointer ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      <img src={getFlagUrl(toCurrency)} alt={toCurrency} className="w-8 h-6 rounded-sm object-cover shadow-sm" />
                      <select 
                        value={toCurrency}
                        onChange={(e) => setToCurrency(e.target.value)}
                        className="flex-1 bg-transparent text-lg font-bold outline-none cursor-pointer appearance-none dark:text-white"
                      >
                        {CURRENCY_LIST.map(c => (
                          <option key={c.code} value={c.code} className="bg-slate-800 text-white">{c.code} - {c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Popular Shortcuts */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">Quick Pairs</label>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_CURRENCIES.slice(0, 6).map(code => (
                      <button 
                        key={code}
                        onClick={() => setToCurrency(code)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 ${toCurrency === code ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'glass dark:text-white dark:hover:bg-white/10 hover:bg-slate-200'}`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Conversion Result & Insights */}
              <div className="flex flex-col justify-between">
                <div className={`p-8 rounded-3xl ${isDarkMode ? 'bg-blue-600/10' : 'bg-blue-50'} border border-blue-500/20 relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4">
                    <RefreshCcw className={`w-4 h-4 text-blue-500/50 ${loading ? 'animate-spin' : ''}`} />
                  </div>
                  
                  <div className="space-y-1 mb-6">
                    <p className="text-sm font-semibold text-blue-500 uppercase tracking-widest">Total Value</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className={`text-5xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {loading ? <Skeleton className="h-12 w-48 mb-2" /> : conversionResult.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </h2>
                      <span className="text-xl font-bold text-blue-500">{toCurrency}</span>
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 py-3 px-4 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-white'} shadow-sm`}>
                    <Info className="w-4 h-4 text-blue-500" />
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      1 {fromCurrency} = <span className="font-bold text-blue-600">{currentRate.toFixed(4)} {toCurrency}</span>
                    </p>
                  </div>

                  <div className="mt-8">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div>
                      <h4 className={`text-sm font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>AI Market Analysis</h4>
                    </div>
                    {insightLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ) : (
                      <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {aiInsight}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <ChartSection data={historyData} fromCode={fromCurrency} toCode={toCurrency} />
                </div>
              </div>
            </div>
          </div>

          {/* Footer of the Card */}
          <div className={`px-12 py-6 flex flex-col md:flex-row justify-between items-center gap-4 ${isDarkMode ? 'bg-white/5 border-t border-white/5' : 'bg-slate-50 border-t border-slate-100'}`}>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
              <span className={`text-xs font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                LIVE MARKET DATA • LAST UPDATED: {loading ? 'FETCHING...' : lastUpdate}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-400">ZEN FINANCIAL LTD • ALL RIGHTS RESERVED</p>
          </div>
        </div>

        {/* Floating Help */}
        <div className="mt-8 flex justify-center gap-8">
          <button className="text-xs font-bold text-slate-400 hover:text-blue-500 transition-colors uppercase tracking-widest">Market News</button>
          <button className="text-xs font-bold text-slate-400 hover:text-blue-500 transition-colors uppercase tracking-widest">Alerts</button>
          <button className="text-xs font-bold text-slate-400 hover:text-blue-500 transition-colors uppercase tracking-widest">Settings</button>
        </div>

      </div>
    </div>
  );
};

export default App;
