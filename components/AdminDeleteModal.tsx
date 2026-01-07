
import React, { useState } from 'react';

interface AdminDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  adminPassword: string;
}

const AdminDeleteModal: React.FC<AdminDeleteModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message,
  adminPassword
}) => {
  const [password, setPassword] = useState('');
  
  if (!isOpen) return null;

  const isValid = password === adminPassword;

  const handleConfirm = () => {
    if (isValid) {
      onConfirm();
      setPassword('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[250] backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in slide-in-from-bottom-4 duration-300">
        <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-rose-50/50">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        
        <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">{title}</h3>
        <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-6">Admin Authorization Required</p>
        
        <p className="text-sm font-bold text-slate-400 leading-relaxed mb-8 px-2">{message}</p>
        
        <div className="space-y-4">
          <input 
            type="password"
            placeholder="Enter Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-100 border-2 border-slate-200 rounded-2xl px-6 py-4 text-center font-black text-xl tracking-widest outline-none focus:border-rose-300 focus:bg-white transition-all placeholder:text-slate-300 placeholder:text-sm placeholder:font-bold placeholder:tracking-normal"
          />

          <div className="flex flex-col gap-3 pt-4">
            <button 
              disabled={!isValid}
              onClick={handleConfirm} 
              className={`w-full py-5 font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 ${
                isValid 
                ? 'bg-rose-600 text-white shadow-rose-500/30 hover:bg-rose-700' 
                : 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed'
              }`}
            >
              Verify & Purge Item
            </button>
            <button 
              onClick={() => { setPassword(''); onClose(); }} 
              className="w-full py-5 bg-slate-100 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] hover:bg-slate-200 active:scale-95 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDeleteModal;
