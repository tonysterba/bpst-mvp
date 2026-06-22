const TITLES = {
  dashboard: { title: 'Přehled', subtitle: 'Celkový stav Business Park Staré Město' },
  buildings: { title: 'Objekty', subtitle: '4 budovy, kapacita 24 nájemních jednotek' },
  tenants: { title: 'Nájemci', subtitle: 'Evidence pronajímajících společností' },
  contracts: { title: 'Smlouvy', subtitle: 'Aktivní nájemní smlouvy' },
  payments: { title: 'Platby', subtitle: 'Historie a stav plateb nájmů' },
  tickets: { title: 'Tikety', subtitle: 'Opravy, údržba a placené služby pro nájemce' },
  calendar: { title: 'Kalendář', subtitle: 'Plánované události a termíny' },
};

export default function Header({ activeModule }) {
  const meta = TITLES[activeModule] || TITLES.dashboard;
  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10">
      <div>
        <h1 className="font-serif-display text-2xl text-slate-900 leading-none">{meta.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{meta.subtitle}</p>
      </div>
    </header>
  );
}
