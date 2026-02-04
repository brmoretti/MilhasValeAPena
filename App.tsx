
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  AlertCircle,
  Plane,
  Coins,
  ArrowRightLeft,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Share2,
  RotateCcw,
  Copy
} from 'lucide-react';
import { MilestoneOption, CalculationResult } from './types';
import { formatCurrency } from './utils/formatters';

interface EditableOption extends Omit<MilestoneOption, 'cashValue' | 'milesValue'> {
  cashValue: string;
  milesValue: string;
}

const App: React.FC = () => {
  // Carregar estado inicial do localStorage ou usar valores vazios
  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('milhas_app_step');
    return saved ? parseInt(saved) : 0;
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('milhas_app_settings');
    return saved ? JSON.parse(saved) : {
      fullTicketPrice: "",
      discountPercentage: "",
      redemptionFee: "",
    };
  });

  const [options, setOptions] = useState<EditableOption[]>(() => {
    const saved = localStorage.getItem('milhas_app_options');
    return saved ? JSON.parse(saved) : [
      { id: '1', cashValue: '', milesValue: '', label: 'Opção A' }
    ];
  });

  // Salvar estados sempre que mudarem
  useEffect(() => {
    localStorage.setItem('milhas_app_step', step.toString());
  }, [step]);

  useEffect(() => {
    localStorage.setItem('milhas_app_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('milhas_app_options', JSON.stringify(options));
  }, [options]);

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const addOption = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setOptions(prev => [...prev, { 
      id: newId, 
      cashValue: '', 
      milesValue: '', 
      label: `Opção ${String.fromCharCode(65 + prev.length)}` 
    }]);
  };

  const removeOption = (id: string) => {
    setOptions(prev => prev.filter(opt => opt.id !== id));
  };

  const updateOption = (id: string, key: keyof EditableOption, value: string) => {
    setOptions(prev => prev.map(opt => opt.id === id ? { ...opt, [key]: value } : opt));
  };

  const resetAll = () => {
    if (window.confirm("Deseja limpar todos os dados e começar um novo cálculo?")) {
      setSettings({ fullTicketPrice: "", discountPercentage: "", redemptionFee: "" });
      setOptions([{ id: '1', cashValue: '', milesValue: '', label: 'Opção A' }]);
      setStep(0);
    }
  };

  const shareResult = async () => {
    if (!bestResult) return;
    const bestOpt = options.find(o => o.id === bestResult.optionId);
    const text = `Calculadora de Milhas:
Passagem Integral: ${formatCurrency(parseFloat(settings.fullTicketPrice) || 0)}
Melhor Opção: ${bestOpt?.label}
CPM (Valor 1k milhas): ${formatCurrency(bestResult.cpm)}
Economia (Pago em pontos): ${formatCurrency(bestResult.savingsVsFullCash)}

Calcule o valor das suas milhas em tempo real!`;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Meu cálculo de milhas', text });
      } else {
        await navigator.clipboard.writeText(text);
        alert("Resultado copiado para a área de transferência!");
      }
    } catch (err) {
      console.error("Erro ao compartilhar", err);
    }
  };

  const { results, fullCashEffective } = useMemo(() => {
    const fullPrice = parseFloat(settings.fullTicketPrice) || 0;
    const discount = parseFloat(settings.discountPercentage) || 0;
    const fee = parseFloat(settings.redemptionFee) || 0;
    
    const fullCashEffective = fullPrice * (1 - discount / 100);

    const calcResults = options.map((opt): CalculationResult => {
      const optCash = parseFloat(opt.cashValue) || 0;
      const optMiles = parseFloat(opt.milesValue) || 0;
      const optCashDiscounted = optCash * (1 - discount / 100);
      const totalCashInMilesOption = optCashDiscounted + fee;
      const savings = fullCashEffective - totalCashInMilesOption;
      const cpm = optMiles > 0 ? (savings / optMiles) * 1000 : 0;

      return {
        optionId: opt.id,
        totalCashEffective: totalCashInMilesOption,
        savingsVsFullCash: savings,
        cpm: cpm
      };
    });

    return { results: calcResults, fullCashEffective };
  }, [settings, options]);

  const bestResult = useMemo(() => {
    if (results.length === 0) return null;
    const validResults = results.filter(r => r.cpm > 0);
    if (validResults.length === 0) return null;
    return [...validResults].sort((a, b) => b.cpm - a.cpm)[0];
  }, [results]);

  if (step < 3) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-white flex flex-col items-center px-6 pt-16 pb-8">
        <div className="w-full max-w-xs mb-12">
          <div className="flex justify-between mb-4">
            {[0, 1, 2].map((i) => (
              <div 
                key={i} 
                className={`w-1/3 h-1.5 rounded-full mx-1 transition-all duration-300 ${i <= step ? 'bg-indigo-600' : 'bg-slate-100'}`} 
              />
            ))}
          </div>
        </div>

        <div className="flex-1 w-full flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {step === 0 && (
            <>
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                <Plane className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-slate-900">Preço da Passagem</h1>
                <p className="text-slate-500 text-sm">Qual o valor total da passagem se paga 100% em dinheiro hoje?</p>
              </div>
              <div className="w-full relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-xl">R$</span>
                <input 
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  value={settings.fullTicketPrice}
                  onChange={(e) => updateSetting('fullTicketPrice', e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-2xl font-bold text-slate-900 focus:border-indigo-500 focus:bg-white outline-none transition-all text-center"
                  placeholder="0,00"
                />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-slate-900">Tem algum desconto?</h1>
                <p className="text-slate-500 text-sm">Ex: 10% no cartão ou programa de fidelidade.</p>
              </div>
              <div className="w-full relative">
                <input 
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  value={settings.discountPercentage}
                  onChange={(e) => updateSetting('discountPercentage', e.target.value)}
                  className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-3xl font-bold text-slate-900 focus:border-indigo-500 focus:bg-white outline-none transition-all text-center"
                  placeholder="0"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-xl">%</span>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                <Coins className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-slate-900">Taxa de Resgate</h1>
                <p className="text-slate-500 text-sm">Valor fixo cobrado para emitir com pontos.</p>
              </div>
              <div className="w-full relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-xl">R$</span>
                <input 
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  value={settings.redemptionFee}
                  onChange={(e) => updateSetting('redemptionFee', e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-2xl font-bold text-slate-900 focus:border-indigo-500 focus:bg-white outline-none transition-all text-center"
                  placeholder="0,00"
                />
              </div>
            </>
          )}
        </div>

        <div className="w-full flex gap-3 mt-12">
          {step > 0 && (
            <button 
              onClick={() => setStep(step - 1)}
              className="flex-1 py-4 px-6 rounded-2xl bg-slate-100 text-slate-600 font-bold flex items-center justify-center gap-2"
            >
              <ChevronLeft className="w-5 h-5" /> Voltar
            </button>
          )}
          <button 
            onClick={() => setStep(step + 1)}
            disabled={step === 0 && !settings.fullTicketPrice}
            className="flex-[2] py-4 px-6 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 disabled:opacity-50"
          >
            {step === 2 ? 'Ver Resultados' : 'Próximo'} <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 pb-44 shadow-xl">
      <header className="bg-indigo-600 text-white p-6 rounded-b-[2.5rem] shadow-lg sticky top-0 z-20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Plane className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Vale a Pena?</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={resetAll}
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
              title="Nova Viagem"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setStep(0)}
              className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-3 py-1.5 rounded-full hover:bg-white/30"
            >
              Base
            </button>
          </div>
        </div>
        <div className="mt-4 p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold uppercase text-indigo-100 opacity-80">Ref. em Dinheiro</p>
            <p className="text-xl font-black">{formatCurrency(fullCashEffective)}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-bold uppercase text-indigo-100 opacity-80">Desconto</p>
             <p className="text-sm font-bold">{settings.discountPercentage || '0'}% OFF</p>
          </div>
        </div>
      </header>

      <main className="px-4 mt-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-indigo-500" />
            Opções Milhas
          </h2>
          {bestResult && (
            <button 
              onClick={shareResult}
              className="text-indigo-600 font-bold text-xs flex items-center gap-1.5 p-2"
            >
              <Share2 className="w-4 h-4" /> Compartilhar
            </button>
          )}
        </div>

        <div className="space-y-6">
          {options.map((option) => {
            const result = results.find(r => r.optionId === option.id);
            const isBest = bestResult?.optionId === option.id;

            return (
              <div 
                key={option.id}
                className={`relative bg-white rounded-3xl p-5 shadow-sm border-2 transition-all ${
                  isBest ? 'border-emerald-500 ring-8 ring-emerald-50' : 'border-transparent shadow-md shadow-slate-200/50'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <input 
                    type="text" 
                    value={option.label}
                    onChange={(e) => updateOption(option.id, 'label', e.target.value)}
                    className="text-base font-black text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none w-3/4"
                  />
                  {options.length > 1 && (
                    <button 
                      onClick={() => removeOption(option.id)}
                      className="text-slate-400 hover:text-red-500 p-2 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wide">Dinheiro (R$)</label>
                    <input 
                      type="text"
                      inputMode="decimal"
                      value={option.cashValue}
                      onChange={(e) => updateOption(option.id, 'cashValue', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-bold text-slate-900 focus:border-indigo-500 focus:bg-white outline-none transition-all"
                      placeholder="0,00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wide">Milhas / Pontos</label>
                    <input 
                      type="text"
                      inputMode="numeric"
                      value={option.milesValue}
                      onChange={(e) => updateOption(option.id, 'milesValue', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-bold text-slate-900 focus:border-indigo-500 focus:bg-white outline-none transition-all"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className={`flex justify-between items-center p-4 rounded-2xl ${isBest ? 'bg-emerald-50' : 'bg-indigo-50/50'}`}>
                  <div>
                    <span className="text-[10px] text-slate-500 font-black uppercase block tracking-wider mb-0.5">Valor 1k Milhas</span>
                    <span className={`text-2xl font-black ${isBest ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {formatCurrency(result?.cpm || 0)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-black uppercase block tracking-wider mb-0.5">Pago em pontos</span>
                    <span className={`text-sm font-bold ${(result?.savingsVsFullCash || 0) > 0 ? 'text-indigo-600' : 'text-red-500'}`}>
                      {formatCurrency(result?.savingsVsFullCash || 0)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          <button 
            onClick={addOption}
            className="w-full py-5 rounded-3xl border-2 border-dashed border-indigo-200 text-indigo-600 font-bold flex items-center justify-center gap-3 bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-300 transition-all active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" /> Adicionar Outra Opção
          </button>
        </div>
      </main>

      {/* Banner Flutuante do Melhor Resultado */}
      {bestResult && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm bg-slate-900 text-white p-5 rounded-[2.5rem] shadow-2xl flex items-center justify-between border border-slate-700 animate-in fade-in slide-in-from-bottom-6 duration-700 z-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Melhor CPM</p>
              <p className="text-xl font-black leading-none mt-1">
                {formatCurrency(bestResult.cpm)}
              </p>
            </div>
          </div>
          <button 
            onClick={shareResult}
            className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-indigo-400 active:scale-90 transition-transform"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
