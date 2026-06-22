import { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Clock, Check } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatDate } from '../lib/utils';

export default function Payments() {
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useMemo(() => {
    const payments = storage.getPayments();
    const tenants = storage.getTenants();
    const contracts = storage.getContracts();
    const buildings = storage.getBuildings();

    const enriched = payments
      .map(p => ({
        ...p,
        tenant: tenants.find(t => t.id === p.tenantId),
        contract: contracts.find(c => c.id === p.contractId),
        building: buildings.find(b => b.id === p.buildingId),
      }))
      .sort((a, b) => b.period.localeCompare(a.period) || (a.tenant?.name || '').localeCompare(b.tenant?.name || ''));

    // Souhrn za období
    const periods = {};
    enriched.forEach(p => {
      if (!periods[p.period]) periods[p.period] = { period: p.period, expected: 0, received: 0, overdue: 0, partial: 0 };
      periods[p.period].expected += p.expectedCZK;
      if (p.status === 'received') periods[p.period].received += p.amountCZK;
      else if (p.status === 'overdue') periods[p.period].overdue += p.expectedCZK;
      else if (p.status === 'partial') {
        periods[p.period].received += p.amountCZK;
        periods[p.period].partial += (p.expectedCZK - p.amountCZK);
      }
    });
    const summary = Object.values(periods).sort((a, b) => b.period.localeCompare(a.period));

    return { payments: enriched, summary };
  }, [refreshKey]);

  const handleMarkReceived = (id) => {
    storage.markPaymentReceived(id);
    setRefreshKey(k => k + 1);
  };

  const formatPeriod = (p) => {
    const [y, m] = p.split('-');
    const months = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
    return `${months[parseInt(m) - 1]} ${y}`;
  };

  return (
    <div className="space-y-5">
      {/* Souhrn posledních 3 měsíců */}
      <div className="grid grid-cols-3 gap-4">
        {data.summary.slice(0, 3).map((s) => {
          const collected = Math.round((s.received / s.expected) * 100);
          return (
            <div key={s.period} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">{formatPeriod(s.period)}</div>
              <div className="font-serif-display text-2xl text-slate-900 leading-tight">{formatCZKWithEUR(s.received)}</div>
              <div className="text-xs text-slate-500 mt-1">z {formatCZKWithEUR(s.expected)}</div>
              <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${collected === 100 ? 'bg-emerald-500' : collected > 90 ? 'bg-slate-900' : 'bg-amber-500'}`} style={{ width: `${collected}%` }} />
              </div>
              <div className="text-xs text-slate-500 mt-2">{collected}% inkasováno</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Historie plateb</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Období</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Nájemce</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Objekt / jednotka</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Předpis</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Přijato</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Splatnost</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Stav</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.payments.slice(0, 50).map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 text-sm text-slate-600">{formatPeriod(p.period)}</td>
                <td className="px-6 py-3 text-sm font-medium text-slate-900">{p.tenant?.name}</td>
                <td className="px-6 py-3 text-sm">
                  <div className="text-slate-900">{p.building?.name}</div>
                  <div className="text-xs text-slate-500">{p.contract?.unitName}</div>
                </td>
                <td className="px-6 py-3 text-sm text-right text-slate-600">{formatCZKWithEUR(p.expectedCZK)}</td>
                <td className="px-6 py-3 text-sm text-right font-semibold text-slate-900">
                  {p.status === 'overdue' ? '—' : formatCZKWithEUR(p.amountCZK)}
                </td>
                <td className="px-6 py-3 text-sm text-slate-600">{formatDate(p.dueDate)}</td>
                <td className="px-6 py-3 text-right">
                  <PaymentBadge status={p.status} />
                </td>
                <td className="px-6 py-3 text-right">
                  {(p.status === 'overdue' || p.status === 'partial') && (
                    <button
                      onClick={() => handleMarkReceived(p.id)}
                      className="text-xs font-medium text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1 rounded inline-flex items-center gap-1"
                      title="Označit jako přijato"
                    >
                      <Check className="w-3 h-3" /> Přijato
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
