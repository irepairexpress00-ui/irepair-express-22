import React, { useState } from 'react';
import { Plus, Search, Package, AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { useAppContext, InventoryCategory, InventoryItem } from '../context/AppContext';
import { cn, formatCurrency } from '../lib/utils';

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem, settings, confirmAction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<InventoryCategory | 'All'>('All');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: '',
    category: 'Screens',
    quantity: 0,
    buyPrice: 0,
    sellPrice: 0,
    supplier: '',
  });

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalItems = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const stockValue = inventory.reduce((sum, item) => sum + (item.quantity * item.buyPrice), 0);
  const lowStockCount = inventory.filter(i => i.quantity <= 5).length;

  const categories: InventoryCategory[] = ['Screens', 'Batteries', 'Cameras', 'Charging Ports', 'ICs', 'Phone Cases', 'Chargers', 'Headphones', 'Screen Protectors', 'Other'];

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: 'Screens',
        quantity: 0,
        buyPrice: 0,
        sellPrice: 0,
        supplier: '',
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || formData.quantity === undefined || formData.buyPrice === undefined || formData.sellPrice === undefined) {
      alert('Please fill in all required fields.');
      return;
    }

    if (editingItem) {
      updateInventoryItem(editingItem.id, formData);
    } else {
      const newItem: InventoryItem = {
        id: `inv${Date.now()}`,
        name: formData.name as string,
        category: formData.category as InventoryCategory,
        quantity: Number(formData.quantity),
        buyPrice: Number(formData.buyPrice),
        sellPrice: Number(formData.sellPrice),
        supplier: formData.supplier || '',
      };
      addInventoryItem(newItem);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    confirmAction('Are you sure you want to delete this item?', () => {
      deleteInventoryItem(id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Inventory</h1>
          <p className="text-sm text-gray-400 mt-1">Manage spare parts and accessories.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" /> Add Item
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <p className="text-sm text-gray-400">Total Items</p>
          <p className="text-3xl font-bold text-white mt-2">{totalItems}</p>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <p className="text-sm text-gray-400">Stock Value</p>
          <p className="text-3xl font-bold text-green-400 mt-2">{formatCurrency(stockValue, settings.currency)}</p>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">Low Stock</p>
            <p className="text-3xl font-bold text-red-500 mt-2">{lowStockCount}</p>
          </div>
          <AlertTriangle className="w-10 h-10 text-red-500/20" />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#111827] rounded-2xl border border-gray-800 p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search items, supplier, SKU..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setCategoryFilter('All')}
            className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-colors", categoryFilter === 'All' ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white")}
          >
            All
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-colors", categoryFilter === cat ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white")}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-gray-500 uppercase bg-[#111827] border-b border-gray-800">
              <tr>
                <th className="px-6 py-4 font-medium">Item Name</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Quantity</th>
                <th className="px-6 py-4 font-medium">Purchase Price</th>
                <th className="px-6 py-4 font-medium">Selling Price</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredInventory.map(item => (
                <tr key={item.id} className="hover:bg-gray-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-800 rounded-lg">
                        <Package className="w-4 h-4 text-gray-400" />
                      </div>
                      <span className="font-medium text-gray-200">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{item.category}</td>
                  <td className="px-6 py-4 font-medium text-white">{item.quantity}</td>
                  <td className="px-6 py-4 text-gray-400">{formatCurrency(item.buyPrice, settings.currency)}</td>
                  <td className="px-6 py-4 text-gray-400">{formatCurrency(item.sellPrice, settings.currency)}</td>
                  <td className="px-6 py-4">
                    {item.quantity <= 5 ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                        In Stock
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="Edit">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Package className="w-12 h-12 text-gray-700 mb-4" />
                      <p className="text-lg font-medium text-gray-400">No items found</p>
                      <p className="text-sm mt-1">Try adjusting your search or add a new item.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Item Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-300">Item Name *</label>
                  <input 
                    type="text" 
                    value={formData.name ?? ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500" 
                    placeholder="e.g. iPhone 13 Pro Screen" 
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-300">Category *</label>
                  <select 
                    value={formData.category ?? ''}
                    onChange={(e) => setFormData({...formData, category: e.target.value as InventoryCategory})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500"
                  >
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Quantity *</label>
                  <input 
                    type="number" 
                    value={formData.quantity ?? ''}
                    onChange={(e) => setFormData({...formData, quantity: Number(e.target.value)})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500" 
                    placeholder="0" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Supplier</label>
                  <input 
                    type="text" 
                    value={formData.supplier ?? ''}
                    onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500" 
                    placeholder="Supplier Name" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Purchase Price ({settings.currency}) *</label>
                  <input 
                    type="number" 
                    value={formData.buyPrice ?? ''}
                    onChange={(e) => setFormData({...formData, buyPrice: Number(e.target.value)})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500" 
                    placeholder="0.00" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Selling Price ({settings.currency}) *</label>
                  <input 
                    type="number" 
                    value={formData.sellPrice ?? ''}
                    onChange={(e) => setFormData({...formData, sellPrice: Number(e.target.value)})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-green-500" 
                    placeholder="0.00" 
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button onClick={handleSave} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-xl font-medium transition-colors">
                {editingItem ? 'Save Changes' : 'Save Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
