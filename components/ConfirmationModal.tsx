
import React from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Permanent Deletion", 
  message = "This will get permanently be deleted and u cant get it back. Do you want to proceed?" 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[200] backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in slide-in-from-bottom-4 duration-300">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-rose-50/50">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        
        <h3 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tight">{title}</h3>
        <p className="text-sm font-bold text-slate-400 leading-relaxed mb-10 px-2">{message}</p>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => { onConfirm(); onClose(); }} 
            className="w-full py-5 bg-rose-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-rose-500/30 hover:bg-rose-700 active:scale-95 transition-all"
          >
            Yes, Permanently Delete
          </button>
          <button 
            onClick={onClose} 
            className="w-full py-5 bg-slate-100 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] hover:bg-slate-200 active:scale-95 transition-all"
          >
            No, Keep It
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
