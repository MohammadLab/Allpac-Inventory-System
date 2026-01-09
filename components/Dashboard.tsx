
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Product, InventoryItem, WorkOrder, WorkOrderStatus, Machine } from '../types';
import { calculateStockBreakdown } from '../services/inventoryService';
// Props for the Dashboard Component
interface DashboardProps {
  products: Product[];
  inventory: InventoryItem[];
  workOrders: WorkOrder[];
  machines: Machine[];
  onNavigateToLowStock: () => void;
  onNavigateToWorkOrders: () => void;
  onNavigateToProduct: (productId: string) => void;
}

// Dashboard component displaying key metrics and inventory chart
const Dashboard: React.FC<DashboardProps> = ({ 
  products, 
  inventory, 
  workOrders, 
  machines,
  onNavigateToLowStock, 
  onNavigateToWorkOrders,
  onNavigateToProduct
}) => {
  const chartData = useMemo(() => {
    return inventory.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return null;
      const breakdown = calculateStockBreakdown(item.currentStockPcs, product);
      return {
        id: product.id,
        name: product.sku,
        pallets: breakdown.pallets,
        status: item.currentStockPcs < item.safetyStockPcs ? 'Low' : 'OK'
      };
    }).filter(Boolean);
  }, [inventory, products]);


  // Calculate key statistics
  const stats = useMemo(() => {
    const totalPallets = inventory.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return sum;
      return sum + calculateStockBreakdown(item.currentStockPcs, product).pallets;
    }, 0);

    const lowStockCount = inventory.filter(item => item.currentStockPcs < item.safetyStockPcs).length;
    
    const runningMachineIds = new Set(
      workOrders
        .filter(wo => wo.status === WorkOrderStatus.RUNNING)
        .map(wo => wo.machineId)
    );
    const activeLinesCount = runningMachineIds.size;
    const totalLinesCount = machines.length;

    return { totalPallets, lowStockCount, activeLinesCount, totalLinesCount };
  }, [inventory, products, workOrders, machines]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500 font-medium">Total Pallets on Hand</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalPallets}</p>
          <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <span>Stable Warehouse</span>
          </div>
        </div>
        
        <button 
          onClick={onNavigateToLowStock}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-left hover:border-rose-300 transition-colors group relative overflow-hidden"
        >
          <div className="relative z-10">
            <p className="text-sm text-slate-500 font-medium">Low Stock Items</p>
            <p className={`text-3xl font-bold mt-1 ${stats.lowStockCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {stats.lowStockCount}
            </p>
            <p className="mt-2 text-xs text-slate-400 group-hover:text-rose-500 transition-colors">
              {stats.lowStockCount > 0 ? 'Click to view and replenish →' : 'All levels healthy'}
            </p>
          </div>
          {stats.lowStockCount > 0 && (
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-12 h-12 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          )}
        </button>

        <button 
          onClick={onNavigateToWorkOrders}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-left hover:border-blue-300 transition-colors group relative overflow-hidden"
        >
          <div className="relative z-10">
            <p className="text-sm text-slate-500 font-medium">Active Production Lines</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-slate-900 mt-1">{stats.activeLinesCount}</p>
              <p className="text-lg font-bold text-slate-300">/ {stats.totalLinesCount}</p>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${stats.activeLinesCount > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
              <span className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors">
                {stats.activeLinesCount > 0 ? 'Production in progress' : 'Floor is idle'}
              </span>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">Inventory Levels by Pallet <span className="text-xs font-normal text-slate-400 ml-2">(Click bars to navigate)</span></h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%"> 
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: '#f8fafc' }}
              />  
              <Bar
                dataKey="pallets"
                radius={[4, 4, 0, 0]}
                style={{ cursor: 'pointer' }}
                onClick={(data) => {  
                  if (data && data.id) onNavigateToProduct(data.id);
                }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry?.status === 'Low' ? '#f43f5e' : '#3b82f6'}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
