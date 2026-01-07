
import React, { useState } from 'react';
import { Product, InventoryItem } from '../types';

interface ImportModalProps {
  product: Product;
  item: InventoryItem;
  onClose: () => void;
  onImport: (totalPcs: number, reference: string) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ product, item, onClose, onImport }) => {
  const [totalPcsToImport, setTotalPcsToImport] = useState(product.caseQty * product.palletQty); 
  const [reference, setReference] = useState('');

  const pcsPerCase = product.caseQty;
  const pcsPerPallet = product.caseQty * product.palletQty;

  const handlePalletInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcsToImport(Math.round(num * pcsPerPallet));
  };

  const handleCaseInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcsToImport(Math.round(num * pcsPerCase));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Import Material</h3>
            <p className="text-sm text-slate-500">Receiving {product.sku} — {product.size} {product.spec}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Supplier / Source</label>
            <input 
              type="text" 
              placeholder="e.g. Asia Paper Mills, Resin Supply Co"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Pallets to Import</label>
              <div className="relative">
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={totalPcsToImport === 0 ? '' : (totalPcsToImport / pcsPerPallet)}
                  onChange={(e) => handlePalletInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">PLT</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Total Cases</label>
              <div className="relative">
                <input 
                  type="number" 
                  min="0"
                  step="1"
                  placeholder="0"
                  value={totalPcsToImport === 0 ? '' : (totalPcsToImport / pcsPerCase)}
                  onChange={(e) => handleCaseInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">CS</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-emerald-900 rounded-xl text-white">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Inbound Material</span>
              <div className="text-right">
                <span className="text-lg font-black">{totalPcsToImport.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-emerald-400 ml-1 uppercase">Total Pcs</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={totalPcsToImport <= 0 || !reference.trim()}
            onClick={() => onImport(totalPcsToImport, reference)}
            className={`flex-1 px-4 py-3 text-white font-bold rounded-xl shadow-lg transition-all ${
              totalPcsToImport <= 0 || !reference.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
            }`}
          >
            Confirm Import
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
