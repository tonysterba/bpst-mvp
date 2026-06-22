# BPST – Správa nájmů (MVP)

Webová aplikace pro správu komerčních nájmů v Business Park Staré Město.

> **DEMO režim**: Všechna data v této aplikaci jsou fiktivní. Data se ukládají pouze v prohlížeči (localStorage) a nikam se neodesílají.

## Co aplikace obsahuje

- **Přehled** – KPI dashboard s obsazeností, měsíčním předpisem, nedoplatky a expirací smluv
- **Objekty** – 4 budovy (Budova A, Budova Jih, Budova C, Pronájem prostranství) s detailem jednotek
- **Nájemci** – evidence firem (IČO, DIČ, kontakty)
- **Smlouvy** – aktivní nájemní smlouvy s filtrováním podle objektu
- **Platby** – historie plateb, souhrn po měsících, označení přijetí
- **Tikety** – opravy, údržba a placené služby
  - Rozlišení typu: *V rámci nájmu* (hradí pronajímatel) / *Placená služba* (hradí nájemce) / *Sporné* (k posouzení)
  - Priorita (vysoká/střední/nízká), kategorie (oprava, úklid, instalace, revize, zahrada, jiné)
  - Stavy: nahlášeno → v řešení → naplánováno → dokončeno
  - Vytváření nových tiketů přes formulář
- **Kalendář** – jednotná časová osa všech termínů
  - Expirace smluv
  - Splatnosti plateb
  - Zákonné revize (elektro, plyn, hasiči, hromosvod, pojištění)
  - Plánované tikety
  - Filtrování dle typu události, řazení po měsících

## Technologie

- React 18 + Vite
- Tailwind CSS
- Lucide ikony
- localStorage (pro MVP fázi)

## Jak to spustit lokálně

Potřebuješ **Node.js 20+** ([nodejs.org](https://nodejs.org)).

```bash
# 1. Klonuj repozitář
git clone https://github.com/TVOJE_JMENO/bpst-mvp.git
cd bpst-mvp

# 2. Nainstaluj závislosti
npm install

# 3. Spusť dev server
npm run dev
```

Aplikace poběží na `http://localhost:5173`.

## Jak nasadit na GitHub Pages

### Krok 1: Vytvoř repozitář na GitHubu

1. Jdi na [github.com/new](https://github.com/new)
2. Pojmenuj repozitář – například `bpst-mvp`
3. Nastav jako **Public**
4. Klikni "Create repository"

### Krok 2: Uprav `vite.config.js`

Otevři soubor `vite.config.js` a uprav `base` tak, aby odpovídala přesnému názvu tvého repozitáře:

```js
base: '/bpst-mvp/',  // musí přesně sedět s názvem repo
```

Pokud bys repo pojmenoval třeba `prujmyslovy-park`, dáš `base: '/prujmyslovy-park/'`.

### Krok 3: Nahraj kód

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TVOJE_JMENO/bpst-mvp.git
git push -u origin main
```

### Krok 4: Aktivuj GitHub Pages

1. V repozitáři jdi na **Settings → Pages**
2. Pod **Source** vyber **GitHub Actions**
3. Po prvním pushe se automaticky spustí workflow `Deploy to GitHub Pages`
4. Po ~1-2 minutách bude aplikace dostupná na adrese:
   `https://TVOJE_JMENO.github.io/bpst-mvp/`

### Krok 5: Sdílení

Stačí poslat URL z předchozího kroku. Aplikaci si může otevřít kdokoli, žádné přihlášení není potřeba. Každý návštěvník má vlastní izolovanou kopii dat v jeho prohlížeči.

## Struktura projektu

```
bpst-mvp/
├── src/
│   ├── components/      # Sdílené komponenty (Sidebar, Header, Banner)
│   ├── pages/           # Hlavní stránky modulů
│   ├── lib/
│   │   ├── demoData.js  # Fiktivní demo data
│   │   ├── storage.js   # Datová vrstva (localStorage)
│   │   └── utils.js     # Formátování měn, dat
│   ├── App.jsx          # Hlavní routing
│   ├── main.jsx         # Vstupní bod
│   └── index.css        # Tailwind + globální styly
├── .github/workflows/
│   └── deploy.yml       # Auto-deploy na GitHub Pages
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Jak to později rozšířit

Aplikace je strukturovaná tak, aby šla snadno upgradovat na skutečný backend (Supabase, vlastní API).

**Co změnit pro produkční nasazení:**

1. **Datová vrstva** – `src/lib/storage.js` má jednotný interface. Stačí přepsat implementaci, aby místo localStorage volala Supabase / REST API.
2. **Autentizace** – přidat přihlašování pro různé role (správce, nájemce).
3. **Nájemce portál** – samostatný pohled pro nájemce, kteří uvidí jen svou smlouvu a své platby.
4. **DPH a indexace** – rozšíření datového modelu o sazby DPH (21%) a roční CPI úpravu.
5. **Bankovní napojení** – párování plateb z Fio API nebo ČSOB API.
6. **Generování dokumentů** – PDF nájemní smlouvy, předpisy, faktury.

## Licence

Vlastnické dílo, neurčeno k volnému použití.
