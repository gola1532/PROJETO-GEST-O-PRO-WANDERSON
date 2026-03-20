import React, { useState } from 'react';
import { Barcode, RefreshCw, Copy, CheckCircle, AlertCircle, Download, Trash2 } from 'lucide-react';
import { generateRandomEAN13, isValidEAN13, calculateEAN13Checksum } from '../utils/barcode';
import BarcodeGenerator from './BarcodeGenerator';
import { motion, AnimatePresence } from 'motion/react';

const BarcodeGeneratorTab: React.FC = () => {
  const [barcode, setBarcode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const newBarcode = generateRandomEAN13();
    setBarcode(newBarcode);
    setError(null);
    addToHistory(newBarcode);
  };

  const addToHistory = (code: string) => {
    setHistory(prev => [code, ...prev.filter(c => c !== code)].slice(0, 10));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 13);
    setBarcode(val);
    
    if (val.length === 13) {
      if (!isValidEAN13(val)) {
        setError('Código EAN-13 inválido (checksum incorreto)');
      } else {
        setError(null);
        addToHistory(val);
      }
    } else if (val.length > 0 && val.length < 13) {
      setError('O código EAN-13 deve ter exatamente 13 dígitos');
    } else {
      setError(null);
    }
  };

  const handleCopy = () => {
    if (barcode && isValidEAN13(barcode)) {
      navigator.clipboard.writeText(barcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const svg = document.querySelector('.barcode-container svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `barcode-${barcode}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-32">
      <div className="bg-white p-6 lg:p-16 rounded-[2.5rem] shadow-sm border border-zinc-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
              <Barcode size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Gerador de Código de Barras</h2>
              <p className="text-zinc-500 text-sm">Crie códigos EAN-13 válidos instantaneamente para seus produtos</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-zinc-50 rounded-2xl border border-zinc-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-zinc-600 uppercase tracking-widest">Algoritmo Ativo</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-bold text-zinc-700 ml-1 uppercase tracking-wider">Entrada de Dados</label>
              <div className="relative group">
                <input
                  type="text"
                  value={barcode}
                  onChange={handleInputChange}
                  placeholder="Ex: 7891234567890"
                  className={`w-full px-8 py-6 bg-zinc-50 border-2 ${error ? 'border-rose-200 focus:border-rose-500' : 'border-zinc-100 focus:border-emerald-500'} rounded-[2rem] text-2xl md:text-3xl font-mono tracking-[0.2em] focus:outline-none transition-all shadow-inner`}
                />
                <button
                  onClick={handleGenerate}
                  className="absolute right-3 top-3 bottom-3 px-6 bg-emerald-600 text-white rounded-[1.5rem] hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <RefreshCw size={20} className="animate-spin-slow" />
                  <span className="font-bold">Gerar Novo</span>
                </button>
              </div>
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-rose-500 text-sm font-bold flex items-center gap-2 ml-2"
                  >
                    <AlertCircle size={16} />
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100 space-y-3">
                <h4 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Padrão EAN-13
                </h4>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  O padrão internacional mais comum para varejo. Consiste em 12 dígitos de dados + 1 dígito verificador calculado.
                </p>
              </div>
              <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100 space-y-3">
                <h4 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Validação Automática
                </h4>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Nosso sistema valida o dígito verificador em tempo real, garantindo que o código seja legível por qualquer scanner.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-8">
            <div className="barcode-container w-full">
              {barcode && isValidEAN13(barcode) ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  <div className="bg-white p-8 rounded-[2.5rem] border-2 border-zinc-100 shadow-xl shadow-zinc-200/50 flex flex-col items-center">
                    <BarcodeGenerator value={barcode} width={2.5} height={120} />
                    <p className="mt-6 text-2xl font-mono font-black text-zinc-900 tracking-[0.3em]">{barcode}</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={handleCopy}
                      className={`flex-1 flex items-center justify-center gap-3 py-5 rounded-2xl font-bold text-lg transition-all ${copied ? 'bg-emerald-50 text-emerald-600 border-2 border-emerald-100' : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl shadow-zinc-200'}`}
                    >
                      {copied ? <CheckCircle size={24} /> : <Copy size={24} />}
                      {copied ? 'Copiado!' : 'Copiar Código'}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="px-6 py-5 bg-zinc-100 text-zinc-700 rounded-2xl hover:bg-zinc-200 transition-all shadow-md"
                      title="Baixar como PNG"
                    >
                      <Download size={28} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="aspect-[4/3] w-full bg-zinc-50 border-4 border-dashed border-zinc-100 rounded-[3rem] flex flex-col items-center justify-center text-zinc-400 p-12 text-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                    <Barcode size={48} className="opacity-20" />
                  </div>
                  <h4 className="text-lg font-bold text-zinc-900 mb-2">Aguardando Código</h4>
                  <p className="text-sm font-medium leading-relaxed">Insira um código de 13 dígitos ou clique em gerar para visualizar o código de barras aqui.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-zinc-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-zinc-900">Histórico Recente</h3>
            <button onClick={() => setHistory([])} className="text-xs text-rose-600 font-bold flex items-center gap-1 hover:underline">
              <Trash2 size={14} />
              Limpar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((code, i) => (
              <motion.button
                key={code}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => {
                  setBarcode(code);
                  setError(null);
                }}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between group ${barcode === code ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-zinc-100 hover:border-emerald-200'}`}
              >
                <span className="font-mono font-bold text-zinc-700">{code}</span>
                <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
                  <Barcode size={16} />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BarcodeGeneratorTab;
