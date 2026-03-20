import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, where, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { auth, db, signIn, handleFirestoreError, OperationType } from './firebase';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import CustomerList from './components/CustomerList';
import CustomerForm from './components/CustomerForm';
import PaymentList from './components/PaymentList';
import PaymentForm from './components/PaymentForm';
import BarcodeGeneratorTab from './components/BarcodeGeneratorTab';
import ConfirmationModal from './components/ConfirmationModal';
import ErrorBoundary from './components/ErrorBoundary';
import { generatePaymentReminder, generateBatchReminders } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Menu, Bell, X, LayoutDashboard, Users, CreditCard as CreditCardIcon, LogOut, ArrowLeft, Sparkles, CheckCircle, AlertCircle, Info } from 'lucide-react';
import Markdown from 'react-markdown';
import { logOut } from './firebase';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'payments' | 'barcode'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [customers, setCustomers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  
  const [isCustomerFormOpen, setIsCustomerFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<any>(null);

  const [reminderMessage, setReminderMessage] = useState<string | null>(null);
  const [reminderPayment, setReminderPayment] = useState<any | null>(null);
  const [isReminderLoading, setIsReminderLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string, type: 'customer' | 'payment' } | null>(null);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady || !user) return;

    const qCustomers = query(collection(db, 'customers'), where('createdBy', '==', user.uid));
    const unsubCustomers = onSnapshot(qCustomers, (snapshot) => {
      setCustomers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'customers'));

    const qPayments = query(collection(db, 'payments'), where('createdBy', '==', user.uid));
    const unsubPayments = onSnapshot(qPayments, (snapshot) => {
      setPayments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'payments'));

    return () => {
      unsubCustomers();
      unsubPayments();
    };
  }, [isAuthReady, user]);

  // Auto-update overdue status
  useEffect(() => {
    if (payments.length === 0) return;
    
    const now = new Date();
    const overduePayments = payments.filter(p => 
      p.status === 'pending' && 
      new Date(p.dueDate) < now
    );

    if (overduePayments.length > 0) {
      overduePayments.forEach(async (p) => {
        try {
          await updateDoc(doc(db, 'payments', p.id), {
            status: 'overdue',
            updatedAt: Timestamp.now(),
          });
        } catch (error) {
          console.error('Error updating overdue status:', error);
        }
      });
    }
  }, [payments]);

  const handleSaveCustomer = async (data: any) => {
    try {
      if (editingCustomer) {
        await updateDoc(doc(db, 'customers', editingCustomer.id), {
          ...data,
          updatedAt: Timestamp.now(),
        });
      } else {
        await addDoc(collection(db, 'customers'), {
          ...data,
          createdBy: user.uid,
          createdAt: Timestamp.now(),
        });
      }
      setIsCustomerFormOpen(false);
      setEditingCustomer(null);
    } catch (error) {
      handleFirestoreError(error, editingCustomer ? OperationType.UPDATE : OperationType.CREATE, 'customers');
    }
  };

  const handleDeleteCustomer = (id: string) => {
    setDeleteTarget({ id, type: 'customer' });
  };

  const handleDeletePayment = (id: string) => {
    setDeleteTarget({ id, type: 'payment' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    const { id, type } = deleteTarget;
    console.log(`Deleting ${type}:`, id);

    try {
      if (type === 'customer') {
        await deleteDoc(doc(db, 'customers', id));
      } else {
        await deleteDoc(doc(db, 'payments', id));
      }
      console.log(`${type} deleted successfully`);
      setNotification({ message: `${type === 'customer' ? 'Cliente' : 'Cobrança'} excluído com sucesso!`, type: 'success' });
    } catch (error) {
      console.error(`Error deleting ${type}:`, error);
      handleFirestoreError(error, OperationType.DELETE, type === 'customer' ? 'customers' : 'payments');
      setNotification({ message: `Erro ao excluir ${type === 'customer' ? 'cliente' : 'cobrança'}.`, type: 'error' });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSavePayment = async (data: any) => {
    try {
      if (editingPayment) {
        await updateDoc(doc(db, 'payments', editingPayment.id), {
          ...data,
          updatedAt: Timestamp.now(),
        });
      } else {
        await addDoc(collection(db, 'payments'), {
          ...data,
          createdBy: user.uid,
          createdAt: Timestamp.now(),
        });
      }
      setIsPaymentFormOpen(false);
      setEditingPayment(null);
    } catch (error) {
      handleFirestoreError(error, editingPayment ? OperationType.UPDATE : OperationType.CREATE, 'payments');
    }
  };

  const handleTogglePaymentStatus = async (payment: any) => {
    try {
      await updateDoc(doc(db, 'payments', payment.id), {
        status: payment.status === 'paid' ? 'pending' : 'paid',
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'payments');
    }
  };

  const handleSendReminder = async (payment: any) => {
    setIsReminderLoading(true);
    setReminderPayment(payment);
    const message = await generatePaymentReminder(
      payment.customerName,
      payment.amount,
      new Date(payment.dueDate).toLocaleDateString('pt-BR'),
      payment.description
    );
    setReminderMessage(message || null);
    setIsReminderLoading(false);
  };

  const handleRunAutomation = async () => {
    const overdue = payments.filter(p => p.status === 'overdue');
    if (overdue.length === 0) {
      setNotification({ message: 'Não há pagamentos vencidos para processar.', type: 'info' });
      return;
    }

    setIsReminderLoading(true);
    setReminderPayment(null);
    try {
      const reminders = await generateBatchReminders(overdue.map(p => ({
        id: p.id,
        customerName: p.customerName,
        amount: p.amount,
        dueDate: new Date(p.dueDate).toLocaleDateString('pt-BR'),
        description: p.description
      })));

      // In a real app, we would send these via email/SMS.
      // Here, we'll show them in a summary or just update the lastReminderSentAt
      for (const reminder of reminders) {
        await updateDoc(doc(db, 'payments', reminder.paymentId), {
          lastReminderSentAt: Timestamp.now(),
        });
      }

      setReminderMessage(`### Automação Concluída com Sucesso!\n\nForam gerados lembretes para **${reminders.length}** pagamentos vencidos.\n\nOs lembretes foram preparados e os registros atualizados.`);
      setNotification({ message: 'Automação concluída com sucesso!', type: 'success' });
    } catch (error) {
      console.error('Error running automation:', error);
      setNotification({ message: 'Erro ao executar automação.', type: 'error' });
    } finally {
      setIsReminderLoading(false);
    }
  };

  const stats = {
    totalCustomers: customers.length,
    totalPayments: payments.length,
    pendingAmount: payments.filter(p => p.status !== 'paid').reduce((acc, p) => acc + p.amount, 0),
    paidAmount: payments.filter(p => p.status === 'paid').reduce((acc, p) => acc + p.amount, 0),
    overdueCount: payments.filter(p => p.status === 'overdue').length,
  };

  const sentToday = payments.filter(p => {
    if (!p.lastReminderSentAt) return false;
    const sentDate = p.lastReminderSentAt.toDate();
    const today = new Date();
    return (
      sentDate.getDate() === today.getDate() &&
      sentDate.getMonth() === today.getMonth() &&
      sentDate.getFullYear() === today.getFullYear()
    );
  }).sort((a, b) => b.lastReminderSentAt.toMillis() - a.lastReminderSentAt.toMillis());

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col">
        {/* Landing Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 flex items-center justify-between px-6 lg:px-20 sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <CreditCardIcon size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">Gestão Pro</h1>
          </div>
          <button
            onClick={signIn}
            className="flex items-center gap-2 px-6 py-2.5 bg-zinc-900 text-white font-bold rounded-xl hover:bg-zinc-800 transition-all shadow-lg"
          >
            <LogIn size={18} />
            Entrar
          </button>
        </header>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-12 max-w-5xl mx-auto py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Novo: Cobrança Automatizada com IA
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-black text-zinc-900 tracking-tight leading-[1.1]">
                Gestão Financeira <br />
                <span className="text-emerald-600">Sem Complicação</span>
              </h1>
              <p className="text-xl text-zinc-500 max-w-2xl mx-auto leading-relaxed">
                Controle seus clientes e pagamentos em um só lugar. Use o poder do Gemini AI para gerar lembretes profissionais e reduzir a inadimplência.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full"
          >
            {[
              { title: 'Painel Elegante', desc: 'Visualize sua saúde financeira em tempo real com gráficos e métricas claras.', icon: LayoutDashboard },
              { title: 'Gestão de Clientes', desc: 'Cadastre e organize sua base de clientes de forma simples e intuitiva.', icon: Users },
              { title: 'Cobrança com IA', desc: 'Gere lembretes de pagamento profissionais automaticamente usando o Gemini.', icon: Bell },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 mx-auto md:mx-0">
                  <feature.icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 mb-2">{feature.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full max-w-sm"
          >
            <button
              onClick={signIn}
              className="w-full flex items-center justify-center gap-3 py-5 bg-emerald-600 text-white font-bold text-lg rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 hover:scale-[1.02] active:scale-[0.98]"
            >
              <LogIn size={24} />
              Começar Agora Gratuitamente
            </button>
            <p className="mt-4 text-sm text-zinc-400">
              Acesso seguro via Google. Sem cartão de crédito.
            </p>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="p-8 border-t border-zinc-100 text-center text-zinc-400 text-sm bg-white">
          &copy; 2026 Gestão Pro. Todos os direitos reservados.
        </footer>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-zinc-50 font-sans text-zinc-900">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Header */}
          <header className="h-20 bg-white border-b border-zinc-200 flex items-center justify-between px-4 lg:px-10 shrink-0 sticky top-0 z-30">
            <div className="flex items-center gap-2 lg:gap-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 text-zinc-500 hover:bg-zinc-100 rounded-lg"
              >
                <Menu size={24} />
              </button>
              
              {activeTab !== 'dashboard' && (
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="flex items-center gap-1 px-3 py-2 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all"
                >
                  <ArrowLeft size={18} />
                  <span className="text-sm font-medium hidden sm:inline">Voltar</span>
                </button>
              )}

              <h2 className="text-base lg:text-lg font-bold text-zinc-900 capitalize truncate">
                {activeTab === 'dashboard' ? 'Painel de Controle' : 
                 activeTab === 'customers' ? 'Gestão de Clientes' : 
                 activeTab === 'payments' ? 'Gestão Financeira' : 'Gerador de Código de Barras'}
              </h2>
            </div>
            
            <div className="flex items-center gap-2 lg:gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-zinc-900">{user.displayName}</span>
                <span className="text-xs text-zinc-500">{user.email}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border-2 border-emerald-100"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={() => logOut()}
                  className="flex items-center gap-2 px-3 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all"
                  title="Sair do Sistema"
                >
                  <LogOut size={18} />
                  <span className="text-sm font-bold hidden sm:inline">Sair</span>
                </button>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard 
                    stats={stats} 
                    recentPayments={payments.slice(0, 5)} 
                    sentToday={sentToday}
                    onNavigate={setActiveTab}
                    onRunAutomation={handleRunAutomation}
                    canInstall={!!deferredPrompt}
                    onInstall={handleInstallApp}
                  />
                )}
                {activeTab === 'customers' && (
                  <CustomerList
                    customers={customers}
                    onBack={() => setActiveTab('dashboard')}
                    onAdd={() => {
                      setEditingCustomer(null);
                      setIsCustomerFormOpen(true);
                    }}
                    onEdit={(c) => {
                      setEditingCustomer(c);
                      setIsCustomerFormOpen(true);
                    }}
                    onDelete={handleDeleteCustomer}
                  />
                )}
                {activeTab === 'payments' && (
                  <PaymentList
                    payments={payments}
                    onBack={() => setActiveTab('dashboard')}
                    onAdd={() => {
                      setEditingPayment(null);
                      setIsPaymentFormOpen(true);
                    }}
                    onEdit={(p) => {
                      setEditingPayment(p);
                      setIsPaymentFormOpen(true);
                    }}
                    onDelete={handleDeletePayment}
                    onToggleStatus={handleTogglePaymentStatus}
                    onSendReminder={handleSendReminder}
                  />
                )}
                {activeTab === 'barcode' && (
                  <BarcodeGeneratorTab />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Modals */}
        {isCustomerFormOpen && (
          <CustomerForm
            customer={editingCustomer}
            onSave={handleSaveCustomer}
            onClose={() => setIsCustomerFormOpen(false)}
          />
        )}

        {isPaymentFormOpen && (
          <PaymentForm
            payment={editingPayment}
            customers={customers}
            onSave={handleSavePayment}
            onClose={() => setIsPaymentFormOpen(false)}
          />
        )}

        <ConfirmationModal
          isOpen={deleteTarget !== null}
          title={deleteTarget?.type === 'customer' ? 'Excluir Cliente' : 'Excluir Cobrança'}
          message={
            deleteTarget?.type === 'customer'
              ? 'Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.'
              : 'Tem certeza que deseja excluir esta cobrança? Esta ação não pode ser desfeita.'
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
          confirmText="Excluir"
          cancelText="Cancelar"
          isDanger={true}
        />

        {/* Reminder Modal */}
        <AnimatePresence>
          {reminderMessage && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
              >
                <div className="p-6 bg-emerald-600 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bell size={24} />
                    <h3 className="text-xl font-bold">
                      {reminderPayment ? 'Lembrete Individual' : 'Automação de Cobrança'}
                    </h3>
                  </div>
                  <button onClick={() => { setReminderMessage(null); setReminderPayment(null); }} className="p-2 hover:bg-white/20 rounded-lg">
                    <X size={20} />
                  </button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="prose prose-zinc max-w-none bg-zinc-50 p-6 rounded-2xl border border-zinc-100 max-h-[40vh] overflow-y-auto">
                    <Markdown>{reminderMessage}</Markdown>
                  </div>
                  <div className="flex flex-col gap-3">
                    {reminderPayment && (
                      <button
                        onClick={async () => {
                          const customer = customers.find(c => c.id === reminderPayment.customerId);
                          const phone = customer?.phone?.replace(/\D/g, '');
                          
                          if (phone) {
                            try {
                              await updateDoc(doc(db, 'payments', reminderPayment.id), {
                                lastReminderSentAt: Timestamp.now(),
                              });
                            } catch (error) {
                              console.error('Error updating reminder timestamp:', error);
                            }
                            const encodedMessage = encodeURIComponent(reminderMessage);
                            window.open(`https://wa.me/${phone.startsWith('55') ? phone : '55' + phone}?text=${encodedMessage}`, '_blank');
                          } else {
                            setNotification({ message: 'Este cliente não possui um número de telefone cadastrado.', type: 'error' });
                          }
                        }}
                        className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        Enviar via WhatsApp
                      </button>
                    )}
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(reminderMessage);
                          setNotification({ message: 'Mensagem copiada para a área de transferência!', type: 'success' });
                        }}
                        className="flex-1 py-4 bg-zinc-100 text-zinc-700 font-bold rounded-2xl hover:bg-zinc-200 transition-all"
                      >
                        Copiar Texto
                      </button>
                      <button
                        onClick={() => { setReminderMessage(null); setReminderPayment(null); }}
                        className="px-8 py-4 bg-zinc-100 text-zinc-700 font-bold rounded-2xl hover:bg-zinc-200 transition-all"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Notifications */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: 50, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 50, x: '-50%' }}
              className="fixed bottom-24 left-1/2 z-[100] w-full max-w-sm px-4"
            >
              <div className={`flex items-center gap-3 p-4 rounded-2xl shadow-xl border ${
                notification.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' :
                notification.type === 'error' ? 'bg-rose-50 border-rose-100 text-rose-800' :
                'bg-zinc-900 border-zinc-800 text-white'
              }`}>
                {notification.type === 'success' ? <CheckCircle size={20} /> :
                 notification.type === 'error' ? <AlertCircle size={20} /> :
                 <Info size={20} />}
                <p className="text-sm font-bold">{notification.message}</p>
                <button onClick={() => setNotification(null)} className="ml-auto p-1 hover:bg-black/5 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Overlay */}
        {isReminderLoading && (
          <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-[70] flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <p className="font-medium text-emerald-800 animate-pulse">Gerando lembrete inteligente...</p>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

function CreditCard({ size, className }: { size: number, className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}

