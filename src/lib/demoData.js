// Demo data pro Business Park Staré Město
// Všichni nájemci jsou FIKTIVNÍ. Jakákoli podobnost se skutečnými firmami je náhodná.

export const DEMO_BUILDINGS = [
  {
    id: 'A',
    name: 'Budova A',
    type: 'Skladová hala',
    totalArea: 6500,
    description: 'Logistická a skladová hala s administrativním zázemím',
    completedYear: 2024,
    units: 5,
  },
  {
    id: 'JIH',
    name: 'Budova Jih',
    type: 'Výrobní / skladová hala',
    totalArea: 3200,
    description: 'Multifunkční hala s důrazem na lehkou výrobu',
    completedYear: 2023,
    units: 3,
  },
  {
    id: 'C',
    name: 'Budova C',
    type: 'Skladová hala',
    totalArea: 2800,
    description: 'Skladová hala se třemi rampami',
    completedYear: 2023,
    units: 4,
  },
  {
    id: 'PROST',
    name: 'Pronájem prostranství',
    type: 'Venkovní plochy',
    totalArea: 8500,
    description: 'Zpevněné venkovní plochy pro parkování, manipulaci a venkovní sklad',
    completedYear: 2023,
    units: 3,
  },
];

export const DEMO_TENANTS = [
  { id: 'T01', name: 'TransLog CZ s.r.o.', ico: '11223344', dic: 'CZ11223344', contact: 'Marek Bednář', phone: '+420 777 100 001', email: 'bednar@translog-demo.cz', industry: 'Logistika' },
  { id: 'T02', name: 'MetalWorks Moravia a.s.', ico: '22334455', dic: 'CZ22334455', contact: 'Ing. Pavla Horáková', phone: '+420 777 100 002', email: 'horakova@metalworks-demo.cz', industry: 'Kovovýroba' },
  { id: 'T03', name: 'Pack & Ship s.r.o.', ico: '33445566', dic: 'CZ33445566', contact: 'David Krejčí', phone: '+420 777 100 003', email: 'krejci@packship-demo.cz', industry: 'Balení a expedice' },
  { id: 'T04', name: 'EuroDistrib Czech s.r.o.', ico: '44556677', dic: 'CZ44556677', contact: 'Mgr. Lenka Vrbová', phone: '+420 777 100 004', email: 'vrbova@eurodistrib-demo.cz', industry: 'Distribuce' },
  { id: 'T05', name: 'Industriál Trade s.r.o.', ico: '55667788', dic: 'CZ55667788', contact: 'Tomáš Pospíšil', phone: '+420 777 100 005', email: 'pospisil@industrial-demo.cz', industry: 'Velkoobchod' },
  { id: 'T06', name: 'Cargo Express CZ s.r.o.', ico: '66778899', dic: 'CZ66778899', contact: 'Roman Šimek', phone: '+420 777 100 006', email: 'simek@cargoexpress-demo.cz', industry: 'Spedice' },
  { id: 'T07', name: 'Bohemian Logistics a.s.', ico: '77889900', dic: 'CZ77889900', contact: 'Ing. Petra Malá', phone: '+420 777 100 007', email: 'mala@bohemian-demo.cz', industry: 'Logistika' },
  { id: 'T08', name: 'Premium Storage s.r.o.', ico: '88990011', dic: 'CZ88990011', contact: 'Jakub Vlček', phone: '+420 777 100 008', email: 'vlcek@premiumstorage-demo.cz', industry: 'Skladování' },
  { id: 'T09', name: 'Technika Morava s.r.o.', ico: '99001122', dic: 'CZ99001122', contact: 'Filip Černý', phone: '+420 777 100 009', email: 'cerny@technika-demo.cz', industry: 'Strojírenství' },
  { id: 'T10', name: 'Velkoobchod Sigma s.r.o.', ico: '10112233', dic: 'CZ10112233', contact: 'Ing. Kamila Doležalová', phone: '+420 777 100 010', email: 'dolezalova@sigma-demo.cz', industry: 'Velkoobchod' },
  { id: 'T11', name: 'AutoServis Park s.r.o.', ico: '20223344', dic: 'CZ20223344', contact: 'Martin Růžička', phone: '+420 777 100 011', email: 'ruzicka@autoservis-demo.cz', industry: 'Automotive' },
  { id: 'T12', name: 'Stavotech Plus s.r.o.', ico: '30334455', dic: 'CZ30334455', contact: 'Ing. Lukáš Vávra', phone: '+420 777 100 012', email: 'vavra@stavotech-demo.cz', industry: 'Stavebnictví' },
];

