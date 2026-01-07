
import React, { useState, useMemo } from 'react';
import { FilmRoll, Product, Category } from '../types';

interface FilmRollManagerProps {
  rolls: FilmRoll[];
  products: Product[];
  onAddRoll: (roll: Partial<FilmRoll>) => void;
  onUpdateRoll: (id: string, updates: Partial<FilmRoll>, isCorrection?: boolean) => void;
  onDeleteRoll: (id: string) => void;
  onMarkUsed: (id: string) => void;
}

const FilmRollManager: React.FC<FilmRollManagerProps> = ({ rolls, products, onAddRoll, onUpdateRoll, onDeleteRoll, onMarkUsed }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'partial' | 'edit'>('add');
  const [editingRoll, setEditingRoll] = useState<FilmRoll | null>(null);
  const [weight, setWeight] = useState<string>('');
  const [unit, setUnit] = useState<'KG' | 'LB'>('KG');

  const petProduct = useMemo(() => 
    products.find(p => p.category === Category.PET_FILM || p.sku.includes('FILM')), 
    [products]
  );
  
  const productId = petProduct?.id || '';

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^[0-9]*\.?[0-9]*$/.test(val)) {
      setWeight(val);
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingRoll(null);
    setWeight('');
    setUnit('KG');
    setIsModalOpen(true);
  };

  const openPartialModal = (roll: FilmRoll) => {
    setModalMode('partial');
    setEditingRoll(roll);
    setWeight(roll.weightKg.toString());
    setUnit('KG');
    setIsModalOpen(true);
  };

  const openEditModal = (roll: FilmRoll) => {
    setModalMode('edit');
    setEditingRoll(roll);
    setWeight(roll.weightKg.toString());
    setUnit('KG');
    setIsModalOpen(true);
  };

  const currentWeightKg = useMemo(() => {
    if (unit === 'LB') {
      return (parseFloat(weight) || 0) / 2.20462;
    }
    return parseFloat(weight) || 0;
  }, [weight, unit]);

  const isWeightHigher = useMemo(() => {
    if (modalMode === 'partial' && editingRoll) {
      return currentWeightKg > editingRoll.weightKg + 0.001; // Tiny tolerance for float math
    }
    return false;
  }, [modalMode, editingRoll, currentWeightKg]);

  const handleSave = () => {
    const rawWeight = parseFloat(weight);
    if (isNaN(rawWeight)) return;

    const weightKg = unit === 'LB' ? rawWeight / 2.20462 : rawWeight;

    if (modalMode === 'edit' && editingRoll) {
      onUpdateRoll(editingRoll.id, { weightKg }, true);
    } else if (modalMode === 'partial' && editingRoll) {
      // If weight didn't change, just close the modal (no log)
      if (Math.abs(weightKg - editingRoll.weightKg) < 0.001) {
        setIsModalOpen(false);
        return;
      }
      onUpdateRoll(editingRoll.id, { weightKg }, false);
    } else if (modalMode === 'add') {
      if (!productId) {
         alert("Critical: No PET Film Product Master found in Catalog.");
         return;
      }
      onAddRoll({
        productId,
        weightKg,
        zone: 'Warehouse', 
        timestamp: new Date().toISOString()
      });
    }

    setWeight('');
    setIsModalOpen(false);
  };

  const kgToLb = (kg: number) => (kg * 2.20462).toFixed(2);
  const lbToKg = (lb: number) => (lb / 2.20462).toFixed(2);

  const isSaveDisabled = !weight || 
                         isNaN(parseFloat(weight)) || 
                         parseFloat(weight) < 0 || 
                         isWeightHigher ||
                         (modalMode === 'add' && !productId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">PET Film Management</h3>
          <p className="text-sm text-slate-500 font-medium">Track raw master rolls by weight</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all flex items-center gap-2 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Receive Roll
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">ID / Date</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Type</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Net Weight</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rolls.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-slate-400 font-bold italic">No active master rolls found</td>
                </tr>
              ) : (
                rolls.map((roll) => {
                  const product = products.find(p => p.id === roll.productId);
                  const isUsed = roll.status === 'used';
                  return (
                    <tr key={roll.id} className={`transition-all duration-300 ${isUsed ? 'bg-emerald-50/50 text-slate-400 opacity-70' : 'hover:bg-slate-50/50'}`}>
                      <td className="px-6 py-5">
                        <div className={`text-sm font-black tracking-tight ${isUsed ? 'text-slate-400' : 'text-slate-900'}`}>#{roll.id.slice(-6).toUpperCase()}</div>
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                          {new Date(roll.timestamp).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className={`text-sm font-bold ${isUsed ? 'text-emerald-600/60' : 'text-indigo-600'}`}>{product?.sku || 'PET MASTER'}</div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className={`text-lg font-black tracking-tighter ${isUsed ? 'text-slate-400 line-through decoration-2 decoration-emerald-500/30' : 'text-slate-900'}`}>
                          {roll.weightKg.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[10px] font-black text-slate-400 ml-1">KG</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          {!isUsed && (
                            <>
                              <button onClick={() => openEditModal(roll)} className="p-2 text-slate-300 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-100"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                              <button onClick={() => openPartialModal(roll)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 transition-all rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm">Used Partial</button>
                              <button onClick={() => onMarkUsed(roll.id)} className="p-2 text-slate-300 hover:text-emerald-600 transition-colors rounded-lg hover:bg-emerald-50"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></button>
                            </>
                          )}
                          <button onClick={() => onDeleteRoll(roll.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors rounded-lg hover:bg-rose-50"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-[100] backdrop-blur-md p-4 animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl p-10 animate-in zoom-in slide-in-from-bottom-4 duration-300" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-black text-slate-900 mb-8 text-center tracking-tight">
              {modalMode === 'edit' ? 'Edit Roll Weight' : modalMode === 'partial' ? 'Partial Consumption' : 'Receive New Master Roll'}
            </h3>
            
            <div className="space-y-8">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase mb-3 tracking-[0.15em] ml-1">
                  {modalMode === 'partial' ? 'Remaining Weight' : 'Current Weight'}
                </label>
                <div className="relative group">
                  <input type="text" inputMode="decimal" placeholder="0.00" autoFocus value={weight} onChange={handleWeightChange} className={`w-full bg-slate-50 border-2 rounded-[2rem] px-8 py-6 text-4xl font-black outline-none placeholder:text-slate-200 transition-all shadow-inner text-center ${isWeightHigher ? 'border-rose-300 text-rose-600' : 'border-slate-100 text-slate-800 focus:border-indigo-200'}`} />
                  <div className="flex bg-slate-100 p-1 rounded-full mt-4 justify-center w-max mx-auto">
                    <button onClick={() => setUnit('KG')} className={`px-8 py-2.5 rounded-full text-xs font-black tracking-widest transition-all ${unit === 'KG' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}>KG</button>
                    <button onClick={() => setUnit('LB')} className={`px-8 py-2.5 rounded-full text-xs font-black tracking-widest transition-all ${unit === 'LB' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}>LB</button>
                  </div>
                </div>
                
                {isWeightHigher && (
                  <p className="mt-4 text-[10px] font-bold text-rose-500 text-center uppercase tracking-widest">Error: New weight cannot be higher than {editingRoll?.weightKg.toFixed(2)} KG</p>
                )}

                {weight && !isWeightHigher && (
                  <div className="mt-6 flex flex-col items-center gap-1">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.25em]">{unit === 'KG' ? `${kgToLb(parseFloat(weight))} LB TOTAL` : `${lbToKg(parseFloat(weight))} KG TOTAL`}</p>
                  </div>
                )}
              </div>

              <div className="bg-indigo-50/40 p-6 rounded-3xl border border-indigo-100/50 flex flex-col items-center">
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1.5">SKU ATTACHED</span>
                <p className="text-base font-black text-slate-700 tracking-tight text-center">{petProduct?.sku || 'UNKNOWN MASTER'}</p>
              </div>
            </div>

            <div className="mt-10 flex gap-4">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-5 border-2 border-slate-100 text-slate-400 font-black rounded-[1.5rem] hover:bg-slate-50 transition-all uppercase text-[10px] tracking-[0.2em]">Cancel</button>
              <button disabled={isSaveDisabled} onClick={handleSave} className={`flex-1 px-4 py-5 text-white font-black rounded-[1.5rem] shadow-2xl transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 ${isSaveDisabled ? 'bg-slate-200 cursor-not-allowed shadow-none' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30'}`}>
                {modalMode === 'edit' ? 'Save Correction' : modalMode === 'partial' ? 'Log Consumption' : 'Stock Roll'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilmRollManager;
