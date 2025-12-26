// Storage keys
export const STORAGE_KEYS = {
  INVENTORY: 'bloodBankInventory',
  AUDIT_LOGS: 'auditLogs',
  SETTINGS: 'bloodBankSettings',
  DONORS: 'bloodDonors',
  REQUESTS: 'bloodRequests'
};

// Base storage operations
const storage = {
  get: (key, defaultValue = []) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error(`Error getting data from localStorage for key ${key}:`, error);
      return defaultValue;
    }
  },
  
  set: (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error saving data to localStorage for key ${key}:`, error);
      return false;
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing data from localStorage for key ${key}:`, error);
      return false;
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }
};

// Generate a unique ID
const generateId = (prefix = '') => {
  return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Inventory Operations
export const inventoryStorage = {
  getAll: () => storage.get(STORAGE_KEYS.INVENTORY, []),
  
  getById: (id) => {
    const items = storage.get(STORAGE_KEYS.INVENTORY, []);
    return items.find(item => item.id === id) || null;
  },
  
  add: (item) => {
    const items = storage.get(STORAGE_KEYS.INVENTORY, []);
    const newItem = {
      ...item,
      id: item.id || generateId('inv-'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    storage.set(STORAGE_KEYS.INVENTORY, [...items, newItem]);
    return newItem;
  },
  
  update: (id, updates) => {
    const items = storage.get(STORAGE_KEYS.INVENTORY, []);
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) return null;
    
    const updatedItem = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    const updatedItems = [...items];
    updatedItems[index] = updatedItem;
    storage.set(STORAGE_KEYS.INVENTORY, updatedItems);
    return updatedItem;
  },
  
  delete: (id) => {
    const items = storage.get(STORAGE_KEYS.INVENTORY, []);
    const updatedItems = items.filter(item => item.id !== id);
    storage.set(STORAGE_KEYS.INVENTORY, updatedItems);
    return true;
  },
  
  search: (query) => {
    const items = storage.get(STORAGE_KEYS.INVENTORY, []);
    const searchTerm = query.toLowerCase();
    return items.filter(item => 
      item.bloodType?.toLowerCase().includes(searchTerm) ||
      item.location?.toLowerCase().includes(searchTerm) ||
      item.status?.toLowerCase().includes(searchTerm)
    );
  }
};

// Audit Logs Operations
export const auditLogsStorage = {
  getAll: () => storage.get(STORAGE_KEYS.AUDIT_LOGS, []),
  
  add: (log) => {
    const logs = storage.get(STORAGE_KEYS.AUDIT_LOGS, []);
    const newLog = {
      ...log,
      id: log.id || generateId('log-'),
      timestamp: log.timestamp || new Date().toISOString()
    };
    storage.set(STORAGE_KEYS.AUDIT_LOGS, [newLog, ...logs]);
    return newLog;
  },
  
  logAction: (action, details, userId = 'system') => {
    return auditLogsStorage.add({
      action,
      details,
      userId,
      timestamp: new Date().toISOString()
    });
  }
};

// Donors Operations
export const donorsStorage = {
  getAll: () => storage.get(STORAGE_KEYS.DONORS, []),
  
  add: (donor) => {
    const donors = storage.get(STORAGE_KEYS.DONORS, []);
    const newDonor = {
      ...donor,
      id: donor.id || generateId('donor-'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    storage.set(STORAGE_KEYS.DONORS, [...donors, newDonor]);
    return newDonor;
  },
  
  update: (id, updates) => {
    const donors = storage.get(STORAGE_KEYS.DONORS, []);
    const index = donors.findIndex(donor => donor.id === id);
    
    if (index === -1) return null;
    
    const updatedDonor = {
      ...donors[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    const updatedDonors = [...donors];
    updatedDonors[index] = updatedDonor;
    storage.set(STORAGE_KEYS.DONORS, updatedDonors);
    return updatedDonor;
  },
  
  delete: (id) => {
    const donors = storage.get(STORAGE_KEYS.DONORS, []);
    const updatedDonors = donors.filter(donor => donor.id !== id);
    storage.set(STORAGE_KEYS.DONORS, updatedDonors);
    return true;
  }
};

// Blood Requests Operations
export const requestsStorage = {
  getAll: () => storage.get(STORAGE_KEYS.REQUESTS, []),
  
  add: (request) => {
    const requests = storage.get(STORAGE_KEYS.REQUESTS, []);
    const newRequest = {
      ...request,
      id: request.id || generateId('req-'),
      status: request.status || 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    storage.set(STORAGE_KEYS.REQUESTS, [...requests, newRequest]);
    return newRequest;
  },
  
  update: (id, updates) => {
    const requests = storage.get(STORAGE_KEYS.REQUESTS, []);
    const index = requests.findIndex(req => req.id === id);
    
    if (index === -1) return null;
    
    const updatedRequest = {
      ...requests[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    const updatedRequests = [...requests];
    updatedRequests[index] = updatedRequest;
    storage.set(STORAGE_KEYS.REQUESTS, updatedRequests);
    return updatedRequest;
  },
  
  delete: (id) => {
    const requests = storage.get(STORAGE_KEYS.REQUESTS, []);
    const updatedRequests = requests.filter(req => req.id !== id);
    storage.set(STORAGE_KEYS.REQUESTS, updatedRequests);
    return true;
  }
};

// Settings Operations
export const settingsStorage = {
  getAll: () => storage.get(STORAGE_KEYS.SETTINGS, {}),
  
  get: (key, defaultValue = null) => {
    const settings = storage.get(STORAGE_KEYS.SETTINGS, {});
    return key in settings ? settings[key] : defaultValue;
  },
  
  set: (key, value) => {
    const settings = storage.get(STORAGE_KEYS.SETTINGS, {});
    settings[key] = value;
    storage.set(STORAGE_KEYS.SETTINGS, settings);
    return true;
  },
  
  reset: () => {
    storage.set(STORAGE_KEYS.SETTINGS, {});
    return true;
  }
};

// Initialize default data if storage is empty
const initializeStorage = () => {
  // Initialize inventory if empty
  if (storage.get(STORAGE_KEYS.INVENTORY, null) === null) {
    const defaultInventory = [
      {
        id: generateId('inv-'),
        bloodType: 'A+',
        quantity: 15,
        status: 'in_stock',
        location: 'Main Blood Bank',
        criticalLevel: 10,
        notes: 'Default inventory item',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: generateId('inv-'),
        bloodType: 'B+',
        quantity: 8,
        status: 'low_stock',
        location: 'Main Blood Bank',
        criticalLevel: 10,
        notes: 'Low stock item',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: generateId('inv-'),
        bloodType: 'O+',
        quantity: 0,
        status: 'out_of_stock',
        location: 'Main Blood Bank',
        criticalLevel: 10,
        notes: 'Out of stock item',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    storage.set(STORAGE_KEYS.INVENTORY, defaultInventory);
  }
  
  // Initialize other storages if empty
  if (storage.get(STORAGE_KEYS.AUDIT_LOGS, null) === null) {
    storage.set(STORAGE_KEYS.AUDIT_LOGS, []);
  }
  
  if (storage.get(STORAGE_KEYS.DONORS, null) === null) {
    storage.set(STORAGE_KEYS.DONORS, []);
  }
  
  if (storage.get(STORAGE_KEYS.REQUESTS, null) === null) {
    storage.set(STORAGE_KEYS.REQUESTS, []);
  }
  
  if (storage.get(STORAGE_KEYS.SETTINGS, null) === null) {
    storage.set(STORAGE_KEYS.SETTINGS, {
      theme: 'light',
      notifications: true,
      language: 'en',
      itemsPerPage: 10
    });
  }
};

// Initialize storage when module is loaded
initializeStorage();

// Export all storage functions
const storageUtils = {
  storage,
  inventory: inventoryStorage,
  auditLogs: auditLogsStorage,
  donors: donorsStorage,
  requests: requestsStorage,
  settings: settingsStorage,
  STORAGE_KEYS
};
// Export the object
export default storageUtils;