// Nájemní smlouvy: každá propojuje nájemce, budovu a pronajatou plochu
export const DEMO_CONTRACTS = [
  // Budova A - 5 jednotek z 5 obsazených (6500 m² celkem)
  { id: 'SA01', buildingId: 'A', unitName: 'A1 - sklad', tenantId: 'T01', area: 1500, monthlyRentCZK: 105000, startDate: '2024-09-01', endDate: '2029-08-31', status: 'active', deposit: 315000 },
  { id: 'SA02', buildingId: 'A', unitName: 'A2 - sklad', tenantId: 'T03', area: 1200, monthlyRentCZK: 84000, startDate: '2024-10-15', endDate: '2027-10-14', status: 'active', deposit: 252000 },
  { id: 'SA03', buildingId: 'A', unitName: 'A3 - sklad + admin', tenantId: 'T04', area: 1000, monthlyRentCZK: 78000, startDate: '2024-11-01', endDate: '2026-10-31', status: 'active', deposit: 234000 },
  { id: 'SA04', buildingId: 'A', unitName: 'A4 - sklad', tenantId: 'T07', area: 1500, monthlyRentCZK: 105000, startDate: '2025-01-01', endDate: '2030-12-31', status: 'active', deposit: 315000 },
  { id: 'SA05', buildingId: 'A', unitName: 'A5 - sklad', tenantId: 'T08', area: 1300, monthlyRentCZK: 91000, startDate: '2025-03-01', endDate: '2028-02-29', status: 'active', deposit: 273000 },

  // Budova Jih - 3 z 3 obsazených (3200 m² celkem)
  { id: 'SJ01', buildingId: 'JIH', unitName: 'Jih-1 - výroba', tenantId: 'T02', area: 1400, monthlyRentCZK: 112000, startDate: '2023-07-01', endDate: '2028-06-30', status: 'active', deposit: 336000 },
  { id: 'SJ02', buildingId: 'JIH', unitName: 'Jih-2 - výroba', tenantId: 'T09', area: 1000, monthlyRentCZK: 80000, startDate: '2024-04-01', endDate: '2027-03-31', status: 'active', deposit: 240000 },
  { id: 'SJ03', buildingId: 'JIH', unitName: 'Jih-3 - sklad', tenantId: 'T12', area: 800, monthlyRentCZK: 56000, startDate: '2024-06-15', endDate: '2026-06-14', status: 'active', deposit: 168000 },

  // Budova C - 3 ze 4 obsazené (1 volná)
  { id: 'SC01', buildingId: 'C', unitName: 'C1 - sklad', tenantId: 'T05', area: 800, monthlyRentCZK: 60000, startDate: '2023-11-01', endDate: '2026-10-31', status: 'active', deposit: 180000 },
  { id: 'SC02', buildingId: 'C', unitName: 'C2 - sklad', tenantId: 'T10', area: 700, monthlyRentCZK: 52500, startDate: '2024-01-01', endDate: '2026-12-31', status: 'active', deposit: 157500 },
  { id: 'SC03', buildingId: 'C', unitName: 'C3 - sklad', tenantId: 'T06', area: 900, monthlyRentCZK: 67500, startDate: '2024-08-01', endDate: '2027-07-31', status: 'active', deposit: 202500 },
  // C4 - 400 m² volná jednotka (žádná smlouva)

  // Pronájem prostranství - 3 ze 3 (8500 m² celkem)
  { id: 'SP01', buildingId: 'PROST', unitName: 'Plocha 1 - parking', tenantId: 'T01', area: 3500, monthlyRentCZK: 70000, startDate: '2024-09-01', endDate: '2029-08-31', status: 'active', deposit: 210000 },
  { id: 'SP02', buildingId: 'PROST', unitName: 'Plocha 2 - manipulace', tenantId: 'T11', area: 2500, monthlyRentCZK: 50000, startDate: '2024-05-01', endDate: '2026-04-30', status: 'active', deposit: 150000 },
  { id: 'SP03', buildingId: 'PROST', unitName: 'Plocha 3 - venkovní sklad', tenantId: 'T07', area: 2500, monthlyRentCZK: 50000, startDate: '2025-01-01', endDate: '2027-12-31', status: 'active', deposit: 150000 },
];

