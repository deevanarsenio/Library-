/**
 * WatermelonDB / Reactive Local-First Cache Adapter
 * Synchronizes local state with the backend server and maintains offline resilience.
 */

class WatermelonSyncStore {
  constructor() {
    this.cacheKey = 'lib_watermelon_sync_cache';
    this.listeners = new Set();
  }

  saveLocal(key, data) {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getLocalStore();
      current[key] = {
        data,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(this.cacheKey, JSON.stringify(current));
      this.notify(key, data);
    } catch (e) {
      console.warn('LocalStorage error in Watermelon store:', e);
    }
  }

  getLocal(key) {
    if (typeof window === 'undefined') return null;
    try {
      const current = this.getLocalStore();
      return current[key] ? current[key].data : null;
    } catch (e) {
      return null;
    }
  }

  getLocalStore() {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(this.cacheKey);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify(key, data) {
    this.listeners.forEach((listener) => {
      try {
        listener(key, data);
      } catch (err) {
        console.error('Listener error in WatermelonSyncStore:', err);
      }
    });
  }
}

export const syncStore = new WatermelonSyncStore();
export default syncStore;
