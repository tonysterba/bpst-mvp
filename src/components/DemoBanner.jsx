import { AlertCircle, RotateCcw } from 'lucide-react';
import { storage } from '../lib/storage';

export default function DemoBanner({ onReset }) {
  const handleReset = () => {
    if (confirm('Opravdu chceš resetovat všechna data na výchozí ukázkový stav?')) {
      storage.reset();
      onReset && onReset();
      window.location.reload();
    }
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="text-amber-900">
          <strong>DEMO režim</strong> · Všechna data jsou fiktivní a ukládají se pouze ve tvém prohlížeči.
        </span>
      </div>
      <button
        onClick={handleReset}
        className="flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-900 hover:bg-amber-100 px-2 py-1 rounded transition-colors"
      >
        <RotateCcw className="w-3 h-3" />
        Reset demo
      </button>
    </div>
  );
}