// Generuje historii plateb za posledních 6 měsíců
function generatePayments() {
  const payments = [];
  const today = new Date('2026-06-22');
  let paymentIdCounter = 1;

  DEMO_CONTRACTS.forEach((contract) => {
    const start = new Date(contract.startDate);
    const monthsBack = 6;

    for (let i = monthsBack; i >= 0; i--) {
      const paymentMonth = new Date(today.getFullYear(), today.getMonth() - i, 1);
      if (paymentMonth < start) continue;

      const dueDate = new Date(paymentMonth.getFullYear(), paymentMonth.getMonth(), 5);
      let status = 'received';
      let receivedDate = new Date(dueDate);

      // Náhodně: poslední měsíc - 1 platba dluh, 1 částečně
      if (i === 0) {
        if (contract.id === 'SA03') {
          status = 'overdue';
          receivedDate = null;
        }
        if (contract.id === 'SC02') {
          status = 'partial';
        }
      }
      if (i === 1 && contract.id === 'SJ03') {
        // o pár dní později
        receivedDate = new Date(dueDate);
        receivedDate.setDate(receivedDate.getDate() + 7);
      }

      payments.push({
        id: `PL${String(paymentIdCounter++).padStart(4, '0')}`,
        contractId: contract.id,
        tenantId: contract.tenantId,
        buildingId: contract.buildingId,
        period: `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`,
        amountCZK: status === 'partial' ? Math.floor(contract.monthlyRentCZK * 0.5) : contract.monthlyRentCZK,
        expectedCZK: contract.monthlyRentCZK,
        dueDate: dueDate.toISOString().split('T')[0],
        receivedDate: receivedDate ? receivedDate.toISOString().split('T')[0] : null,
        status,
      });
    }
  });

  return payments;
}

export const DEMO_PAYMENTS = generatePayments();

