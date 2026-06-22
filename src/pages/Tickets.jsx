import { useMemo, useState } from 'react';
import { Wrench, AlertCircle, Clock, CheckCircle2, X, Plus, Filter, Calendar as CalendarIcon, User, Building2, ChevronRight } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatDate } from '../lib/utils';

const TYPE_CONFIG = {
  v_najmu: { label: 'V rámci nájmu', shortLabel: 'V nájmu', bg: 'bg-slate-100', text: 'text-slate-700', dot: 'bg-slate-500', desc: 'Hradí pronajímatel' },
  placena: { label: 'Placená služba', shortLabel: 'Placené', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', desc: 'Hradí nájemce, fakturuje se zvlášť' },
  sporne: { label: 'Sporné / k posouzení', shortLabel: 'Sporné', bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500', desc: 'Vyžaduje rozhodnutí' },
};

const PRIORITY_CONFIG = {
  vysoka: { label: 'Vysoká', bg: 'bg-red-50', text: 'text-red-700' },
  stredni: { label: 'Střední', bg: 'bg-amber-50', text: 'text-amber-700' },
  nizka: { label: 'Nízká', bg: 'bg-slate-50', text: 'text-slate-600' },
};

const STATUS_CONFIG = {
  nahlaseno: { label: 'Nahlášeno', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  v_reseni: { label: 'V řešení', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  naplanovano: { label: 'Naplánováno', icon: CalendarIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
  dokonceno: { label: 'Dokončeno', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  zamitnuto: { label: 'Zamítnuto', icon: X, color: 'text-slate-500', bg: 'bg-slate-50' },
};

const CATEGORY_LABELS = {
  oprava: 'Oprava',
  udrzba: 'Údržba',
  instalace: 'Instalace',
  uklid: 'Úklid',
  zahrada: 'Zahrada',
  revize: 'Revize',
  jine: 'Jiné',
};

export default function Tickets() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('open');

  const data = useMemo(() => {
    const tickets = storage.getTickets();
    const tenants = storage.getTenants();
    const buildings = storage.getBuildings();
    const contracts = storage.getContracts();

    const enriched = tickets.map(t => ({
      ...t,
      tenant: tenants.find(x => x.id === t.tenantId),
      building: buildings.find(x => x.id === t.buildingId),
      contract: contracts.find(x => x.id === t.contractId),
    }));

    return { tickets: enriched, tenants, buildings, contracts };
  }, [refreshKey]);

  const filtered = data.tickets.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterStatus === 'open' && (t.status === 'dokonceno' || t.status === 'zamitnuto')) return false;
    if (filterStatus === 'done' && t.status !== 'dokonceno') return false;
    if (filterStatus === 'all') return true;
    return true;
  });

  // Sort: priorita vysoka > stredni > nizka, pak datum
  const sorted = [...filtered].sort((a, b) => {
    const prioOrder = { vysoka: 0, stredni: 1, nizka: 2 };
    if (prioOrder[a.priority] !== prioOrder[b.priority]) {
      return prioOrder[a.priority] - prioOrder[b.priority];
    }
    return b.reportedDate.localeCompare(a.reportedDate);
  });

  // Summary
  const summary = {
    open: data.tickets.filter(t => t.status !== 'dokonceno' && t.status !== 'zamitnuto').length,
    urgent: data.tickets.filter(t => t.priority === 'vysoka' && t.status !== 'dokonceno' && t.status !== 'zamitnuto').length,
    billable: data.tickets.filter(t => t.type === 'placena' && t.status !== 'dokonceno' && t.status !== 'zamitnuto').reduce((sum, t) => sum + (t.estimatedCostCZK || 0), 0),
    inBudget: data.tickets.filter(t => t.type === 'v_najmu' && t.status !== 'dokonceno' && t.status !== 'zamitnuto').reduce((sum, t) => sum + (t.estimatedCostCZK || 0), 0),
  };

  const refresh = () => setRefreshKey(k => k + 1);

  if (selectedTicket) {
    return <TicketDetail ticket={data.tickets.find(t => t.id === selectedTicket)} onBack={() => setSelectedTicket(null)} onUpdate={refresh} />;
  }

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        <SummaryCard label="Otevřené tikety" value={summary.open} sub={`${summary.urgent} s vysokou prioritou`} alert={summary.urgent > 0} />
        <SummaryCard label="Vysoká priorita" value={summary.urgent} sub="vyžaduje pozornost" />
        <SummaryCard label="Placené (nájemcům)" value={formatCZKWithEUR(summary.billable)} sub="k fakturaci po realizaci" />
        <SummaryCard label="V rámci nájmu" value={formatCZKWithEUR(summary.inBudget)} sub="náklady pronajímatele" />
      </div>

      {/* Filters + action */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-slate-600 flex items-center gap-1.5">
            <Filter className="w-4 h-4" /> Typ:
          </span>
          <FilterBtn active={filterType === 'all'} onClick={() => setFilterType('all')}>Všechny</FilterBtn>
          <FilterBtn active={filterType === 'v_najmu'} onClick={() => setFilterType('v_najmu')}>V nájmu</FilterBtn>
          <FilterBtn active={filterType === 'placena'} onClick={() => setFilterType('placena')}>Placené</FilterBtn>
          <FilterBtn active={filterType === 'sporne'} onClick={() => setFilterType('sporne')}>Sporné</FilterBtn>
          <span className="text-sm text-slate-600 flex items-center gap-1.5 ml-3">Stav:</span>
          <FilterBtn active={filterStatus === 'open'} onClick={() => setFilterStatus('open')}>Otevřené</FilterBtn>
          <FilterBtn active={filterStatus === 'done'} onClick={() => setFilterStatus('done')}>Dokončené</FilterBtn>
          <FilterBtn active={filterStatus === 'all'} onClick={() => setFilterStatus('all')}>Všechny</FilterBtn>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" /> Nový tiket
        </button>
      </div>

      {/* Ticket list */}
      <div className="space-y-3">
        {sorted.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <Wrench className="w-12 h-12 text-slate-300 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm text-slate-500">Žádné tikety neodpovídají vybraným filtrům.</p>
          </div>
        )}
        {sorted.map(t => {
          const typeCfg = TYPE_CONFIG[t.type];
          const prioCfg = PRIORITY_CONFIG[t.priority];
          const statusCfg = STATUS_CONFIG[t.status];
          const StatusIcon = statusCfg.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSelectedTicket(t.id)}
              className="w-full text-left bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg ${prioCfg.bg} flex-shrink-0`}>
                    <Wrench className={`w-4 h-4 ${prioCfg.text}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono text-slate-400">{t.id}</span>
                      <h4 className="font-semibold text-slate-900 truncate">{t.title}</h4>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${typeCfg.bg} ${typeCfg.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${typeCfg.dot}`}></span>
                        {typeCfg.shortLabel}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${prioCfg.bg} ${prioCfg.text}`}>
                        {prioCfg.label}
                      </span>
                      <span className="text-xs text-slate-500">{CATEGORY_LABELS[t.category]}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-2 flex items-center gap-3 flex-wrap">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{t.building?.name} / {t.contract?.unitName}</span>
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{t.tenant?.name}</span>
                      <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3" />{formatDate(t.reportedDate)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <div className={`flex items-center gap-1.5 text-sm font-medium ${statusCfg.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      {statusCfg.label}
                    </div>
                    {t.estimatedCostCZK > 0 && (
                      <div className="text-xs text-slate-500 mt-1">{formatCZKWithEUR(t.estimatedCostCZK)}</div>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {showNewModal && <NewTicketModal data={data} onClose={() => setShowNewModal(false)} onSaved={() => { refresh(); setShowNewModal(false); }} />}
    </div>
  );
}

function TicketDetail({ ticket, onBack, onUpdate }) {
  if (!ticket) return null;
  const typeCfg = TYPE_CONFIG[ticket.type];
  const prioCfg = PRIORITY_CONFIG[ticket.priority];
  const statusCfg = STATUS_CONFIG[ticket.status];

  const updateStatus = (newStatus) => {
    const updates = { status: newStatus };
    if (newStatus === 'dokonceno') {
      updates.completedDate = new Date().toISOString().split('T')[0];
    }
    storage.updateTicket(ticket.id, updates);
    onUpdate();
    onBack();
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-900 font-medium flex items-center gap-1">
        ← Zpět na seznam
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-mono text-slate-400 mb-1">{ticket.id}</div>
            <h2 className="font-serif-display text-2xl text-slate-900">{ticket.title}</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <span className={`px-2.5 py-1 rounded text-xs font-medium ${typeCfg.bg} ${typeCfg.text}`}>{typeCfg.label}</span>
            <span className={`px-2.5 py-1 rounded text-xs font-medium ${prioCfg.bg} ${prioCfg.text}`}>{prioCfg.label} priorita</span>
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 mb-4">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Popis</div>
          <p className="text-sm text-slate-700 leading-relaxed">{ticket.description}</p>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          <Field label="Kategorie" value={CATEGORY_LABELS[ticket.category]} />
          <Field label="Nájemce" value={ticket.tenant?.name} />
          <Field label="Objekt / jednotka" value={`${ticket.building?.name} / ${ticket.contract?.unitName}`} />
          <Field label="Nahlásil" value={ticket.reportedBy === 'tenant' ? 'Nájemce' : ticket.reportedBy === 'manager' ? 'Správce' : 'Systém'} />
          <Field label="Nahlášeno" value={formatDate(ticket.reportedDate)} />
          <Field label="Plánovaný termín" value={formatDate(ticket.scheduledDate)} />
          <Field label="Dokončeno" value={formatDate(ticket.completedDate)} />
          <Field label="Fakturuje se nájemci" value={ticket.billable ? 'ANO' : 'NE'} />
          <Field label="Odhadované náklady" value={ticket.estimatedCostCZK ? formatCZKWithEUR(ticket.estimatedCostCZK) : '—'} />
          <Field label="Skutečné náklady" value={ticket.actualCostCZK ? formatCZKWithEUR(ticket.actualCostCZK) : '—'} />
        </div>

        {ticket.notes && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="text-xs font-medium text-amber-700 uppercase tracking-wider mb-1">Poznámka</div>
            <p className="text-sm text-amber-900">{ticket.notes}</p>
          </div>
        )}

        {/* Status actions */}
        <div className="pt-4 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Změnit stav</div>
          <div className="flex items-center gap-2 flex-wrap">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const Icon = cfg.icon;
              const isActive = ticket.status === key;
              return (
                <button
                  key={key}
                  onClick={() => !isActive && updateStatus(key)}
                  disabled={isActive}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive ? `${cfg.bg} ${cfg.color} ring-1 ring-current cursor-default` : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function NewTicketModal({ data, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    contractId: '',
    category: 'oprava',
    type: 'v_najmu',
    priority: 'stredni',
    estimatedCostCZK: '',
    reportedBy: 'manager',
    billable: false,
    notes: '',
  });

  const handleSave = () => {
    if (!form.title.trim() || !form.contractId) {
      alert('Vyplň alespoň název a vyber smlouvu.');
      return;
    }
    const contract = data.contracts.find(c => c.id === form.contractId);
    storage.addTicket({
      ...form,
      tenantId: contract.tenantId,
      buildingId: contract.buildingId,
      estimatedCostCZK: parseInt(form.estimatedCostCZK) || 0,
      billable: form.type === 'placena',
    });
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="font-serif-display text-2xl text-slate-900">Nový tiket</h3>
            <p className="text-sm text-slate-500 mt-1">Nahlášení opravy, údržby nebo placené služby</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="space-y-4">
          <FormField label="Smlouva / jednotka *">
            <select value={form.contractId} onChange={e => setForm({ ...form, contractId: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10">
              <option value="">— vyber smlouvu —</option>
              {data.contracts.map(c => {
                const tenant = data.tenants.find(t => t.id === c.tenantId);
                const building = data.buildings.find(b => b.id === c.buildingId);
                return <option key={c.id} value={c.id}>{building?.name} / {c.unitName} – {tenant?.name}</option>;
              })}
            </select>
          </FormField>

          <FormField label="Název / krátký popis *">
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="např. Zatékání u jižní stěny" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
          </FormField>

          <FormField label="Detailní popis problému">
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Co se stalo, jak je to vidět, jaké je riziko..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
          </FormField>

          <div className="grid grid-cols-3 gap-3">
            <FormField label="Kategorie">
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10">
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </FormField>
            <FormField label="Priorita">
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10">
                <option value="vysoka">Vysoká</option>
                <option value="stredni">Střední</option>
                <option value="nizka">Nízká</option>
              </select>
            </FormField>
            <FormField label="Nahlásil">
              <select value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10">
                <option value="tenant">Nájemce</option>
                <option value="manager">Správce</option>
                <option value="system">Systém</option>
              </select>
            </FormField>
          </div>

          <FormField label="Typ – kdo to hradí?">
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(TYPE_CONFIG).map(([k, cfg]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setForm({ ...form, type: k })}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    form.type === k
                      ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`text-sm font-medium ${cfg.text} mb-0.5`}>{cfg.label}</div>
                  <div className="text-xs text-slate-500">{cfg.desc}</div>
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Odhadované náklady (Kč)">
            <input type="number" value={form.estimatedCostCZK} onChange={e => setForm({ ...form, estimatedCostCZK: e.target.value })} placeholder="0" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
          </FormField>

          <FormField label="Poznámka">
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Volitelně – dodavatel, dohody, kontakt..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
          </FormField>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Zrušit</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800">Vytvořit tiket</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, sub, alert }) {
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
      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
        active ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-sm font-medium text-slate-900">{value || '—'}</div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="text-xs font-medium text-slate-600 uppercase tracking-wider block mb-1.5">{label}</label>
      {children}
    </div>
  );
}
