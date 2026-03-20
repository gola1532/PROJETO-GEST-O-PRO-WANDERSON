import React from 'react';
import { LayoutDashboard, Users, CreditCard, Barcode } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'dashboard' | 'customers' | 'payments' | 'barcode';
  setActiveTab: (tab: 'dashboard' | 'customers' | 'payments' | 'barcode') => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'payments', label: 'Pagamentos', icon: CreditCard },
    { id: 'barcode', label: 'Código', icon: Barcode },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 px-6 py-3 flex items-center justify-around z-40">
      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id as any)}
          className={`flex flex-col items-center gap-1 transition-all duration-200 ${
            activeTab === item.id
              ? 'text-emerald-600'
              : 'text-zinc-400'
          }`}
        >
          <item.icon size={20} />
          <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;
