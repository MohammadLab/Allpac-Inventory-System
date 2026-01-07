
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import StockAdjustmentModal from './components/StockAdjustmentModal';
import ShippingModal from './components/ShippingModal';
import ImportModal from './components/ImportModal';
import WorkOrderManager from './components/WorkOrderManager';
import NewWorkOrderModal from './components/NewWorkOrderModal';
import ActivityLog from './components/ActivityLog';
import ProductModal from './components/ProductModal';
import CloudSettingsModal from './components/CloudSettingsModal';
import FilmRollManager from './components/FilmRollManager';
import ConfirmationModal from './components/ConfirmationModal';
import AdminDeleteModal from './components/AdminDeleteModal';
import { Product, InventoryItem, Category, WorkOrder, WorkOrderStatus, InventoryTransaction, FilmRoll } from './types';
import { PRODUCTS, INITIAL_INVENTORY_PCS, MACHINES } from './constants';
import { persistence } from './services/inventoryService';

const ADMIN_PASSWORD = '938271';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isInitializing, setIsInitializing] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [filmRolls, setFilmRolls] = useState<FilmRoll[]>([]);
  
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [shippingProductId, setShippingProductId] = useState<string | null>(null);
  const [importingProductId, setImportingProductId] = useState<string | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [editingCatalogProduct, setEditingCatalogProduct] = useState<Product | null>(null);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetPassword, setResetPassword] = useState('');

  // Confirmation Modal State (Standard)
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    onConfirm: () => void;
    title: string;
    message: string;
  }>({
    isOpen: false,
    onConfirm: () => {},
    title: "",
    message: ""
  });

  // Admin Deletion State (Protected)
  const [adminDeleteState, setAdminDeleteState] = useState<{
    isOpen: boolean;
    productId: string | null;
  }>({
    isOpen: false,
    productId: null
  });
  
  const handleRemoteUpdate = (key: string, data: any) => {
    if (!data) return;
    switch (key) {
      case 'inventory': setInventory(data); break;
      case 'workOrders': setWorkOrders(data); break;
      case 'transactions': setTransactions(data); break;
      case 'products': setProducts(data); break;
      case 'filmRolls': setFilmRolls(data); break;
    }
  };

  useEffect(() => {
    const initData = async () => {
      try {
        await persistence.init(handleRemoteUpdate);
        const [savedProducts, savedInv, savedOrders, savedTransactions, savedRolls] = await Promise.all([
          persistence.load('products'),
          persistence.load('inventory'),
          persistence.load('workOrders'),
          persistence.load('transactions'),
          persistence.load('filmRolls')
        ]);
        
        const currentProducts = savedProducts || PRODUCTS;
        setProducts(currentProducts);

        if (!savedInv) {
          const freshInventory: InventoryItem[] = currentProducts.map((p: Product) => ({
            productId: p.id,
            currentStockPcs: 0,
            safetyStockPcs: 0, 
            location: 'Warehouse',
            lastUpdated: new Date().toISOString()
          }));
          setInventory(freshInventory);
          await persistence.save('inventory', freshInventory);
        } else {
          setInventory(savedInv);
        }

        if (savedOrders) setWorkOrders(savedOrders);
        if (savedTransactions) setTransactions(savedTransactions);
        if (savedRolls) setFilmRolls(savedRolls);
      } catch (err) {
        console.error("Critical initialization failure", err);
        setProducts(PRODUCTS);
      } finally {
        setIsInitializing(false);
      }
    };
    initData();
  }, []);

  const handleMasterClear = async () => {
    if (resetPassword === ADMIN_PASSWORD) {
      try {
        setIsInitializing(true); 
        setIsResetModalOpen(false);
        setResetPassword('');
        
        // We preserve 'products' to maintain the user's catalog customizations
        setInventory([]);
        setWorkOrders([]);
        setTransactions([]);
        setFilmRolls([]);
        
        await persistence.clearAllData();
      } catch (err) {
        console.error("Master clear failed", err);
        alert("Reset failed. Please reload manually.");
        setIsInitializing(false);
      }
    } else {
      alert("Invalid Admin Password");
    }
  };

  const logTransaction = (tx: Partial<InventoryTransaction>) => {
    const newTx: InventoryTransaction = {
      id: `TX-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      productId: tx.productId!,
      type: tx.type!,
      amountPcs: tx.amountPcs!,
      timestamp: new Date().toISOString(),
      reason: tx.reason || '',
      reference: tx.reference || '',
      metadata: tx.metadata
    };
    setTransactions(prev => {
      const updated = [newTx, ...prev].slice(0, 1000);
      persistence.save('transactions', updated);
      return updated;
    });
  };

  const handleUpdateOrderStatus = (id: string, newStatus: WorkOrderStatus) => {
    setWorkOrders(prev => {
      const updated = prev.map(wo => {
        if (wo.id === id) {
          if (newStatus === WorkOrderStatus.COMPLETE && wo.status !== WorkOrderStatus.COMPLETE) {
            const product = products.find(p => p.id === wo.productId);
            if (product) {
              const amount = wo.quantityCases * product.caseQty;
              updateInventoryDirectly(wo.productId, amount);
              logTransaction({
                productId: wo.productId,
                type: 'PRODUCTION',
                amountPcs: amount,
                reason: 'Production Run Finished',
                reference: `WO #${wo.id.slice(-5).toUpperCase()}`
              });
            }
          }
          return { ...wo, status: newStatus };
        }
        return wo;
      });
      persistence.save('workOrders', updated);
      return updated;
    });
  };

  const openDeleteOrderConfirmation = (id: string) => {
    setConfirmState({
      isOpen: true,
      title: "Delete Work Order",
      message: "This will get permanently be deleted and u cant get it back. Do you want to proceed?",
      onConfirm: async () => {
        const updated = workOrders.filter(wo => wo.id !== id);
        setWorkOrders(updated);
        await persistence.save('workOrders', updated);
      }
    });
  };

  const openAdminProductDeletion = (id: string) => {
    setAdminDeleteState({
      isOpen: true,
      productId: id
    });
  };

  const executeProductDeletion = async () => {
    const id = adminDeleteState.productId;
    if (!id) return;

    const updatedProducts = products.filter(p => p.id !== id);
    setProducts(updatedProducts);
    await persistence.save('products', updatedProducts);

    const updatedInventory = inventory.filter(i => i.productId !== id);
    setInventory(updatedInventory);
    await persistence.save('inventory', updatedInventory);
    
    setAdminDeleteState({ isOpen: false, productId: null });
  };

  const openDeleteRollConfirmation = (id: string) => {
    setConfirmState({
      isOpen: true,
      title: "Delete Film Roll",
      message: "This will get permanently be deleted and u cant get it back. Do you want to proceed?",
      onConfirm: async () => {
        const updated = filmRolls.filter(r => r.id !== id);
        setFilmRolls(updated);
        await persistence.save('filmRolls', updated);
      }
    });
  };

  const updateInventoryDirectly = async (productId: string, amountPcs: number) => {
    setInventory(prev => {
      const updated = prev.map(item => 
        item.productId === productId 
          ? { ...item, currentStockPcs: item.currentStockPcs + amountPcs, lastUpdated: new Date().toISOString() }
          : item
      );
      persistence.save('inventory', updated);
      return updated;
    });
  };

  const handleAdjustStock = async (newTotalPcs: number) => {
    if (!editingProductId) return;
    const item = inventory.find(i => i.productId === editingProductId);
    const diff = newTotalPcs - (item?.currentStockPcs || 0);
    logTransaction({ productId: editingProductId, type: 'ADJUST', amountPcs: diff, reason: 'Manual Count Update', reference: 'ADMIN' });
    setInventory(prev => {
      const updated = prev.map(item => item.productId === editingProductId ? { ...item, currentStockPcs: newTotalPcs, lastUpdated: new Date().toISOString() } : item );
      persistence.save('inventory', updated);
      return updated;
    });
    setEditingProductId(null);
  };

  const handleShipItems = async (shippedPcs: number, reference: string) => {
    if (!shippingProductId) return;
    logTransaction({ productId: shippingProductId, type: 'EXPORT', amountPcs: -shippedPcs, reason: 'Outbound Export', reference });
    setInventory(prev => {
      const updated = prev.map(item => item.productId === shippingProductId ? { ...item, currentStockPcs: Math.max(0, item.currentStockPcs - shippedPcs), lastUpdated: new Date().toISOString() } : item );
      persistence.save('inventory', updated);
      return updated;
    });
    setShippingProductId(null);
  };

  const handleImportItems = async (importedPcs: number, reference: string) => {
    if (!importingProductId) return;
    logTransaction({ productId: importingProductId, type: 'IMPORT', amountPcs: importedPcs, reason: 'Inbound Import', reference });
    setInventory(prev => {
      const updated = prev.map(item => item.productId === importingProductId ? { ...item, currentStockPcs: item.currentStockPcs + importedPcs, lastUpdated: new Date().toISOString() } : item );
      persistence.save('inventory', updated);
      return updated;
    });
    setImportingProductId(null);
  };

  const handleAddFilmRoll = async (rollData: Partial<FilmRoll>) => {
    const newRoll: FilmRoll = {
      id: `ROLL-${Date.now()}`,
      productId: rollData.productId!,
      weightKg: rollData.weightKg!,
      zone: rollData.zone!,
      timestamp: rollData.timestamp!,
      status: 'active'
    };
    const updated = [newRoll, ...filmRolls];
    setFilmRolls(updated);
    await persistence.save('filmRolls', updated);
    logTransaction({
      productId: rollData.productId!,
      type: 'PRODUCTION',
      amountPcs: 0,
      reason: 'Received New Film Roll',
      reference: `Roll #${newRoll.id.slice(-6).toUpperCase()}`,
      metadata: { newWeight: rollData.weightKg, usedAmount: 0, unit: 'KG' }
    });
  };

  const handleUpdateFilmRoll = async (id: string, updates: Partial<FilmRoll>, isCorrection: boolean = false) => {
    const roll = filmRolls.find(r => r.id === id);
    if (!roll) return;
    
    if (!isCorrection && updates.weightKg !== undefined) {
      const usedAmount = roll.weightKg - updates.weightKg;
      if (Math.abs(usedAmount) < 0.001) return;

      logTransaction({
        productId: roll.productId,
        type: 'CONSUMPTION',
        amountPcs: 0, 
        reason: 'Partial Roll Usage',
        reference: `Roll #${id.slice(-6).toUpperCase()}`,
        metadata: { newWeight: updates.weightKg, usedAmount: usedAmount, unit: 'KG' }
      });
    }
    
    const updated = filmRolls.map(r => r.id === id ? { ...r, ...updates } : r);
    setFilmRolls(updated);
    await persistence.save('filmRolls', updated);
  };

  const handleMarkRollUsed = async (id: string) => {
    const roll = filmRolls.find(r => r.id === id);
    if (!roll) return;
    logTransaction({
      productId: roll.productId,
      type: 'CONSUMPTION',
      amountPcs: 0,
      reason: 'Full Roll Consumed',
      reference: `Roll #${id.slice(-6).toUpperCase()}`,
      metadata: { usedAmount: roll.weightKg, newWeight: 0, unit: 'KG' }
    });
    const updated = filmRolls.map(r => r.id === id ? { ...r, status: 'used' as const, weightKg: 0 } : r);
    setFilmRolls(updated);
    await persistence.save('filmRolls', updated);
  };

  if (isInitializing) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-white flex-col gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-bold tracking-widest text-blue-400 uppercase text-xs">Allpac Syncing...</p>
      </div>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      isCloudConnected={!!persistence.supabase} 
      onOpenCloudSettings={() => setIsCloudModalOpen(true)}
      onTriggerReset={() => setIsResetModalOpen(true)}
    >
      {activeTab === 'dashboard' && <Dashboard products={products} inventory={inventory} workOrders={workOrders} machines={MACHINES} onNavigateToLowStock={() => setActiveTab('inventory')} onNavigateToWorkOrders={() => setActiveTab('orders')} onNavigateToProduct={(id) => setActiveTab('inventory')} />}
      
      {activeTab === 'inventory' && (
        <section className="space-y-4">
          <div className="flex justify-between items-end border-b-2 border-slate-100 pb-2">
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-wider">Inventory Master List</h3>
              <p className="text-sm text-slate-500 italic">Tracking all finished goods and stock items</p>
            </div>
          </div>
          <InventoryTable 
            products={products} 
            inventory={inventory} 
            onAdjust={setEditingProductId} 
            onShip={setShippingProductId} 
            onImport={setImportingProductId}
          />
        </section>
      )}

      {activeTab === 'rolls' && <FilmRollManager rolls={filmRolls} products={products} onAddRoll={handleAddFilmRoll} onUpdateRoll={handleUpdateFilmRoll} onDeleteRoll={openDeleteRollConfirmation} onMarkUsed={handleMarkRollUsed} />}
      
      {activeTab === 'orders' && <WorkOrderManager workOrders={workOrders} products={products} machines={MACHINES} onUpdateStatus={handleUpdateOrderStatus} onDeleteOrder={openDeleteOrderConfirmation} onCreateNew={() => setIsCreatingOrder(true)} />}
      
      {activeTab === 'history' && <ActivityLog transactions={transactions} products={products} />}
      
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Master Catalog</h3>
              <p className="text-sm text-slate-500">Manage all product specifications and SKUs</p>
            </div>
            <button onClick={() => setIsCreatingProduct(true)} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-colors">Add SKU</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(p => (
              <div 
                key={p.id} 
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all group cursor-pointer relative" 
                onClick={() => setEditingCatalogProduct(p)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-slate-900">{p.sku}</h4>
                    <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">{p.category}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingCatalogProduct(p); }}
                      className="p-2 text-slate-400 hover:text-blue-500 transition-colors hover:bg-blue-50 rounded-lg"
                      title="Edit Product"
                    >
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); openAdminProductDeletion(p.id); }}
                      className="p-2 text-slate-400 hover:text-rose-500 transition-colors hover:bg-rose-50 rounded-lg"
                      title="Delete Product"
                    >
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-500 mb-4">{p.size} — {p.spec}</p>
                <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                   <span>{p.caseQty} Pcs/Cs</span>
                   <span>{p.palletQty} Cs/Plt</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      <ConfirmationModal 
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmState.onConfirm}
      />

      <AdminDeleteModal 
        isOpen={adminDeleteState.isOpen}
        title="Confirm SKU Purge"
        message="This will get permanently be deleted and u cant get it back. Do you want to proceed?"
        adminPassword={ADMIN_PASSWORD}
        onClose={() => setAdminDeleteState({ isOpen: false, productId: null })}
        onConfirm={executeProductDeletion}
      />

      {isResetModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-sm shadow-2xl p-8 text-center animate-in zoom-in duration-200">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">System Reset</h3>
            <p className="text-xs text-slate-500 mb-6 px-4">
              This will clear ALL stock counts, work orders, and activity logs. 
              <br/><strong>Note: The Product Catalog is preserved.</strong>
            </p>
            <input 
              type="password" 
              placeholder="Admin Password"
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              className="w-full bg-slate-100 border-2 border-slate-200 rounded-xl px-4 py-3 mb-6 focus:border-rose-300 outline-none text-center font-bold"
            />
            <div className="flex gap-3">
              <button onClick={() => { setIsResetModalOpen(false); setResetPassword(''); }} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl text-xs uppercase tracking-widest">Cancel</button>
              <button onClick={handleMasterClear} className="flex-1 px-4 py-3 bg-rose-600 text-white font-bold rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-rose-500/30">Wipe Data</button>
            </div>
          </div>
        </div>
      )}

      {isCloudModalOpen && <CloudSettingsModal onClose={() => setIsCloudModalOpen(false)} currentConfig={persistence.getCloudConfig()} onSave={(u, k) => persistence.setCloudConfig(u, k)} />}
      {editingProductId && <StockAdjustmentModal product={products.find(p => p.id === editingProductId)!} item={inventory.find(i => i.productId === editingProductId)!} onClose={() => setEditingProductId(null)} onSave={handleAdjustStock} />}
      {shippingProductId && <ShippingModal product={products.find(p => p.id === shippingProductId)!} item={inventory.find(i => i.productId === shippingProductId)!} onClose={() => setShippingProductId(null)} onShip={handleShipItems} />}
      {importingProductId && <ImportModal product={products.find(p => p.id === importingProductId)!} item={inventory.find(i => i.productId === importingProductId)!} onClose={() => setImportingProductId(null)} onImport={handleImportItems} />}
      {isCreatingOrder && <NewWorkOrderModal products={products} machines={MACHINES} inventory={inventory} onClose={() => setIsCreatingOrder(false)} onSubmit={(o) => { const newOrder: WorkOrder = { id: `WO-${Date.now()}`, ...o as any, status: WorkOrderStatus.PLANNED }; setWorkOrders(prev => { const updated = [newOrder, ...prev]; persistence.save('workOrders', updated); return updated; }); setIsCreatingOrder(false); }} />}
      {(isCreatingProduct || editingCatalogProduct) && <ProductModal product={editingCatalogProduct || undefined} onClose={() => { setIsCreatingProduct(false); setEditingCatalogProduct(null); }} onSave={async (p) => { 
        const isNew = !products.find(prod => prod.id === p.id);
        const updated = isNew ? [...products, p] : products.map(prod => prod.id === p.id ? p : prod);
        setProducts(updated);
        await persistence.save('products', updated);
        if (isNew) {
           const newInv = [...inventory, { productId: p.id, currentStockPcs: 0, safetyStockPcs: 0, location: 'Warehouse', lastUpdated: new Date().toISOString() }];
           setInventory(newInv);
           await persistence.save('inventory', newInv);
        }
        setIsCreatingProduct(false);
        setEditingCatalogProduct(null);
      }} />}
    </Layout>
  );
};

export default App;
