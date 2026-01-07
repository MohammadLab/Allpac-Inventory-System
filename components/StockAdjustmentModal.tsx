
import React, { useState } from 'react';
import { Product, InventoryItem } from '../types';

interface StockAdjustmentModalProps {
  product: Product;
  item: InventoryItem;
  onClose: () => void;
  onSave: (newTotalPcs: number) => void;
}

const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({ product, item, onClose, onSave }) => {
  // Use a single source of truth for the quantity: Total Pieces
  const [totalPcs, setTotalPcs] = useState(item.currentStockPcs);

  // Constants for conversion
  const pcsPerCase = product.caseQty;
  const pcsPerPallet = product.caseQty * product.palletQty;

  // Change handlers that update the single source of truth
  const handlePalletInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcs(Math.round(num * pcsPerPallet));
  };

  const handleCaseInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcs(Math.round(num * pcsPerCase));
  };

  const handlePieceInput = (val: string) => {
    const num = parseInt(val) || 0;
    setTotalPcs(num);
  };

  // Derived values for the inputs
  // We use string values for inputs to allow empty state while typing
  const displayPallets = (totalPcs / pcsPerPallet).toString();
  const displayCases = (totalPcs / pcsPerCase).toString();
  const displayPieces = totalPcs.toString();

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Adjust Inventory</h3>
            <p className="text-sm text-slate-500">{product.sku} — {product.size} {product.spec}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5">
          <div className="relative">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Pallets Units</label>
            <div className="relative">
              <input 
                type="number" 
                step="0.01"
                value={totalPcs === 0 ? '' : (totalPcs / pcsPerPallet)}
                onChange={(e) => handlePalletInput(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">PLT</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 italic">1 Pallet = {product.palletQty} Cases</p>
          </div>

          <div className="relative">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Case Units</label>
            <div className="relative">
              <input 
                type="number" 
                step="1"
                value={totalPcs === 0 ? '' : (totalPcs / pcsPerCase)}
                onChange={(e) => handleCaseInput(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">CS</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 italic">1 Case = {product.caseQty.toLocaleString()} Pcs</p>
          </div>

          <div className="relative">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Individual Pieces</label>
            <div className="relative">
              <input 
                type="number" 
                value={totalPcs === 0 ? '' : totalPcs}
                onChange={(e) => handlePieceInput(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">PCS</span>
            </div>
          </div>

          <div className="mt-8 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-inner">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block">Final Inventory Count</span>
                <span className="text-2xl font-black text-blue-900 tracking-tight">{totalPcs.toLocaleString()} <span className="text-xs font-bold text-blue-500">PCS</span></span>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-blue-700">{(totalPcs / pcsPerPallet).toFixed(2)} Pallets</div>
                <div className="text-[10px] text-blue-400">Exact conversion</div>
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
            onClick={() => onSave(totalPcs)}
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/25 active:transform active:scale-95 transition-all"
          >
            Update Inventory
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockAdjustmentModal;
