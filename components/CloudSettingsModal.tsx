
import React, { useState } from 'react';

interface CloudSettingsModalProps {
  onClose: () => void;
  currentConfig: { url: string; key: string };
  onSave: (url: string, key: string) => void;
}

const CloudSettingsModal: React.FC<CloudSettingsModalProps> = ({ onClose, currentConfig, onSave }) => {
  const [url, setUrl] = useState(currentConfig.url);
  const [key, setKey] = useState(currentConfig.key);

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-[70] backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-900">Cloud Sync (Allpac)</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-sm text-slate-500 mb-6">
          System is configured to sync automatically with the Allpac master database. Credentials below are pre-filled for your project.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">Project URL</label>
            <input 
              type="text" 
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-wider">API Access Key</label>
            <textarea 
              rows={3}
              value={key}
              onChange={e => setKey(e.target.value)}
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-500 outline-none text-xs break-all"
            />
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <button 
            onClick={() => onSave(url, key)}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
          >
            Update Project Keys
          </button>
          <button 
            onClick={onClose}
            className="w-full bg-white border border-slate-200 text-slate-500 font-bold py-3 rounded-xl hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CloudSettingsModal;
