import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  fetchCustomers, fetchInventory, fetchRepairs, fetchSales, fetchSettings, 
  fetchTechnicians, fetchWarranties, fetchMissingItems, fetchUsers,
  saveCustomer, saveInventoryItem, saveRepair, saveSale, saveSettings, 
  saveTechnician, saveWarranty, saveMissingItem, saveAppUser, deleteRecord 
} from '../lib/db';

export type RepairStatus = 'Diagnosing' | 'Waiting for Parts' | 'In Repair' | 'Ready' | 'Completed' | 'Not Fixed';
export type InventoryCategory = 'Screens' | 'Batteries' | 'Cameras' | 'Charging Ports' | 'ICs' | 'Phone Cases' | 'Chargers' | 'Headphones' | 'Screen Protectors' | 'Other';
export type UserRole = 'Admin' | 'Technician' | 'Sales' | 'Viewer';

export interface UserAccount {
  id: string;
  username: string;
  passwordHash: string; // Plain text for demo purposes
  role: UserRole;
  name: string;
  email: string;
  initials: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  buyPrice: number;
  sellPrice: number;
  supplier: string;
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface Repair {
  id: string;
  customerId: string;
  deviceType: string;
  deviceModel: string;
  serialNumber: string;
  technicianId: string;
  problem: string;
  status: RepairStatus;
  estimatedCost: number;
  finalCost: number;
  deliveryDate: string;
  notes: string;
  createdAt: string;
}

export interface SaleItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Sale {
  id: string;
  receiptNumber: string;
  customerId: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: string;
  date: string;
  createdAt: string;
}

export interface Warranty {
  id: string;
  repairId?: string;
  customerId: string;
  deviceType: string;
  deviceModel: string;
  serialNumber: string;
  technicianId: string;
  workDone: string;
  partsReplaced: string;
  days: number;
  startDate: string;
  endDate: string;
  status: string;
  notes: string;
  terms: string;
  customerSignature?: string;
}

export interface MissingItem {
  id: string;
  name: string;
  quantityNeeded: number;
  supplier: string;
  status: 'Pending' | 'Ordered' | 'Received';
  notes: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  time: string;
  read: boolean;
}

export interface Settings {
  shopName: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  logoUrl: string;
  currency: string;
  taxRate: number;
  invoicePrefix: string;
  warrantyPeriod: number;
  smsNotifications: boolean;
  whatsappNotifications: boolean;
}

interface AppContextType {
  isAuthenticated: boolean;
  login: (username: string, passwordHash: string) => boolean;
  logout: () => void;
  setCurrentUser: (user: UserAccount | null) => void;
  setIsAuthenticated: (auth: boolean) => void;
  currentUser: UserAccount | null;
  users: UserAccount[];
  customers: Customer[];
  inventory: InventoryItem[];
  technicians: Technician[];
  repairs: Repair[];
  sales: Sale[];
  warranties: Warranty[];
  missingItems: MissingItem[];
  notifications: Notification[];
  settings: Settings;
  addCustomer: (c: Customer) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addInventoryItem: (i: InventoryItem) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  addTechnician: (t: Technician) => void;
  updateTechnician: (id: string, updates: Partial<Technician>) => void;
  deleteTechnician: (id: string) => void;
  addRepair: (r: Repair) => void;
  updateRepair: (id: string, updates: Partial<Repair>) => void;
  deleteRepair: (id: string) => void;
  addSale: (s: Sale) => void;
  deleteSale: (id: string) => void;
  addWarranty: (w: Warranty) => void;
  updateWarranty: (id: string, updates: Partial<Warranty>) => void;
  deleteWarranty: (id: string) => void;
  addMissingItem: (m: MissingItem) => void;
  updateMissingItem: (id: string, updates: Partial<MissingItem>) => void;
  deleteMissingItem: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  addUser: (u: UserAccount) => void;
  updateUser: (id: string, updates: Partial<UserAccount>) => void;
  deleteUser: (id: string) => void;
  markNotificationsRead: () => void;
  confirmAction: (message: string, onConfirm: () => void) => void;
  clearSalesHistory: () => void;
}

const defaultAdmin: UserAccount = {
  id: 'u1',
  username: 'admin',
  passwordHash: 'admin',
  role: 'Admin',
  name: 'Admin',
  email: 'admin@irepair.com',
  initials: 'AD'
};

const defaultContext: AppContextType = {
  isAuthenticated: false,
  login: () => false,
  logout: () => {},
  currentUser: null,
  users: [defaultAdmin],
  customers: [],
  inventory: [],
  technicians: [],
  repairs: [],
  sales: [],
  warranties: [],
  missingItems: [],
  notifications: [],
  settings: {
    shopName: 'iRepair Express',
    phone: '+1-555-REPAIR',
    email: 'info@irepairexpress.com',
    address: '123 Tech Street, New York, NY 10001',
    workingHours: '9AM - 7PM Mon-Sat',
    logoUrl: '',
    currency: 'USD',
    taxRate: 13,
    invoicePrefix: 'RP',
    warrantyPeriod: 30,
    smsNotifications: false,
    whatsappNotifications: false,
  },
  addCustomer: () => {},
  updateCustomer: () => {},
  deleteCustomer: () => {},
  addInventoryItem: () => {},
  updateInventoryItem: () => {},
  deleteInventoryItem: () => {},
  addTechnician: () => {},
  updateTechnician: () => {},
  deleteTechnician: () => {},
  addRepair: () => {},
  updateRepair: () => {},
  deleteRepair: () => {},
  addSale: () => {},
  deleteSale: () => {},
  addWarranty: () => {},
  updateWarranty: () => {},
  deleteWarranty: () => {},
  addMissingItem: () => {},
  updateMissingItem: () => {},
  deleteMissingItem: () => {},
  updateSettings: () => {},
  addUser: () => {},
  updateUser: () => {},
  deleteUser: () => {},
  markNotificationsRead: () => {},
  confirmAction: () => {},
  clearSalesHistory: () => {},
};

export const AppContext = createContext<AppContextType>(defaultContext);

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [users, setUsers] = useState<UserAccount[]>([defaultAdmin]);
  const [confirmState, setConfirmState] = useState<{ isOpen: boolean; message: string; onConfirm: () => void }>({
    isOpen: false,
    message: '',
    onConfirm: () => {},
  });

