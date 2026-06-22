// Datová vrstva nad localStorage.
// Stejný interface použijeme později pro Supabase – stačí přepsat tělo funkcí.

import { getInitialData } from './demoData';

const STORAGE_KEY = 'bpst-mvp-data-v1';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Storage load error', e);
    return getInitialData();
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Storage save error', e);
  }
}

export const storage = {
  getAll: () => load(),

  reset: () => {
    const initial = getInitialData();
    save(initial);
    return initial;
  },

  // Buildings
  getBuildings: () => load().buildings,
  getBuilding: (id) => load().buildings.find((b) => b.id === id),

  // Tenants
  getTenants: () => load().tenants,
  getTenant: (id) => load().tenants.find((t) => t.id === id),
  addTenant: (tenant) => {
    const data = load();
    const newId = `T${String(data.tenants.length + 1).padStart(2, '0')}`;
    const newTenant = { ...tenant, id: newId };
    data.tenants.push(newTenant);
    save(data);
    return newTenant;
  },
  updateTenant: (id, updates) => {
    const data = load();
    const idx = data.tenants.findIndex((t) => t.id === id);
    if (idx >= 0) {
      data.tenants[idx] = { ...data.tenants[idx], ...updates };
      save(data);
      return data.tenants[idx];
    }
    return null;
  },

  // Contracts
  getContracts: () => load().contracts,
  getContract: (id) => load().contracts.find((c) => c.id === id),
  getContractsByBuilding: (buildingId) => load().contracts.filter((c) => c.buildingId === buildingId),
  getContractsByTenant: (tenantId) => load().contracts.filter((c) => c.tenantId === tenantId),
  addContract: (contract) => {
    const data = load();
    const newId = `S${contract.buildingId}${String(data.contracts.filter((c) => c.buildingId === contract.buildingId).length + 1).padStart(2, '0')}`;
    const newContract = { ...contract, id: newId, status: contract.status || 'active' };
    data.contracts.push(newContract);
    save(data);
    return newContract;
  },

  // Payments
  getPayments: () => load().payments,
  getPaymentsByContract: (contractId) => load().payments.filter((p) => p.contractId === contractId),
  getPaymentsByTenant: (tenantId) => load().payments.filter((p) => p.tenantId === tenantId),
  markPaymentReceived: (paymentId, date) => {
    const data = load();
    const idx = data.payments.findIndex((p) => p.id === paymentId);
    if (idx >= 0) {
      data.payments[idx].status = 'received';
      data.payments[idx].receivedDate = date || new Date().toISOString().split('T')[0];
      data.payments[idx].amountCZK = data.payments[idx].expectedCZK;
      save(data);
      return data.payments[idx];
    }
    return null;
  },

  // Tickets
  getTickets: () => load().tickets || [],
  getTicket: (id) => (load().tickets || []).find((t) => t.id === id),
  getTicketsByContract: (contractId) => (load().tickets || []).filter((t) => t.contractId === contractId),
  getTicketsByTenant: (tenantId) => (load().tickets || []).filter((t) => t.tenantId === tenantId),
  addTicket: (ticket) => {
    const data = load();
    if (!data.tickets) data.tickets = [];
    const nextNum = data.tickets.length + 1;
    const newTicket = {
      id: `TKT-${String(nextNum).padStart(4, '0')}`,
      status: 'nahlaseno',
      reportedDate: new Date().toISOString().split('T')[0],
      scheduledDate: null,
      completedDate: null,
      actualCostCZK: null,
      ...ticket,
    };
    data.tickets.push(newTicket);
    save(data);
    return newTicket;
  },
  updateTicket: (id, updates) => {
    const data = load();
    if (!data.tickets) return null;
    const idx = data.tickets.findIndex((t) => t.id === id);
    if (idx >= 0) {
      data.tickets[idx] = { ...data.tickets[idx], ...updates };
      save(data);
      return data.tickets[idx];
    }
    return null;
  },

  // Inspections (revize)
  getInspections: () => load().inspections || [],
};
