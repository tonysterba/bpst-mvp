import { BarChart3, Building2, Users, FileText, CreditCard, Wrench, Calendar } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Přehled', icon: BarChart3 },
  { id: 'buildings', label: 'Objekty', icon: Building2 },
  { id: 'tenants', label: 'Nájemci', icon: Users },
  { id: 'contracts', label: 'Smlouvy', icon: FileText },
  { id: 'payments', label: 'Platby', icon: CreditCard },
  { id: 'tickets', label: 'Tikety', icon: Wrench },
  { id: 'calendar', label: 'Kalendář', icon: Calendar },
];

export default function Sidebar({ active, onChange }) {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-serif-display text-xl leading-none text-slate-900">BPST</div>
            <div className="text-xs text-slate-500 mt-0.5">Správa nájmů</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={2} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
            DM
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-900 truncate">Demo Uživatel</div>
            <div className="text-xs text-slate-500 truncate">Správce</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