  const [customers, setCustomers] = useState<Customer[]>([
    { id: 'c1', name: 'John Doe', phone: '+1 555-0000', email: 'john@example.com', address: '123 Main St', createdAt: new Date().toISOString() },
    { id: 'c2', name: 'Walk-in Customer', phone: '', email: '', address: '', createdAt: new Date().toISOString() },
  ]);
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 'i1', name: 'iPhone 14 Screen', category: 'Screens', quantity: 2, buyPrice: 45, sellPrice: 120, supplier: 'TechParts Inc' },
    { id: 'i2', name: 'Samsung S22 Battery', category: 'Batteries', quantity: 15, buyPrice: 15, sellPrice: 45, supplier: 'TechParts Inc' },
  ]);
  const [technicians, setTechnicians] = useState<Technician[]>([
    { id: 't1', name: 'Admin', phone: '555-1234', email: 'admin@irepair.com' },
    { id: 't2', name: 'Mike Smith', phone: '555-5678', email: 'mike@irepair.com' },
  ]);
  const [repairs, setRepairs] = useState<Repair[]>([
    { id: 'RP-00001', customerId: 'c1', deviceType: 'iPhone', deviceModel: 'iPhone 14 Pro', serialNumber: 'SN123456789', technicianId: 't1', problem: 'Cracked screen', status: 'Diagnosing', estimatedCost: 150, finalCost: 0, deliveryDate: new Date().toISOString(), notes: '', createdAt: new Date().toISOString() },
  ]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [missingItems, setMissingItems] = useState<MissingItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 'n1', title: 'New repair ticket submitted', time: '2 min ago', read: false },
    { id: 'n2', title: 'Low stock: iPhone 14 Screen', time: '1 hr ago', read: false },
  ]);
  const [settings, setSettings] = useState<Settings>(defaultContext.settings);

  // Load from Supabase on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        if (import.meta.env.VITE_SUPABASE_URL) {
          const [dbCustomers, dbInventory, dbRepairs, dbSales, dbSettings, dbTechnicians, dbWarranties, dbMissingItems, dbUsers] = await Promise.all([
            fetchCustomers(),
            fetchInventory(),
            fetchRepairs(),
            fetchSales(),
            fetchSettings(),
            fetchTechnicians(),
            fetchWarranties(),
            fetchMissingItems(),
            fetchUsers()
          ]);
          
          setCustomers(dbCustomers);
          setInventory(dbInventory);
          setRepairs(dbRepairs);
          setSales(dbSales);
          if (Object.keys(dbSettings).length > 0) setSettings({ ...defaultContext.settings, ...dbSettings });
          setTechnicians(dbTechnicians);
          setWarranties(dbWarranties);
          setMissingItems(dbMissingItems);
          if (dbUsers.length > 0) setUsers(dbUsers);
        } else {
          // Fallback to local storage
          const storedCustomers = localStorage.getItem('customers');
          if (storedCustomers) setCustomers(JSON.parse(storedCustomers));

          const storedInventory = localStorage.getItem('inventory');
          if (storedInventory) setInventory(JSON.parse(storedInventory));

          const storedTechnicians = localStorage.getItem('technicians');
          if (storedTechnicians) setTechnicians(JSON.parse(storedTechnicians));

          const storedRepairs = localStorage.getItem('repairs');
          if (storedRepairs) setRepairs(JSON.parse(storedRepairs));

          const storedSales = localStorage.getItem('sales');
          if (storedSales) setSales(JSON.parse(storedSales));

          const storedWarranties = localStorage.getItem('warranties');
          if (storedWarranties) setWarranties(JSON.parse(storedWarranties));

          const storedMissingItems = localStorage.getItem('missingItems');
          if (storedMissingItems) setMissingItems(JSON.parse(storedMissingItems));

          const storedNotifications = localStorage.getItem('notifications');
          if (storedNotifications) setNotifications(JSON.parse(storedNotifications));

          const storedSettings = localStorage.getItem('settings');
          if (storedSettings) setSettings(JSON.parse(storedSettings));
        }

        const storedUsers = localStorage.getItem('users');
        if (storedUsers) setUsers(JSON.parse(storedUsers));

        const storedCurrentUser = localStorage.getItem('currentUser');
        if (storedCurrentUser) setCurrentUser(JSON.parse(storedCurrentUser));
        
        const storedAuth = localStorage.getItem('isAuthenticated');
        if (storedAuth === 'true') setIsAuthenticated(true);
      } catch (e) {
        console.error('Failed to load data', e);
      }
      setIsLoaded(true);
    };

    loadData();
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('customers', JSON.stringify(customers));
  }, [customers, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('inventory', JSON.stringify(inventory));
  }, [inventory, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('technicians', JSON.stringify(technicians));
  }, [technicians, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('repairs', JSON.stringify(repairs));
  }, [repairs, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('warranties', JSON.stringify(warranties));
  }, [warranties, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('missingItems', JSON.stringify(missingItems));
  }, [missingItems, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [settings, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('users', JSON.stringify(users));
  }, [users, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('isAuthenticated', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated, isLoaded]);

  const login = (usernameOrEmail: string, passwordHash: string) => {
    const user = users.find(u => 
      (u.username === usernameOrEmail || u.email === usernameOrEmail) && 
      u.passwordHash === passwordHash
    );
    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = async () => {
    if (import.meta.env.VITE_SUPABASE_URL) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const enforceRole = (action: () => void | Promise<void>) => {
    if (currentUser?.role === 'Viewer') {
      alert('Viewers have read-only access and cannot perform this action.');
      return;
    }
    action();
  };

  const addCustomer = (c: Customer) => enforceRole(async () => {
    const newId = await saveCustomer(c);
    setCustomers([...customers, { ...c, id: newId || c.id }]);
  });
  const updateCustomer = (id: string, updates: Partial<Customer>) => enforceRole(async () => {
    const updated = customers.map(c => c.id === id ? { ...c, ...updates } : c);
    setCustomers(updated);
    const c = updated.find(c => c.id === id);
    if (c) await saveCustomer(c);
  });
  const deleteCustomer = (id: string) => enforceRole(async () => {
    setCustomers(customers.filter(c => c.id !== id));
    await deleteRecord('customers', id);
  });

  const addInventoryItem = (i: InventoryItem) => enforceRole(async () => {
    const newId = await saveInventoryItem(i);
    setInventory([...inventory, { ...i, id: newId || i.id }]);
  });
  const updateInventoryItem = (id: string, updates: Partial<InventoryItem>) => enforceRole(async () => {
    const updated = inventory.map(i => i.id === id ? { ...i, ...updates } : i);
    setInventory(updated);
    const i = updated.find(i => i.id === id);
    if (i) await saveInventoryItem(i);
  });
  const deleteInventoryItem = (id: string) => enforceRole(async () => {
    setInventory(inventory.filter(i => i.id !== id));
    await deleteRecord('inventory', id);
  });

  const addTechnician = (t: Technician) => enforceRole(async () => {
    const newId = await saveTechnician(t);
    setTechnicians([...technicians, { ...t, id: newId || t.id }]);
  });
  const updateTechnician = (id: string, updates: Partial<Technician>) => enforceRole(async () => {
    const updated = technicians.map(t => t.id === id ? { ...t, ...updates } : t);
    setTechnicians(updated);
    const t = updated.find(t => t.id === id);
    if (t) await saveTechnician(t);
  });
  const deleteTechnician = (id: string) => enforceRole(async () => {
    setTechnicians(technicians.filter(t => t.id !== id));
    await deleteRecord('technicians', id);
  });

  const addRepair = (r: Repair) => enforceRole(async () => {
    setRepairs([...repairs, r]);
    await saveRepair(r);
  });
  const updateRepair = (id: string, updates: Partial<Repair>) => enforceRole(async () => {
    const updated = repairs.map(r => r.id === id ? { ...r, ...updates } : r);
    setRepairs(updated);
    const r = updated.find(r => r.id === id);
    if (r) await saveRepair(r);
  });
  const deleteRepair = (id: string) => enforceRole(async () => {
    setRepairs(repairs.filter(r => r.id !== id));
    await deleteRecord('repairs', id);
  });

  const addSale = (s: Sale) => enforceRole(async () => {
    setSales([...sales, s]);
    await saveSale(s);
  });
  const deleteSale = (id: string) => enforceRole(async () => {
    setSales(sales.filter(s => s.id !== id));
    await deleteRecord('sales', id);
  });

  const addWarranty = (w: Warranty) => enforceRole(async () => {
    setWarranties([...warranties, w]);
    await saveWarranty(w);
  });
  const updateWarranty = (id: string, updates: Partial<Warranty>) => enforceRole(async () => {
    const updated = warranties.map(w => w.id === id ? { ...w, ...updates } : w);
    setWarranties(updated);
    const w = updated.find(w => w.id === id);
    if (w) await saveWarranty(w);
  });
  const deleteWarranty = (id: string) => enforceRole(async () => {
    setWarranties(warranties.filter(w => w.id !== id));
    await deleteRecord('warranties', id);
  });

  const addMissingItem = (m: MissingItem) => enforceRole(async () => {
    const newId = await saveMissingItem(m);
    setMissingItems([...missingItems, { ...m, id: newId || m.id }]);
  });
  const updateMissingItem = (id: string, updates: Partial<MissingItem>) => enforceRole(async () => {
    const updated = missingItems.map(m => m.id === id ? { ...m, ...updates } : m);
    setMissingItems(updated);
    const m = updated.find(m => m.id === id);
    if (m) await saveMissingItem(m);
  });
  const deleteMissingItem = (id: string) => enforceRole(async () => {
    setMissingItems(missingItems.filter(m => m.id !== id));
    await deleteRecord('missing_items', id);
  });

  const updateSettings = (s: Partial<Settings>) => enforceRole(async () => {
    const updated = { ...settings, ...s };
    setSettings(updated);
    await saveSettings(updated);
  });
  const addUser = (u: UserAccount) => enforceRole(async () => {
    const newId = await saveAppUser(u);
    setUsers([...users, { ...u, id: newId || u.id }]);
  });
  const updateUser = (id: string, updates: Partial<UserAccount>) => enforceRole(async () => {
    const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
    setUsers(updated);
    const u = updated.find(u => u.id === id);
    if (u) await saveAppUser(u);
    if (currentUser?.id === id) {
      setCurrentUser({ ...currentUser, ...updates });
    }
  });
  const deleteUser = (id: string) => enforceRole(async () => {
    setUsers(users.filter(u => u.id !== id));
    await deleteRecord('app_users', id);
  });
  const markNotificationsRead = () => setNotifications(notifications.map(n => ({ ...n, read: true })));
  const clearSalesHistory = () => enforceRole(() => setSales([]));

  const confirmAction = (message: string, onConfirm: () => void) => {
    setConfirmState({ isOpen: true, message, onConfirm });
  };

  const handleConfirm = () => {
    confirmState.onConfirm();
    setConfirmState({ isOpen: false, message: '', onConfirm: () => {} });
  };

  const handleCancelConfirm = () => {
    setConfirmState({ isOpen: false, message: '', onConfirm: () => {} });
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated, login, logout, setCurrentUser, setIsAuthenticated, currentUser, users,
      customers, inventory, technicians, repairs, sales, warranties, missingItems, notifications, settings,
      addCustomer, updateCustomer, deleteCustomer, addInventoryItem, updateInventoryItem, deleteInventoryItem, addTechnician, updateTechnician, deleteTechnician, addRepair, updateRepair, deleteRepair, addSale, deleteSale, addWarranty, updateWarranty, deleteWarranty, addMissingItem, updateMissingItem, deleteMissingItem, updateSettings, addUser, updateUser, deleteUser, markNotificationsRead, confirmAction, clearSalesHistory
    }}>
      {children}
      {confirmState.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Confirm Action</h3>
            <p className="text-gray-300 mb-6">{confirmState.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelConfirm}
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
};
