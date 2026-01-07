
import React from 'react';
import { InventoryTransaction, Product } from '../types';

interface ActivityLogProps {
  transactions: InventoryTransaction[];
  products: Product[];
}

const ActivityLog: React.FC<ActivityLogProps> = ({ transactions, products }) => {
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Activity Ledger</h3>
          <p className="text-sm text-slate-500">Historical record of all inventory movements</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date / Time</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Reference</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Quantity / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">
                    No activity recorded yet
                  </td>
                </tr>
              ) : (
                sortedTransactions.map((tx) => {
                  const product = products.find(p => p.id === tx.productId);
                  const isIncoming = tx.type === 'PRODUCTION' || tx.type === 'IMPORT' || (tx.type === 'ADJUST' && tx.amountPcs > 0);
                  const isConsumption = tx.type === 'CONSUMPTION';
                  const isFullConsumption = tx.reason === 'Full Roll Consumed';
                  
                  // Piece-based calculation
                  const totalCases = Math.abs(tx.amountPcs) / (product?.caseQty || 1000);
                  const totalPallets = totalCases / (product?.palletQty || 24);

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">
                          {new Date(tx.timestamp).toLocaleDateString()}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          tx.type === 'PRODUCTION' 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                            : tx.type === 'IMPORT'
                              ? 'bg-teal-50 text-teal-600 border-teal-100'
                              : tx.type === 'SHIPMENT' || tx.type === 'EXPORT'
                                ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                : tx.type === 'CONSUMPTION'
                                  ? 'bg-amber-50 text-amber-600 border-amber-100'
                                  : 'bg-slate-50 text-slate-600 border-slate-100'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-700">{product?.sku}</div>
                        <div className="text-[10px] text-slate-400">{product?.size} {product?.spec}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-sm font-medium text-slate-600">{tx.reference || 'Stock Adjust'}</div>
                        <div className="text-[10px] text-slate-400">{tx.reason}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isConsumption && tx.metadata ? (
                          <>
                            <div className={`text-sm font-black ${isFullConsumption ? 'text-rose-600' : 'text-amber-600'}`}>
                              {isFullConsumption ? 'FULLY USED' : `Used: ${tx.metadata.usedAmount?.toFixed(2)}`} 
                              {!isFullConsumption && <span className="text-[10px] font-bold uppercase ml-1">{tx.metadata.unit}</span>}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">
                              {isFullConsumption ? 'Inventory Cleared' : `New Weight: ${tx.metadata.newWeight?.toFixed(2)} ${tx.metadata.unit}`}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className={`text-sm font-black ${isIncoming ? 'text-emerald-600' : 'text-slate-900'}`}>
                              {isIncoming ? '+' : '-'}{totalCases.toFixed(1)} <span className="text-[10px] font-bold opacity-60">CS</span>
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">
                              ({totalPallets.toFixed(2)} PLT)
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
