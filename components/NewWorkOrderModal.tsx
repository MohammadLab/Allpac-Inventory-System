
import React, { useState, useEffect, useMemo } from 'react';
import { Product, Machine, WorkOrderStatus, WorkOrder, InventoryItem } from '../types';

interface NewWorkOrderModalProps {
  products: Product[];
  machines: Machine[];
  inventory: InventoryItem[];
  onClose: () => void;
  onSubmit: (order: Partial<WorkOrder>) => void;
}

const NewWorkOrderModal: React.FC<NewWorkOrderModalProps> = ({ products, machines, inventory, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [machineId, setMachineId] = useState('');
  const [cases, setCases] = useState(24); // Default to 1 full pallet
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [startDate, setStartDate] = useState('');

  const selectedProduct = products.find(p => p.id === productId);
  const currentInventoryItem = inventory.find(item => item.productId === productId);
  
  // Calculate current stock metrics for display
  const currentStockMetrics = useMemo(() => {
    if (!selectedProduct || !currentInventoryItem) return { pallets: 0, cases: 0 };
    const totalPcs = currentInventoryItem.currentStockPcs;
    const totalCases = totalPcs / selectedProduct.caseQty;
    const totalPallets = totalCases / selectedProduct.palletQty;
    return { pallets: totalPallets, cases: totalCases };
  }, [selectedProduct, currentInventoryItem]);

  // Projected stock metrics after this order
  const projectedMetrics = useMemo(() => {
    if (!selectedProduct) return { pallets: 0, cases: 0 };
    const orderCases = cases || 0;
    const totalFutureCases = currentStockMetrics.cases + orderCases;
    const totalFuturePallets = totalFutureCases / selectedProduct.palletQty;
    return { pallets: totalFuturePallets, cases: totalFutureCases };
  }, [currentStockMetrics, cases, selectedProduct]);

  // Filter machines based on product compatibility
  const compatibleMachines = machines.filter(m => 
    selectedProduct?.machineCompatibility.includes(m.id)
  );

  // Auto-select the first compatible machine when product changes
  useEffect(() => {
    if (compatibleMachines.length > 0) {
      setMachineId(compatibleMachines[0].id);
    } else {
      setMachineId('');
    }
  }, [productId]);

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-900">Schedule Production</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Inventory Insight Panel */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="grid grid-cols-2 gap-4">
            {/* Current Stock */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Current On-Hand</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-slate-700">{currentStockMetrics.pallets.toFixed(1)}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">PLT</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-600">{currentStockMetrics.cases.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">CS</span>
              </div>
            </div>

            {/* Projected Stock */}
            <div className="space-y-1 text-right border-l border-slate-200 pl-4">
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block">Projected Total</span>
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-xl font-black text-emerald-700">{projectedMetrics.pallets.toFixed(1)}</span>
                <span className="text-[10px] font-bold text-emerald-500 uppercase">PLT</span>
              </div>
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-sm font-bold text-emerald-600">{projectedMetrics.cases.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-emerald-500 uppercase">CS</span>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] font-medium text-slate-400">
            <span>RUNNING: {selectedProduct?.sku}</span>
            <span className="text-blue-500 font-bold">+{cases} CASES INCOMING</span>
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Order Title / Customer Name</label>
            <input 
              type="text"
              placeholder="e.g. Walmart North, Stock Replenish"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Select Product to Run</label>
            <select 
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-900"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.sku} - {p.size} {p.spec}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Planned Start Date (Optional)</label>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Due Date</label>
              <input 
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Assigned Machine</label>
              <select 
                value={machineId}
                onChange={(e) => setMachineId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              >
                {compatibleMachines.length > 0 ? (
                  compatibleMachines.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))
                ) : (
                  <option disabled>No Compatible Lines</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Target Qty (Cases)</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number"
                  min="1"
                  step="1"
                  value={cases}
                  onChange={(e) => setCases(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xl font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50"
          >
            Cancel
          </button>
          <button 
            disabled={!machineId || !title.trim()}
            onClick={() => onSubmit({ 
              title, 
              productId, 
              machineId, 
              quantityCases: cases, 
              dueDate, 
              startDate: startDate || undefined,
              status: WorkOrderStatus.PLANNED 
            })}
            className={`flex-1 px-4 py-3 text-white font-bold rounded-xl shadow-lg transition-all ${
              !machineId || !title.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
            }`}
          >
            Confirm Schedule
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewWorkOrderModal;
