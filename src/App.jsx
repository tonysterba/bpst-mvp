import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DemoBanner from './components/DemoBanner';
import Dashboard from './pages/Dashboard';
import Buildings from './pages/Buildings';
import Tenants from './pages/Tenants';
import Contracts from './pages/Contracts';
import Payments from './pages/Payments';
import Tickets from './pages/Tickets';
import Calendar from './pages/Calendar';

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <DemoBanner />
      <div className="flex flex-1 h-[calc(100vh-44px)]">
        <Sidebar active={activeModule} onChange={setActiveModule} />
        <main className="flex-1 overflow-auto">
          <Header activeModule={activeModule} />
          <div className="p-8">
            {activeModule === 'dashboard' && <Dashboard />}
            {activeModule === 'buildings' && <Buildings />}
            {activeModule === 'tenants' && <Tenants />}
            {activeModule === 'contracts' && <Contracts />}
            {activeModule === 'payments' && <Payments />}
            {activeModule === 'tickets' && <Tickets />}
            {activeModule === 'calendar' && <Calendar />}
          </div>
        </main>
      </div>
    </div>
  );
}
