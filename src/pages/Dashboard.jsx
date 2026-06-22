import { useMemo } from 'react';
import { ArrowUpRight, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatArea, formatDate, expirationStatus, daysUntil } from '../lib/utils';

function formatCurrentMonth() {
  const months = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  const now = new Date();
  return `${months[now.getMonth()]} ${now.getFullYear()}`;
}

export default function Dashboard() {
  const data = useMemo(() => {
    const buildings = storage.getBuildings();
    const contracts = storage.getContracts();
    const tenants = storage.getTenants();
    const payments = storage.getPayments();

    const totalArea = buildings.reduce((sum, b) => sum + b.totalArea, 0);
    const occupiedArea = contracts.filter(c => c.status === 'active').reduce((sum, c) => sum + c.area, 0);
    const monthlyIncome = contracts.filter(c => c.status === 'active').reduce((sum, c) => sum + c.monthlyRentCZK, 0);

    // Aktuální měsíc
    const currentPeriod = new Date().toISOString().slice(0, 7);
    const currentPayments = payments.filter(p => p.period === currentPeriod);
    const receivedThisMonth = currentPayments.filter(p => p.status === 'received').reduce((sum, p) => sum + p.amountCZK, 0);
    const overdueAmount = currentPayments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.expectedCZK, 0);
    const partialAmount = currentPayments.filter(p => p.status === 'partial').reduce((sum, p) => sum + (p.expectedCZK - p.amountCZK), 0);
    const issueCount = currentPayments.filter(p => p.status === 'overdue' || p.status === 'partial').length;

    // Expirace smluv do 180 dní
    const expiringContracts = contracts
      .filter(c => c.status === 'active')
      .map(c => ({ ...c, days: daysUntil(c.endDate) }))
      .filter(c => c.days !== null && c.days <= 365 && c.days >= 0)
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);

    return {
      buildings,
      tenants,
      contracts,
      payments,
      totalArea,
      occupiedArea,
      occupancyPct: Math.round((occupiedArea / totalArea) * 100),
      monthlyIncome,
      receivedThisMonth,
      overdueAmount: overdueAmount + partialAmount,
      issueCount,
      activeContracts: contracts.filter(c => c.status === 'active').length,
      expiringContracts,
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        <Kpi
          label="Měsíční předpis"
          value={formatCZKWithEUR(data.monthlyIncome)}
          sub={`${data.activeContracts} aktivních smluv`}
        />
        <Kpi
          label="Obsazenost"
          value={`${data.occupancyPct}%`}
          sub={`${formatArea(data.occupiedArea)} z ${formatArea(data.totalArea)}`}
          progress={data.occupancyPct}
        />
        <Kpi
          label="Nedoplatky"
          value={formatCZKWithEUR(data.overdueAmount)}
          sub={`${data.issueCount} ${data.issueCount === 1 ? 'případ' : 'případy'}`}
          alert={data.overdueAmount > 0}
        />
        <Kpi
          label="Přijato tento měsíc"
          value={formatCZKWithEUR(data.receivedThisMonth)}
          sub={formatCurrentMonth()}
          positive
        />
      </div>

      {/* Buildings overview */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Objekty parku</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {data.buildings.map((b) => {
              const contracts = data.contracts.filter(c => c.buildingId === b.id && c.status === 'active');
              const occupiedArea = contracts.reduce((sum, c) => sum + c.area, 0);
              const pct = Math.round((occupiedArea / b.totalArea) * 100);
              return (
                <div key={b.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-medium text-slate-900">{b.name}</div>
                      <div className="text-xs text-slate-500">{b.type} · {formatArea(b.totalArea)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-slate-900">{pct}%</div>
                      <div className="text-xs text-slate-500">{contracts.length}/{b.units} jednotek</div>
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${pct === 100 ? 'bg-emerald-500' : pct > 70 ? 'bg-slate-900' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Blížící se expirace smluv</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {data.expiringContracts.length === 0 && (
              <div className="px-6 py-8 text-center text-sm text-slate-500">Žádné smlouvy v dohledné době neexpirují</div>
            )}
            {data.expiringContracts.map((c) => {
              const tenant = data.tenants.find(t => t.id === c.tenantId);
              const status = expirationStatus(c.endDate);
              return (
                <div key={c.id} className="px-6 py-3.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{tenant?.name}</div>
                    <div className="text-xs text-slate-500">{c.unitName} · do {formatDate(c.endDate)}</div>
                  </div>
                  <div className={`text-sm font-medium ${status.color}`}>
                    {status.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent payments */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Stav plateb – aktuální měsíc</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Nájemce</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Objekt / jednotka</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Předpis</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Stav</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.payments.filter(p => p.period === new Date().toISOString().slice(0, 7)).slice(0, 8).map((p) => {
              const tenant = data.tenants.find(t => t.id === p.tenantId);
              const contract = data.contracts.find(c => c.id === p.contractId);
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{tenant?.name}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{contract?.unitName}</td>
                  <td className="px-6 py-3 text-sm text-right font-semibold text-slate-900">{formatCZKWithEUR(p.expectedCZK)}</td>
                  <td className="px-6 py-3 text-right">
                    <PaymentBadge status={p.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, progress, alert, positive }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</div>
        {positive && <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />}
        {alert && <AlertCircle className="w-3.5 h-3.5 text-red-600" />}
      </div>
      <div className={`font-serif-display text-2xl leading-tight ${alert ? 'text-red-600' : 'text-slate-900'}`}>
        {value}
      </div>
      {sub && <div className="text-xs text-slate-500 mt-2">{sub}</div>}
      {progress !== undefined && (
        <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-slate-900 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

function PaymentBadge({ status }) {
  const cfg = {
    received: { Icon: CheckCircle2, label: 'Přijato', bg: 'bg-emerald-50', text: 'text-emerald-700' },
    overdue: { Icon: AlertCircle, label: 'Po splatnosti', bg: 'bg-red-50', text: 'text-red-700' },
    partial: { Icon: Clock, label: 'Částečně', bg: 'bg-amber-50', text: 'text-amber-700' },
  }[status] || { Icon: Clock, label: status, bg: 'bg-slate-100', text: 'text-slate-700' };
  const { Icon } = cfg;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}
