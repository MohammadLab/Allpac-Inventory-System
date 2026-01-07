
import React from 'react';
import { Product, InventoryItem } from '../types';

interface InventoryTableProps {
  products: Product[];
  inventory: InventoryItem[];
  onAdjust: (productId: string) => void;
  onShip: (productId: string) => void;
  onImport: (productId: string) => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ products, inventory, onAdjust, onShip, onImport }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">SKU / Item</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Specs</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Total Pallets</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Total Cases</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Total Pieces</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inventory.map((item) => {
              const product = products.find(p => p.id === item.productId);
              if (!product) return null;
              
              const totalPcs = item.currentStockPcs;
              const totalCases = totalPcs / product.caseQty;
              const totalPallets = totalCases / product.palletQty;
              const isLow = item.currentStockPcs < item.safetyStockPcs;

              return (
                <tr 
                  key={item.productId} 
                  id={`inventory-row-${item.productId}`}
                  className={`hover:bg-slate-50/50 transition-colors group ${isLow ? 'bg-rose-50/20' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{product.sku}</div>
                    <div className="text-xs text-slate-400">{product.category}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-600 font-medium">{product.size} {product.spec}</div>
                    <div className="text-[10px] text-slate-400">Standard: 1k/cs, 24cs/plt</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className={`text-lg font-bold ${isLow ? 'text-rose-600' : 'text-blue-600'}`}>
                        {totalPallets % 1 === 0 ? totalPallets : totalPallets.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">PLT</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-sm font-semibold text-slate-700">{totalCases.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">CS</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-sm font-medium text-slate-500">{totalPcs.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">PCS</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => onImport(item.productId)}
                        className="bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-emerald-100"
                      >
                        Import
                      </button>
                      <button 
                        onClick={() => onShip(item.productId)}
                        className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-indigo-100"
                      >
                        Export
                      </button>
                      <button 
                        onClick={() => onAdjust(item.productId)}
                        className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                      >
                        Adjust
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;
