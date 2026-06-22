import { useMemo, useState } from 'react';
import { Filter } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatArea, formatDate, expirationStatus, rentPerM2 } from '../lib/utils';

export default function Contracts() {
  const [buildingFilter, setBuildingFilter] = useState('all');

  const data = useMemo(() => {
    const contracts = storage.getContracts();
    const tenants = storage.getTenants();
    const buildings = storage.getBuildings();
    const enriched = contracts.map(c => {
      const tenant = tenants.find(t => t.id === c.tenantId);
      const building = buildings.find(b => b.id === c.buildingId);
      return { ...c, tenant, building };
    });
    return { contracts: enriched, buildings };
  }, []);

  const filtered = buildingFilter === 'all'
    ? data.contracts
    : data.contracts.filter(c => c.buildingId === buildingFilter);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-sm text-slate-600 mr-2">
          <Filter className="w-4 h-4" /> Objekt:
        </div>
        <FilterButton active={buildingFilter === 'all'} onClick={() => setBuildingFilter('all')}>
          Všechny
        </FilterButton>
        {data.buildings.map(b => (
          <FilterButton key={b.id} active={buildingFilter === b.id} onClick={() => setBuildingFilter(b.id)}>
            {b.name}
          </FilterButton>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">ID</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Nájemce</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Objekt / jednotka</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Plocha</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Kč/m²</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Měs. nájem</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Začátek</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Konec</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Expirace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) => {
              const status = expirationStatus(c.endDate);
              return (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-xs font-mono text-slate-500">{c.id}</td>
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{c.tenant?.name}</td>
                  <td className="px-6 py-3 text-sm">
                    <div className="text-slate-900">{c.building?.name}</div>
                    <div className="text-xs text-slate-500">{c.unitName}</div>
                  </td>
                  <td className="px-6 py-3 text-sm text-right text-slate-600">{formatArea(c.area)}</td>
                  <td className="px-6 py-3 text-sm text-right text-slate-600">{rentPerM2(c.monthlyRentCZK, c.area)}</td>
                  <td className="px-6 py-3 text-sm text-right font-semibold text-slate-900">{formatCZKWithEUR(c.monthlyRentCZK)}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{formatDate(c.startDate)}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{formatDate(c.endDate)}</td>
                  <td className={`px-6 py-3 text-sm text-right font-medium ${status.color}`}>
                    {status.label}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
          Celkem {filtered.length} {filtered.length === 1 ? 'smlouva' : filtered.length < 5 ? 'smlouvy' : 'smluv'}
          {' · '}
          Měsíční předpis: <span className="font-semibold text-slate-700">{formatCZKWithEUR(filtered.reduce((sum, c) => sum + c.monthlyRentCZK, 0))}</span>
        </div>
      </div>
    </div>
  );
}

function FilterButton({ active, onClick, children }) {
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
