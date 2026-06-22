import { useMemo } from 'react';
import { Building2, Phone, Mail } from 'lucide-react';
import { storage } from '../lib/storage';
import { formatCZKWithEUR, formatArea } from '../lib/utils';

export default function Tenants() {
  const data = useMemo(() => {
    const tenants = storage.getTenants();
    const contracts = storage.getContracts();
    return tenants.map(t => {
      const tContracts = contracts.filter(c => c.tenantId === t.id && c.status === 'active');
      const totalArea = tContracts.reduce((sum, c) => sum + c.area, 0);
      const totalRent = tContracts.reduce((sum, c) => sum + c.monthlyRentCZK, 0);
      return { ...t, contractCount: tContracts.length, totalArea, totalRent };
    });
  }, []);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Nájemce</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">IČO / DIČ</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Kontakt</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Obor</th>
            <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Pronajatá plocha</th>
            <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Měsíční nájem</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-slate-600" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.contractCount} {t.contractCount === 1 ? 'smlouva' : t.contractCount < 5 ? 'smlouvy' : 'smluv'}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm">
                <div className="text-slate-900">{t.ico}</div>
                <div className="text-xs text-slate-500">{t.dic}</div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm text-slate-900 mb-1">{t.contact}</div>
                <div className="flex flex-col gap-0.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Phone className="w-3 h-3" /> {t.phone}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Mail className="w-3 h-3" /> {t.email}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-slate-600">{t.industry}</td>
              <td className="px-6 py-4 text-sm text-right font-medium text-slate-900">{formatArea(t.totalArea)}</td>
              <td className="px-6 py-4 text-sm text-right font-semibold text-slate-900">{formatCZKWithEUR(t.totalRent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
