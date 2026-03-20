import React from 'react';
import { X, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { generateRandomEAN13, isValidEAN13 } from '../utils/barcode';
import BarcodeGenerator from './BarcodeGenerator';

interface PaymentFormProps {
  payment?: any;
  customers: any[];
  onSave: (data: any) => void;
  onClose: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ payment, customers, onSave, onClose }) => {
  const [formData, setFormData] = React.useState({
    customerId: payment?.customerId || '',
    amount: payment?.amount || 0,
    dueDate: payment?.dueDate || new Date().toISOString().split('T')[0],
    status: payment?.status || 'pending',
    description: payment?.description || '',
    barcode: payment?.barcode || '',
  });

  const [barcodeError, setBarcodeError] = React.useState<string | null>(null);

  const handleGenerateBarcode = () => {
    const newBarcode = generateRandomEAN13();
    setFormData({ ...formData, barcode: newBarcode });
    setBarcodeError(null);
  };

  const handleBarcodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 13);
    setFormData({ ...formData, barcode: val });
    if (val.length === 13 && !isValidEAN13(val)) {
      setBarcodeError('Código EAN-13 inválido (checksum incorreto)');
    } else {
      setBarcodeError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.barcode && !isValidEAN13(formData.barcode)) {
      setBarcodeError('Código EAN-13 inválido. Por favor, verifique ou gere um novo.');
      return;
    }
    const customer = customers.find(c => c.id === formData.customerId);
    onSave({ ...formData, customerName: customer?.name || 'Cliente Desconhecido' });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-zinc-900">
            {payment ? 'Editar Cobrança' : 'Nova Cobrança'}
          </h3>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:bg-zinc-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Cliente</label>
            <select
              required
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all appearance-none"
            >
              <option value="">Selecione um cliente</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Descrição</label>
            <input
              required
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              placeholder="Ex: Mensalidade Março"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-700">Valor (R$)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-700">Vencimento</label>
              <input
                required
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all appearance-none"
            >
              <option value="pending">Pendente</option>
              <option value="paid">Pago</option>
              <option value="overdue">Vencido</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700 flex justify-between items-center">
              Código de Barras (EAN-13)
              <button 
                type="button" 
                onClick={handleGenerateBarcode}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
              >
                <RefreshCw size={12} />
                Gerar Aleatório
              </button>
            </label>
            <input
              type="text"
              value={formData.barcode}
              onChange={handleBarcodeChange}
              className={`w-full px-4 py-2.5 bg-zinc-50 border ${barcodeError ? 'border-rose-500' : 'border-zinc-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all`}
              placeholder="Ex: 7891234567890"
            />
            {barcodeError && (
              <p className="text-xs text-rose-500 font-medium">{barcodeError}</p>
            )}
          </div>

          {formData.barcode && isValidEAN13(formData.barcode) && (
            <div className="pt-2">
              <BarcodeGenerator value={formData.barcode} />
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-zinc-100 text-zinc-700 font-bold rounded-xl hover:bg-zinc-200 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
            >
              Salvar
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default PaymentForm;