// Tikety – nahlašování oprav, údržby a placených služeb
// type:
//   'v_najmu'      = v rámci nájemní smlouvy, hradí pronajímatel
//   'placena'      = placená služba nad rámec smlouvy, hradí nájemce
//   'sporne'       = k posouzení, ještě nerozhodnuto
// category: oprava / udrzba / instalace / uklid / zahrada / revize / jine
// priority: vysoka / stredni / nizka
// status: nahlaseno / v_reseni / naplanovano / dokonceno / zamitnuto
export const DEMO_TICKETS = [
  {
    id: 'TKT-0001',
    contractId: 'SA01',
    tenantId: 'T01',
    buildingId: 'A',
    title: 'Zatékání ve skladu A1 u jižní stěny',
    description: 'Po vydatném dešti se objevila vlhká skvrna na stropě u jižní stěny, cca 2 m². Riziko poškození zboží.',
    category: 'oprava',
    type: 'v_najmu',
    priority: 'vysoka',
    status: 'v_reseni',
    reportedBy: 'tenant',
    reportedDate: '2026-06-18',
    scheduledDate: '2026-06-25',
    completedDate: null,
    estimatedCostCZK: 45000,
    actualCostCZK: null,
    billable: false,
    notes: 'Kontaktována střechařská firma, čekáme na cenovou nabídku',
  },
  {
    id: 'TKT-0002',
    contractId: 'SJ01',
    tenantId: 'T02',
    buildingId: 'JIH',
    title: 'Sekání trávy na pozemku kolem haly Jih',
    description: 'Pravidelné sekání plochy cca 800 m² okolo budovy. Frekvence 14 dní v sezóně.',
    category: 'zahrada',
    type: 'placena',
    priority: 'nizka',
    status: 'naplanovano',
    reportedBy: 'tenant',
    reportedDate: '2026-06-10',
    scheduledDate: '2026-06-24',
    completedDate: null,
    estimatedCostCZK: 3500,
    actualCostCZK: null,
    billable: true,
    notes: 'Zahradnické práce s.r.o., faktura na konci měsíce',
  },
  {
    id: 'TKT-0003',
    contractId: 'SC01',
    tenantId: 'T05',
    buildingId: 'C',
    title: 'Výmalba kanceláře v hale C1',
    description: 'Nájemce požaduje výmalbu administrativní části (cca 80 m²) v jejich firemních barvách.',
    category: 'instalace',
    type: 'placena',
    priority: 'nizka',
    status: 'nahlaseno',
    reportedBy: 'tenant',
    reportedDate: '2026-06-19',
    scheduledDate: null,
    completedDate: null,
    estimatedCostCZK: 28000,
    actualCostCZK: null,
    billable: true,
    notes: 'Čeká se na odsouhlasení nájemce s cenovou nabídkou',
  },
  {
    id: 'TKT-0004',
    contractId: 'SA02',
    tenantId: 'T03',
    buildingId: 'A',
    title: 'Pravidelná revize elektroinstalace',
    description: 'Roční revize elektrického zařízení dle ČSN 33 1500. Zákonná povinnost.',
    category: 'revize',
    type: 'v_najmu',
    priority: 'stredni',
    status: 'dokonceno',
    reportedBy: 'manager',
    reportedDate: '2026-05-15',
    scheduledDate: '2026-05-28',
    completedDate: '2026-05-28',
    estimatedCostCZK: 8500,
    actualCostCZK: 8200,
    billable: false,
    notes: 'Revize OK, drobné závady opraveny na místě. Protokol uložen.',
  },
  {
    id: 'TKT-0005',
    contractId: 'SJ02',
    tenantId: 'T09',
    buildingId: 'JIH',
    title: 'Instalace dodatečných regálů ve výrobní hale',
    description: 'Požadavek na montáž 4 ks paletových regálů pro skladování polotovarů.',
    category: 'instalace',
    type: 'placena',
    priority: 'stredni',
    status: 'v_reseni',
    reportedBy: 'tenant',
    reportedDate: '2026-06-12',
    scheduledDate: '2026-07-05',
    completedDate: null,
    estimatedCostCZK: 124000,
    actualCostCZK: null,
    billable: true,
    notes: 'Nájemce souhlasí s instalací subdodavatelem majitele, montáž po dodání regálů',
  },
  {
    id: 'TKT-0006',
    contractId: 'SP02',
    tenantId: 'T11',
    buildingId: 'PROST',
    title: 'Poškozený asfalt na manipulační ploše',
    description: 'Praskliny a výmoly na ploše po zimě, cca 30 m². Bezpečnostní riziko pro vysokozdvižné vozíky.',
    category: 'oprava',
    type: 'sporne',
    priority: 'vysoka',
    status: 'nahlaseno',
    reportedBy: 'tenant',
    reportedDate: '2026-06-20',
    scheduledDate: null,
    completedDate: null,
    estimatedCostCZK: 65000,
    actualCostCZK: null,
    billable: false,
    notes: 'Posoudit, zda jde o opotřebení nadměrné (vinou nájemce) nebo přirozené stárnutí - dle smlouvy bod 7.2',
  },
  {
    id: 'TKT-0007',
    contractId: 'SC02',
    tenantId: 'T10',
    buildingId: 'C',
    title: 'Mytí oken ve velkoobchodě - pravidelná služba',
    description: 'Měsíční mytí výloh a oken v jednotce C2, cca 60 m² skleněných ploch.',
    category: 'uklid',
    type: 'placena',
    priority: 'nizka',
    status: 'dokonceno',
    reportedBy: 'tenant',
    reportedDate: '2026-06-01',
    scheduledDate: '2026-06-05',
    completedDate: '2026-06-05',
    estimatedCostCZK: 2200,
    actualCostCZK: 2200,
    billable: true,
    notes: 'Pravidelná měsíční služba, fakturováno v rámci přefakturace',
  },
  {
    id: 'TKT-0008',
    contractId: 'SA04',
    tenantId: 'T07',
    buildingId: 'A',
    title: 'Nefunkční sekční vrata ve skladu A4',
    description: 'Vrata nelze plně otevřít, motor vydává podivné zvuky.',
    category: 'oprava',
    type: 'v_najmu',
    priority: 'vysoka',
    status: 'naplanovano',
    reportedBy: 'tenant',
    reportedDate: '2026-06-21',
    scheduledDate: '2026-06-23',
    completedDate: null,
    estimatedCostCZK: 18000,
    actualCostCZK: null,
    billable: false,
    notes: 'Servisní firma přijede zítra ráno, předběžně výměna motoru',
  },
];

