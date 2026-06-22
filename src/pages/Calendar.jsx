import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, FileText, CreditCard, Wrench, Shield, AlertCircle } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatDate, daysUntil } from '../lib/utils';

const EVENT_TYPES = {
  contract_expiry: { label: 'Expirace smlouvy', icon: FileText, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  payment_due: { label: 'Splatnost platby', icon: CreditCard, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  inspection: { label: 'Zákonná revize', icon: Shield, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  ticket: { label: 'Plánovaný tiket', icon: Wrench, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
};

function buildEvents() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const horizon = new Date(today);
  horizon.setMonth(horizon.getMonth() + 12);

  const events = [];

  // 1. Expirace smluv (do 12 měsíců)
  storage.getContracts().filter(c => c.status === 'active').forEach(c => {
    const tenant = storage.getTenant(c.tenantId);
    const building = storage.getBuilding(c.buildingId);
    const endDate = new Date(c.endDate);
    if (endDate >= today && endDate <= horizon) {
      events.push({
        id: `EXP-${c.id}`,
        type: 'contract_expiry',
        date: c.endDate,
        title: `Expirace: ${tenant?.name}`,
        subtitle: `${building?.name} / ${c.unitName}`,
        amount: c.monthlyRentCZK,
        priority: daysUntil(c.endDate) < 90 ? 'high' : daysUntil(c.endDate) < 180 ? 'medium' : 'low',
      });
    }
  });

  // 2. Nezaplacené platby (overdue/partial) - bez ohledu na období, filtruje dle dueDate
  storage.getPayments().forEach(p => {
    if (p.status === 'received') return;
    const tenant = storage.getTenant(p.tenantId);
    const contract = storage.getContract(p.contractId);
    const building = storage.getBuilding(p.buildingId);
    const dueDate = new Date(p.dueDate);
    // Zobrazujeme platby s dueDate od měsíce zpět do 12 měsíců dopředu
    const minDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    if (dueDate >= minDate && dueDate <= horizon) {
      events.push({
        id: `PAY-${p.id}`,
        type: 'payment_due',
        date: p.dueDate,
        title: `Splatnost: ${tenant?.name}`,
        subtitle: `${building?.name} / ${contract?.unitName}`,
        amount: p.expectedCZK,
        priority: daysUntil(p.dueDate) < 0 ? 'high' : daysUntil(p.dueDate) < 7 ? 'medium' : 'low',
        status: p.status,
      });
    }
  });

  // 3. Zákonné revize
  storage.getInspections().forEach(ins => {
    const nextDue = new Date(ins.nextDue);
    if (nextDue >= new Date(today.getFullYear() - 1, today.getMonth(), 1) && nextDue <= horizon) {
      const building = ins.buildingId === 'ALL' ? { name: 'Celý park' } : storage.getBuilding(ins.buildingId);
      events.push({
        id: ins.id,
        type: 'inspection',
        date: ins.nextDue,
        title: ins.name,
        subtitle: `${building?.name}`,
        amount: ins.cost,
        priority: daysUntil(ins.nextDue) < 30 ? 'high' : daysUntil(ins.nextDue) < 90 ? 'medium' : 'low',
        provider: ins.provider,
      });
    }
  });

  // 4. Naplánované tikety
  storage.getTickets().filter(t => t.scheduledDate && t.status !== 'dokonceno' && t.status !== 'zamitnuto').forEach(t => {
    const scheduledDate = new Date(t.scheduledDate);
    if (scheduledDate >= today && scheduledDate <= horizon) {
      const tenant = storage.getTenant(t.tenantId);
      const building = storage.getBuilding(t.buildingId);
      events.push({
        id: `TKT-${t.id}`,
        type: 'ticket',
        date: t.scheduledDate,
        title: t.title,
        subtitle: `${building?.name} - ${tenant?.name}`,
        amount: t.estimatedCostCZK || 0,
        priority: t.priority === 'vysoka' ? 'high' : t.priority === 'stredni' ? 'medium' : 'low',
      });
    }
  });

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

function groupByMonth(events) {
  const groups = {};
  events.forEach(e => {
    const monthKey = e.date.slice(0, 7);
    if (!groups[monthKey]) groups[monthKey] = [];
    groups[monthKey].push(e);
  });
  return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
}

function formatMonth(monthKey) {
  const [y, m] = monthKey.split('-');
  const months = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
  return `${months[parseInt(m) - 1]} ${y}`;
}

export default function Calendar() {
  const [filter, setFilter] = useState('all');

  const events = useMemo(() => buildEvents(), []);
  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter);

  const summary = {
    next30: events.filter(e => {
      const d = daysUntil(e.date);
      return d !== null && d >= 0 && d <= 30;
    }).length,
    overdue: events.filter(e => {
      const d = daysUntil(e.date);
      return d !== null && d < 0;
    }).length,
    high: events.filter(e => e.priority === 'high').length,
    totalCost: events.filter(e => e.type === 'inspection' || e.type === 'ticket').reduce((s, e) => s + (e.amount || 0), 0),
  };

  const grouped = groupByMonth(filtered);

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <Summary label="Příštích 30 dní" value={summary.next30} sub="událostí v kalendáři" />
        <Summary label="Po termínu" value={summary.overdue} sub="vyžaduje řešení" alert={summary.overdue > 0} />
        <Summary label="Vysoká priorita" value={summary.high} sub="urgentní" />
        <Summary label="Plánované náklady" value={formatCZKWithEUR(summary.totalCost)} sub="revize a tikety" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-slate-600 mr-2">Typ události:</span>
        <FilterBtn active={filter === 'all'} onClick={() => setFilter('all')}>Vše ({events.length})</FilterBtn>
        {Object.entries(EVENT_TYPES).map(([key, cfg]) => {
          const count = events.filter(e => e.type === key).length;
          const Icon = cfg.icon;
          return (
            <FilterBtn key={key} active={filter === key} onClick={() => setFilter(key)}>
              <Icon className="w-3 h-3" /> {cfg.label} ({count})
            </FilterBtn>
          );
        })}
      </div>

      {/* Timeline grouped by month */}
      {grouped.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm text-slate-500">Žádné události neodpovídají filtru.</p>
        </div>
      )}

      {grouped.map(([month, monthEvents]) => (
        <div key={month} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">{formatMonth(month)}</h3>
            <span className="text-xs text-slate-500">{monthEvents.length} {monthEvents.length === 1 ? 'událost' : monthEvents.length < 5 ? 'události' : 'událostí'}</span>
          </div>
          <div className="divide-y divide-slate-100">
            {monthEvents.map(e => {
              const cfg = EVENT_TYPES[e.type];
              const Icon = cfg.icon;
              const days = daysUntil(e.date);
              const daysLabel =
                days === null ? '' :
                days < 0 ? `${Math.abs(days)} dní po termínu` :
                days === 0 ? 'dnes' :
                days === 1 ? 'zítra' :
                `za ${days} dní`;
              const daysColor =
                days === null ? 'text-slate-500' :
                days < 0 ? 'text-red-600' :
                days < 7 ? 'text-amber-600' :
                'text-slate-500';

              return (
                <div key={e.id} className="px-6 py-3.5 hover:bg-slate-50 transition-colors flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${cfg.bg} flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${cfg.color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 truncate">{e.title}</div>
                    <div className="text-xs text-slate-500 truncate">{e.subtitle}{e.provider ? ` · ${e.provider}` : ''}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-medium text-slate-900">{formatDate(e.date)}</div>
                    <div className={`text-xs font-medium ${daysColor}`}>{daysLabel}</div>
                  </div>
                  {e.amount > 0 && (
                    <div className="text-right flex-shrink-0 min-w-[160px]">
                      <div className="text-sm font-semibold text-slate-900">{formatCZKWithEUR(e.amount)}</div>
                    </div>
                  )}
                  {e.priority === 'high' && (
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Summary({ label, value, sub, alert }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">{label}</div>
      <div className={`font-serif-display text-2xl leading-tight ${alert ? 'text-red-600' : 'text-slate-900'}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1.5">{sub}</div>}
    </div>
  );
}

function FilterBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 ${
        active ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}
