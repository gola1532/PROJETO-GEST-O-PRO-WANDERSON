import React from 'react';
import { motion } from 'motion/react';
import { Users, CreditCard, AlertCircle, CheckCircle2, TrendingUp, TrendingDown, Sparkles, ArrowRight, LogOut, ArrowLeft, Bell, Barcode } from 'lucide-react';
import { logOut } from '../firebase';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  stats: {
    totalCustomers: number;
    totalPayments: number;
    pendingAmount: number;
    paidAmount: number;
    overdueCount: number;
  };
  recentPayments: any[];
  sentToday: any[];
  onNavigate: (tab: 'dashboard' | 'customers' | 'payments' | 'barcode') => void;
  onRunAutomation: () => void;
  canInstall?: boolean;
  onInstall?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, recentPayments, sentToday, onNavigate, onRunAutomation, canInstall, onInstall }) => {
  const cards = [
    { id: 'customers', label: 'Total Clientes', value: stats.totalCustomers, icon: Users, color: 'emerald' },
    { id: 'payments', label: 'Pagamentos Pendentes', value: `R$ ${stats.pendingAmount.toFixed(2)}`, icon: AlertCircle, color: 'amber' },
    { id: 'payments', label: 'Pagamentos Recebidos', value: `R$ ${stats.paidAmount.toFixed(2)}`, icon: CheckCircle2, color: 'emerald' },
    { id: 'payments', label: 'Vencidos', value: stats.overdueCount, icon: TrendingDown, color: 'rose' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Visão Geral</h2>
          <p className="text-zinc-500">Acompanhe o desempenho financeiro da sua empresa.</p>
        </div>
        <div className="flex items-center gap-2">
          {canInstall && (
            <button
              onClick={onInstall}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-all font-bold shadow-lg shadow-emerald-100"
            >
              <Sparkles size={18} />
              Instalar App
            </button>
          )}
          <button
            onClick={() => logOut()}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all font-bold"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onNavigate(card.id as any)}
            className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 bg-${card.color}-50 text-${card.color}-600 rounded-xl`}>
                <card.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">{card.label}</p>
                <p className="text-2xl font-bold text-zinc-900">{card.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
        
        {/* Barcode Card - Separate to keep grid balanced if install button is present */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => onNavigate('barcode')}
          className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Barcode size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500">Gerador de Código</p>
              <p className="text-2xl font-bold text-zinc-900">EAN-13</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Smart Automation Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group"
          >
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={14} />
                  Inteligência Artificial
                </div>
                <h3 className="text-3xl font-black tracking-tight">Automação de Cobrança</h3>
                <p className="text-zinc-400 max-w-md leading-relaxed">
                  Identificamos <span className="text-white font-bold">{stats.overdueCount}</span> pagamentos vencidos. 
                  Gere lembretes personalizados para todos eles em um único clique.
                </p>
                <button 
                  onClick={onRunAutomation}
                  className="px-8 py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-500 transition-all flex items-center gap-3 shadow-lg shadow-emerald-900/20 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Executar Automação Agora
                  <ArrowRight size={20} />
                </button>
              </div>
              <div className="hidden md:block">
                <div className="w-32 h-32 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 animate-pulse">
                  <Sparkles size={64} className="text-emerald-500" />
                </div>
              </div>
            </div>
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/5 rounded-full blur-3xl -ml-32 -mb-32" />
          </motion.div>

          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-zinc-900">Pagamentos Recentes</h3>
              {recentPayments.length > 0 && (
                <button 
                  onClick={() => onNavigate('payments')}
                  className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                >
                  Ver todos
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Cliente</th>
                    <th className="px-6 py-4 font-semibold">Valor</th>
                    <th className="px-6 py-4 font-semibold">Vencimento</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {recentPayments.length > 0 ? (
                    recentPayments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-zinc-900">{payment.customerName}</td>
                        <td className="px-6 py-4 text-zinc-600">R$ {payment.amount.toFixed(2)}</td>
                        <td className="px-6 py-4 text-zinc-500">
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
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center gap-3 text-zinc-400">
                          <CreditCard size={48} strokeWidth={1} />
                          <p className="font-medium">Nenhum pagamento registrado ainda.</p>
                          <p className="text-sm max-w-xs mx-auto">Comece cadastrando um cliente e criando sua primeira cobrança.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sent Today Log Card */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={20} className="text-emerald-600" />
                <h3 className="text-lg font-bold text-zinc-900">Lembretes Enviados Hoje</h3>
              </div>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
                {sentToday.length} Enviados
              </span>
            </div>
            <div className="p-6">
              {sentToday.length > 0 ? (
                <div className="space-y-4">
                  {sentToday.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold">
                          {payment.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-zinc-900">{payment.customerName}</p>
                          <p className="text-xs text-zinc-500">
                            Enviado às {format(payment.lastReminderSentAt.toDate(), 'HH:mm', { locale: ptBR })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-zinc-900">R$ {payment.amount.toFixed(2)}</p>
                        <p className="text-xs text-zinc-400">Vencimento: {format(new Date(payment.dueDate), 'dd/MM/yyyy', { locale: ptBR })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <div className="w-12 h-12 bg-zinc-50 text-zinc-300 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Bell size={24} />
                  </div>
                  <p className="text-zinc-500 font-medium">Nenhum lembrete enviado hoje.</p>
                  <p className="text-sm text-zinc-400">Use a automação de cobrança para notificar seus clientes.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-emerald-600 rounded-3xl p-8 text-white shadow-xl shadow-emerald-100 relative overflow-hidden h-fit">
          <div className="relative z-10 space-y-6">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
              <TrendingUp size={24} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Dica Financeira</h3>
              <p className="text-emerald-50 text-sm leading-relaxed">
                Mantenha seus cadastros atualizados para garantir que as notificações automáticas cheguem aos clientes certos.
              </p>
            </div>
            <button className="w-full py-4 bg-white text-emerald-700 font-bold rounded-2xl hover:bg-emerald-50 transition-colors shadow-lg">
              Gerar Relatório
            </button>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-emerald-400/20 rounded-full blur-3xl" />
        </div>

        {/* PWA Install Info */}
        <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 text-emerald-600">
            <Sparkles size={24} />
            <h3 className="font-bold text-lg">Versão App Mobile</h3>
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Você pode instalar este sistema no seu celular para acesso rápido:
          </p>
          <ul className="text-xs text-zinc-500 space-y-2 list-disc pl-4">
            <li>No <strong>Android</strong>: Clique no botão "Instalar App" acima ou use "Adicionar à tela inicial" no menu do Chrome.</li>
            <li>No <strong>iPhone (iOS)</strong>: Toque no ícone de compartilhar no Safari e selecione "Adicionar à Tela de Início".</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
