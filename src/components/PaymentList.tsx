import React from 'react';
import { Search, Plus, Edit2, Trash2, Bell, CheckCircle, CreditCard, ArrowLeft, LogOut, Barcode } from 'lucide-react';
import { logOut } from '../firebase';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import BarcodeGenerator from './BarcodeGenerator';

interface PaymentListProps {
  payments: any[];
  onAdd: () => void;
  onEdit: (payment: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (payment: any) => void;
  onSendReminder: (payment: any) => void;
  onBack: () => void;
}

const PaymentList: React.FC<PaymentListProps> = ({ payments, onAdd, onEdit, onDelete, onToggleStatus, onSendReminder, onBack }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedBarcode, setSelectedBarcode] = React.useState<string | null>(null);

  const filteredPayments = payments.filter(p => 
    p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.barcode && p.barcode.includes(searchTerm))
  );

  return (
    <div className="space-y-6">
      {selectedBarcode && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setSelectedBarcode(null)}>
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center space-y-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-zinc-900">Código de Barras</h3>
            <BarcodeGenerator value={selectedBarcode} />
            <p className="text-zinc-500 font-mono text-lg">{selectedBarcode}</p>
            <button 
              onClick={() => setSelectedBarcode(null)}
              className="w-full py-3 bg-zinc-100 text-zinc-700 font-bold rounded-xl hover:bg-zinc-200 transition-all"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 text-zinc-500 hover:bg-zinc-100 rounded-xl transition-all"
            title="Voltar ao Painel"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-zinc-900">Pagamentos</h2>
            <p className="text-zinc-500">Gerencie as cobranças e recebimentos.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => logOut()}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all font-bold"
          >
            <LogOut size={18} />
            Sair
          </button>
          <button
            onClick={onAdd}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
          >
            <Plus size={20} />
            Nova Cobrança
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por cliente ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Cliente / Descrição</th>
                <th className="px-6 py-4 font-semibold">Valor</th>
                <th className="px-6 py-4 font-semibold">Vencimento</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-zinc-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-zinc-900">{payment.customerName}</span>
                        <span className="text-xs text-zinc-500">{payment.description}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-900 font-medium">
                      R$ {payment.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-zinc-600">
                      {format(new Date(payment.dueDate), 'dd/MM/yyyy', { locale: ptBR })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        payment.status === 'paid' ? 'bg-emerald-50 text-emerald-700' :
                        payment.status === 'overdue' ? 'bg-rose-50 text-rose-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>
                        {payment.status === 'paid' ? 'Pago' :
                         payment.status === 'overdue' ? 'Vencido' : 'Pendente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {payment.barcode && (
                          <button
                            onClick={() => setSelectedBarcode(payment.barcode)}
                            title="Ver Código de Barras"
                            className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Barcode size={18} />
                          </button>
                        )}
                        {payment.status !== 'paid' && (
                          <>
                            <button
                              onClick={() => onSendReminder(payment)}
                              title="Enviar Lembrete IA"
                              className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <Bell size={18} />
                            </button>
                            <button
                              onClick={() => onToggleStatus(payment)}
                              title="Marcar como Pago"
                              className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <CheckCircle size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => onEdit(payment)}
                          className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => onDelete(payment.id)}
                          className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-zinc-400">
                      <CreditCard size={48} strokeWidth={1} />
                      <p className="font-medium">Nenhuma cobrança registrada.</p>
                      <button
                        onClick={onAdd}
                        className="text-emerald-600 font-medium hover:underline"
                      >
                        Criar sua primeira cobrança
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentList;
