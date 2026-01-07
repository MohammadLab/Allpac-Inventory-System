
import { Product, StockSummary } from '../types';
import { createClient } from '@supabase/supabase-js';

// --- ALLPAC PROJECT DEFAULTS ---
const ALLPAC_DEFAULT_URL = 'https://aariqooznbumbcmbputy.supabase.co';
const ALLPAC_DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhcmlxb296bmJ1bWJjbWJwdXR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3Mzc0MjMsImV4cCI6MjA4MzMxMzQyM30.DmLK4xX9YqjoW5l1prx1qLlSzKqVAJdSXGJpnvDFzwE';

export const calculateStockBreakdown = (totalPcs: number, product: Product): StockSummary => {
  const pcsPerPallet = product.caseQty * product.palletQty;
  const pallets = Math.floor(totalPcs / pcsPerPallet);
  const remainingPcsAfterPallets = totalPcs % pcsPerPallet;
  const cases = Math.floor(remainingPcsAfterPallets / product.caseQty);
  const pieces = remainingPcsAfterPallets % product.caseQty;
  return { pallets, cases, pieces };
};

export const unitsToPcs = (pallets: number, cases: number, pieces: number, product: Product): number => {
  const pcsFromPallets = pallets * (product.caseQty * product.palletQty);
  const pcsFromCases = cases * product.caseQty;
  return pcsFromPallets + pcsFromCases + pieces;
};

const DB_NAME = 'AllpacInventoryDBv3'; 
const DB_VERSION = 1;

export const persistence = {
  db: null as IDBDatabase | null,
  supabase: null as any | null,
  isInitialized: false,

  async init(onRemoteUpdate?: (key: string, data: any) => void): Promise<void> {
    if (this.isInitialized) return;

    const cloudConfig = this.getCloudConfig();
    
    if (cloudConfig.url && cloudConfig.key) {
      try {
        const client = createClient(cloudConfig.url, cloudConfig.key, {
          auth: { persistSession: false, autoRefreshToken: false }
        });
        
        if (client) {
          this.supabase = client;
          
          if (onRemoteUpdate) {
            this.supabase
              .channel('allpac-realtime')
              .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'allpac_sync' }, (payload: any) => {
                if (payload?.new?.key_id && payload?.new?.content) {
                  onRemoteUpdate(payload.new.key_id, payload.new.content);
                }
              })
              .subscribe();
          }
        }
      } catch (err) {
        console.warn('Cloud sync error during init:', err);
        this.supabase = null;
      }
    }

    return new Promise((resolve) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains('data')) {
            db.createObjectStore('data');
          }
        };
        request.onsuccess = (event) => {
          this.db = (event.target as IDBOpenDBRequest).result;
          this.isInitialized = true;
          resolve();
        };
        request.onerror = () => {
          this.isInitialized = true;
          resolve();
        };
      } catch (e) {
        this.isInitialized = true;
        resolve();
      }
    });
  },

  getCloudConfig() {
    try {
      const saved = localStorage.getItem('allpac_cloud_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.url && parsed.key) return parsed;
      }
      return { url: ALLPAC_DEFAULT_URL, key: ALLPAC_DEFAULT_KEY };
    } catch {
      return { url: ALLPAC_DEFAULT_URL, key: ALLPAC_DEFAULT_KEY };
    }
  },

  setCloudConfig(url: string, key: string) {
    localStorage.setItem('allpac_cloud_config', JSON.stringify({ 
      url: url.trim(), 
      key: key.trim() 
    }));
    window.location.reload();
  },

  async clearAllData(): Promise<void> {
    // 1. Clear Supabase Remote Table (Exclude 'products')
    if (this.supabase) {
      const keysToClear = ['inventory', 'workOrders', 'transactions', 'filmRolls'];
      try {
        await this.supabase
          .from('allpac_sync')
          .delete()
          .in('key_id', keysToClear);
      } catch (err) {
        console.error("Failed to clear remote operational data", err);
      }
    }

    // 2. Clear Local IndexedDB (Selective)
    if (this.db) {
      return new Promise((resolve) => {
        const transaction = this.db!.transaction(['data'], 'readwrite');
        const store = transaction.objectStore('data');
        
        // We delete specific keys instead of clear() to preserve the products catalog
        const keysToClear = ['inventory', 'workOrders', 'transactions', 'filmRolls'];
        let completed = 0;

        keysToClear.forEach(key => {
          const req = store.delete(key);
          req.onsuccess = () => {
            completed++;
            if (completed === keysToClear.length) {
              window.location.reload();
              resolve();
            }
          };
          req.onerror = () => {
            completed++;
            if (completed === keysToClear.length) {
              window.location.reload();
              resolve();
            }
          };
        });
      });
    } else {
      window.location.reload();
    }
  },

  async save(key: string, data: any): Promise<void> {
    if (!this.isInitialized) await this.init();
    await this.saveLocal(key, data);

    if (this.supabase) {
      try {
        await this.supabase.from('allpac_sync').upsert({ 
          key_id: key, 
          content: data,
          updated_at: new Date().toISOString() 
        }, { onConflict: 'key_id' });
      } catch (err) {
        console.warn(`Sync failed for ${key}`);
      }
    }
  },

  async load(key: string): Promise<any> {
    if (!this.isInitialized) await this.init();

    if (this.supabase && navigator.onLine) {
      try {
        const { data, error } = await this.supabase
          .from('allpac_sync')
          .select('content')
          .eq('key_id', key)
          .maybeSingle();
        
        if (data && !error) {
          await this.saveLocal(key, data.content);
          return data.content;
        }
      } catch (err) {
        console.warn(`Cloud load failed for ${key}`);
      }
    }

    return this.loadLocal(key);
  },

  async saveLocal(key: string, data: any): Promise<void> {
    if (!this.db) return;
    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['data'], 'readwrite');
        const store = transaction.objectStore('data');
        const request = store.put(data, key);
        request.onsuccess = () => resolve();
        request.onerror = () => resolve();
      } catch (e) {
        resolve();
      }
    });
  },

  async loadLocal(key: string): Promise<any> {
    if (!this.db) return null;
    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['data'], 'readonly');
        const store = transaction.objectStore('data');
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }
};
