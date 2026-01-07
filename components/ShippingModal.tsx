
import React, { useState, useMemo } from 'react';
import { Product, InventoryItem } from '../types';

interface ShippingModalProps {
  product: Product;
  item: InventoryItem;
  onClose: () => void;
  onShip: (totalPcs: number, reference: string) => void;
}

const ShippingModal: React.FC<ShippingModalProps> = ({ product, item, onClose, onShip }) => {
  const [totalPcsToShip, setTotalPcsToShip] = useState(product.caseQty * product.palletQty); // Default 1 full pallet
  const [reference, setReference] = useState('');

  const pcsPerCase = product.caseQty;
  const pcsPerPallet = product.caseQty * product.palletQty;

  const currentStockPallets = item.currentStockPcs / pcsPerPallet;
  const currentStockCases = item.currentStockPcs / pcsPerCase;
  
  const remainingStockPcs = item.currentStockPcs - totalPcsToShip;
  const remainingStockPallets = remainingStockPcs / pcsPerPallet;
  const remainingStockCases = remainingStockPcs / pcsPerCase;
  
  const isOverShipping = totalPcsToShip > item.currentStockPcs;

  // Handlers for linked inputs
  const handlePalletInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcsToShip(Math.round(num * pcsPerPallet));
  };

  const handleCaseInput = (val: string) => {
    const num = parseFloat(val) || 0;
    setTotalPcsToShip(Math.round(num * pcsPerCase));
  };

  // Derived values for the inputs. 
  // We use a helper to avoid showing '0' when the user clears the field for a better UX.
  const displayPallets = totalPcsToShip === 0 ? '' : (totalPcsToShip / pcsPerPallet).toString();
  const displayCases = totalPcsToShip === 0 ? '' : (totalPcsToShip / pcsPerCase).toString();

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Process Shipment</h3>
            <p className="text-sm text-slate-500">Shipping {product.sku} — {product.size} {product.spec}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Inventory Insight Panel */}
        <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">On-Hand</span>
            <div className="text-2xl font-black text-indigo-900 leading-none">
              {currentStockPallets.toFixed(1)} <span className="text-xs font-bold text-indigo-400">PLT</span>
            </div>
            <div className="text-[10px] font-bold text-indigo-400 mt-1 uppercase">
              {currentStockCases.toLocaleString()} <span className="opacity-70">CS</span>
            </div>
          </div>
          
          <div className="h-10 w-px bg-indigo-200"></div>
          
          <div className="space-y-1 text-right">
            <span className={`text-[10px] font-bold uppercase tracking-widest block ${isOverShipping ? 'text-rose-500' : 'text-slate-400'}`}>Projected Remaining</span>
            <div className={`text-2xl font-black leading-none ${isOverShipping ? 'text-rose-600' : 'text-slate-700'}`}>
              {Math.max(0, remainingStockPallets).toFixed(1)} <span className="text-xs font-bold opacity-50">PLT</span>
            </div>
            <div className={`text-[10px] font-bold ${isOverShipping ? 'text-rose-500' : 'text-slate-400'} mt-1 uppercase`}>
              {Math.max(0, remainingStockCases).toLocaleString()} <span className="opacity-70">CS</span>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Customer / Destination</label>
            <input 
              type="text" 
              placeholder="e.g. Starbucks Distribution, Walmart #422"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Pallets to Ship</label>
              <div className="relative">
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={displayPallets}
                  onChange={(e) => handlePalletInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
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
                  value={displayCases}
                  onChange={(e) => handleCaseInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">CS</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl text-white">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Outbound Load</span>
              <div className="text-right">
                <span className="text-lg font-black">{totalPcsToShip.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Total Pcs</span>
              </div>
            </div>
          </div>

          {isOverShipping && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-xs font-bold">Error: Exceeds available on-hand stock.</p>
            </div>
          )}
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={isOverShipping || totalPcsToShip <= 0 || !reference.trim()}
            onClick={() => onShip(totalPcsToShip, reference)}
            className={`flex-1 px-4 py-3 text-white font-bold rounded-xl shadow-lg transition-all ${
              isOverShipping || totalPcsToShip <= 0 || !reference.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
            }`}
          >
            Confirm Ship
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShippingModal;