// Zákonné a smluvní revize a kontroly per budova
// type: elektro / plyn / hasici / vytah / hromosvod / stk / pojisteni
export const DEMO_INSPECTIONS = [
  // Budova A
  { id: 'INS-A-EL', buildingId: 'A', type: 'elektro', name: 'Revize elektroinstalace', lastDone: '2025-05-28', intervalMonths: 12, nextDue: '2026-05-28', provider: 'ElektroRev s.r.o.', cost: 8500 },
  { id: 'INS-A-HASIC', buildingId: 'A', type: 'hasici', name: 'Revize hasicích přístrojů', lastDone: '2025-11-15', intervalMonths: 12, nextDue: '2026-11-15', provider: 'PožárníServis a.s.', cost: 4200 },
  { id: 'INS-A-HROM', buildingId: 'A', type: 'hromosvod', name: 'Revize hromosvodu', lastDone: '2024-09-10', intervalMonths: 24, nextDue: '2026-09-10', provider: 'ElektroRev s.r.o.', cost: 6800 },

  // Budova Jih
  { id: 'INS-J-EL', buildingId: 'JIH', type: 'elektro', name: 'Revize elektroinstalace', lastDone: '2025-04-12', intervalMonths: 12, nextDue: '2026-04-12', provider: 'ElektroRev s.r.o.', cost: 7200 },
  { id: 'INS-J-PLYN', buildingId: 'JIH', type: 'plyn', name: 'Revize plynového zařízení', lastDone: '2026-01-20', intervalMonths: 12, nextDue: '2027-01-20', provider: 'PlynoServis Morava', cost: 5500 },
  { id: 'INS-J-HASIC', buildingId: 'JIH', type: 'hasici', name: 'Revize hasicích přístrojů', lastDone: '2025-10-05', intervalMonths: 12, nextDue: '2026-10-05', provider: 'PožárníServis a.s.', cost: 3500 },

  // Budova C
  { id: 'INS-C-EL', buildingId: 'C', type: 'elektro', name: 'Revize elektroinstalace', lastDone: '2025-07-18', intervalMonths: 12, nextDue: '2026-07-18', provider: 'ElektroRev s.r.o.', cost: 5800 },
  { id: 'INS-C-HASIC', buildingId: 'C', type: 'hasici', name: 'Revize hasicích přístrojů', lastDone: '2026-02-10', intervalMonths: 12, nextDue: '2027-02-10', provider: 'PožárníServis a.s.', cost: 2800 },

  // Společné pro park
  { id: 'INS-PARK-POJ', buildingId: 'ALL', type: 'pojisteni', name: 'Obnova pojistné smlouvy parku', lastDone: '2025-08-01', intervalMonths: 12, nextDue: '2026-08-01', provider: 'Pojišťovna Demo a.s.', cost: 145000 },
];

// Inicializace localStorage
export function getInitialData() {
  return {
    buildings: DEMO_BUILDINGS,
    tenants: DEMO_TENANTS,
    contracts: DEMO_CONTRACTS,
    payments: DEMO_PAYMENTS,
    tickets: DEMO_TICKETS,
    inspections: DEMO_INSPECTIONS,
    lastReset: new Date().toISOString(),
  };
}
