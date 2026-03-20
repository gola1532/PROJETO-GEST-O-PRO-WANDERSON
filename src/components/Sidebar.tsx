import React from 'react';
import { LayoutDashboard, Users, CreditCard, LogOut, Menu, X, Barcode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { logOut } from '../firebase';

interface SidebarProps {
  activeTab: 'dashboard' | 'customers' | 'payments' | 'barcode';
  setActiveTab: (tab: 'dashboard' | 'customers' | 'payments' | 'barcode') => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'payments', label: 'Pagamentos', icon: CreditCard },
    { id: 'barcode', label: 'Gerador de Código', icon: Barcode },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        className="fixed top-0 left-0 h-full w-72 bg-white border-r border-zinc-200 z-50 lg:translate-x-0 lg:static"
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                <CreditCard size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900">Gestão Pro</h1>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-zinc-500 hover:bg-zinc-100 rounded-lg">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-emerald-50 text-emerald-700 font-medium shadow-sm'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <item.icon size={20} className={activeTab === item.id ? 'text-emerald-600' : ''} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-zinc-100">
            <button
              onClick={() => logOut()}
              className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200"
            >
              <LogOut size={20} />
              Sair
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
