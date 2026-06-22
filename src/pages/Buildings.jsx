import { useState, useMemo } from 'react';
import { Building2, ChevronRight, ArrowLeft } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatArea, formatDate, expirationStatus, rentPerM2 } from '../lib/utils';

export default function Buildings() {
  const [selectedId, setSelectedId] = useState(null);
  const buildings = storage.getBuildings();

  if (selectedId) {
    return <BuildingDetail buildingId={selectedId} onBack={() => setSelectedId(null)} />;
  }

  return (
    <div className="grid grid-cols-2 gap-5">
      {buildings.map((b) => {
        const contracts = storage.getContractsByBuilding(b.id).filter(c => c.status === 'active');
        const occupiedArea = contracts.reduce((sum, c) => sum + c.area, 0);
        const monthlyIncome = contracts.reduce((sum, c) => sum + c.monthlyRentCZK, 0);
        const pct = Math.round((occupiedArea / b.totalArea) * 100);

        return (
          <button
            key={b.id}
            onClick={() => setSelectedId(b.id)}
            className="text-left bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all"
          >
            <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-200 relative flex items-center justify-center">
              <Building2 className="w-16 h-16 text-slate-300" strokeWidth={1} />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-slate-700 shadow-sm">
                {pct}% obsazeno
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-serif-display text-xl text-slate-900">{b.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{b.type}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
              </div>
              <p className="text-sm text-slate-600 mb-4">{b.description}</p>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                <Stat label="Plocha" value={formatArea(b.totalArea)} />
                <Stat label="Jednotek" value={`${contracts.length}/${b.units}`} />
                <Stat label="Měs. nájem" value={formatCZKWithEUR(monthlyIncome)} />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function BuildingDetail({ buildingId, onBack }) {
  const data = useMemo(() => {
    const building = storage.getBuilding(buildingId);
    const contracts = storage.getContractsByBuilding(buildingId);
    const tenants = storage.getTenants();
    const occupiedArea = contracts.filter(c => c.status === 'active').reduce((sum, c) => sum + c.area, 0);
    const monthlyIncome = contracts.filter(c => c.status === 'active').reduce((sum, c) => sum + c.monthlyRentCZK, 0);
    return { building, contracts, tenants, occupiedArea, monthlyIncome };
  }, [buildingId]);

  if (!data.building) return null;

  const b = data.building;
  const vacantArea = b.totalArea - data.occupiedArea;
  const occupancyPct = Math.round((data.occupiedArea / b.totalArea) * 100);

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 font-medium">
        <ArrowLeft className="w-4 h-4" /> Zpět na přehled objektů
      </button>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
          <Building2 className="w-20 h-20 text-slate-300" strokeWidth={1} />
        </div>
        <div className="p-6">
          <h2 className="font-serif-display text-3xl text-slate-900 mb-1">{b.name}</h2>
          <p className="text-sm text-slate-500">{b.type} · Dokončeno {b.completedYear}</p>
          <p className="text-sm text-slate-600 mt-3">{b.description}</p>

          <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
            <Stat label="Celková plocha" value={formatArea(b.totalArea)} />
            <Stat label="Obsazená plocha" value={formatArea(data.occupiedArea)} />
            <Stat label="Volná plocha" value={formatArea(vacantArea)} />
            <Stat label="Obsazenost" value={`${occupancyPct}%`} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Nájemní jednotky</h3>
          <div className="text-sm text-slate-500">
            Měsíční předpis: <span className="font-semibold text-slate-900">{formatCZKWithEUR(data.monthlyIncome)}</span>
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Jednotka</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Nájemce</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Plocha</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Cena/m²</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Měsíční nájem</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Smlouva do</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.contracts.map((c) => {
              const tenant = data.tenants.find(t => t.id === c.tenantId);
              const status = expirationStatus(c.endDate);
              return (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3.5 text-sm font-medium text-slate-900">{c.unitName}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-700">{tenant?.name}</td>
                  <td className="px-6 py-3.5 text-sm text-right text-slate-600">{formatArea(c.area)}</td>
                  <td className="px-6 py-3.5 text-sm text-right text-slate-600">{rentPerM2(c.monthlyRentCZK, c.area)} Kč</td>
                  <td className="px-6 py-3.5 text-sm text-right font-semibold text-slate-900">{formatCZKWithEUR(c.monthlyRentCZK)}</td>
                  <td className={`px-6 py-3.5 text-sm text-right font-medium ${status.color}`}>
                    {formatDate(c.endDate)} <span className="text-xs opacity-70">({status.label})</span>
                  </td>
                </tr>
              );
            })}
            {vacantArea > 0 && (
              <tr className="bg-amber-50/50">
                <td className="px-6 py-3.5 text-sm font-medium text-amber-900">Volná kapacita</td>
                <td className="px-6 py-3.5 text-sm text-amber-700 italic">Bez nájemce</td>
                <td className="px-6 py-3.5 text-sm text-right font-medium text-amber-900">{formatArea(vacantArea)}</td>
                <td className="px-6 py-3.5"></td>
                <td className="px-6 py-3.5"></td>
                <td className="px-6 py-3.5"></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}
