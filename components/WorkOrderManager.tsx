
import React, { useMemo } from 'react';
import { WorkOrder, Product, WorkOrderStatus, Machine } from '../types';

interface WorkOrderManagerProps {
  workOrders: WorkOrder[];
  products: Product[];
  machines: Machine[];
  onUpdateStatus: (id: string, status: WorkOrderStatus) => void;
  onDeleteOrder: (id: string) => void;
  onCreateNew: () => void;
}

const WorkOrderManager: React.FC<WorkOrderManagerProps> = ({ workOrders, products, machines, onUpdateStatus, onDeleteOrder, onCreateNew }) => {
  const sortedOrders = useMemo(() => {
    return [...workOrders].sort((a, b) => b.id.localeCompare(a.id));
  }, [workOrders]);

  const getStatusColor = (status: WorkOrderStatus) => {
    switch (status) {
      case WorkOrderStatus.PLANNED: return 'bg-slate-100 text-slate-600 border-slate-200';
      case WorkOrderStatus.RUNNING: return 'bg-blue-100 text-blue-700 border-blue-200';
      case WorkOrderStatus.COMPLETE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Production Queue</h3>
          <p className="text-sm text-slate-500">Manage active manufacturing runs</p>
        </div>
        <button 
          onClick={onCreateNew}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Work Order
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {sortedOrders.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-400 font-medium">Queue is currently empty</p>
          </div>
        ) : (
          sortedOrders.map((order) => {
            const product = products.find(p => p.id === order.productId);
            const machine = machines.find(m => m.id === order.machineId);
            
            return (
              <div key={order.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-6 group transition-colors hover:border-blue-300">
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-mono font-bold text-slate-400">#{order.id.slice(-5).toUpperCase()}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <h4 className="font-black text-blue-600 text-xs uppercase tracking-widest mb-1">{order.title || 'Untitled Batch'}</h4>
                  <h4 className="font-bold text-slate-900 text-lg">{product?.sku} — {product?.size} {product?.spec}</h4>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      {machine?.name || 'Unassigned'}
                    </div>
                    {order.startDate && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Starts: {new Date(order.startDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end md:w-80">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-900">{order.quantityCases}</span>
                      <span className="text-xs font-bold text-slate-400 ml-1">CS</span>
                    </div>
                    {order.status !== WorkOrderStatus.COMPLETE && (
                      <button 
                        type="button"
                        onClick={(e) => { 
                          e.preventDefault();
                          e.stopPropagation(); 
                          onDeleteOrder(order.id); 
                        }}
                        className="p-2 text-rose-500 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all border border-rose-100 shadow-sm group-hover:shadow-md"
                        title="Delete Permanently"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    )}
                  </div>
                  
                  <div className="flex gap-2 w-full">
                    {order.status === WorkOrderStatus.PLANNED && (
                      <button 
                        onClick={() => onUpdateStatus(order.id, WorkOrderStatus.RUNNING)}
                        className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                      >
                        Start Run
                      </button>
                    )}
                    {order.status === WorkOrderStatus.RUNNING && (
                      <>
                        <button 
                          onClick={() => onUpdateStatus(order.id, WorkOrderStatus.PLANNED)}
                          className="px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all"
                        >
                          Cancel Run
                        </button>
                        <button 
                          onClick={() => onUpdateStatus(order.id, WorkOrderStatus.COMPLETE)}
                          className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all"
                        >
                          Complete & Stock
                        </button>
                      </>
                    )}
                    {order.status === WorkOrderStatus.COMPLETE && (
                      <div className="flex-1 text-center py-2.5 text-xs font-bold text-emerald-500 border border-emerald-100 rounded-lg bg-emerald-50 flex items-center justify-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        Stocked
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default WorkOrderManager;
