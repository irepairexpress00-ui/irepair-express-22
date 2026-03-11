import React, { useState } from 'react';
import { Plus, Search, User, Phone, Mail, MapPin, Calendar, Wrench, Edit, Trash2 } from 'lucide-react';
import { useAppContext, Customer } from '../context/AppContext';

export default function Customers() {
  const { customers, repairs, addCustomer, updateCustomer, deleteCustomer, confirmAction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData(customer);
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.phone) {
      alert('Please fill in required fields (Name and Phone).');
      return;
    }

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, formData);
    } else {
      const newCustomer: Customer = {
        id: `c${Date.now()}`,
        name: formData.name as string,
        phone: formData.phone as string,
        email: formData.email || '',
        address: formData.address || '',
        createdAt: new Date().toISOString(),
      };
      addCustomer(newCustomer);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    confirmAction('Are you sure you want to delete this customer?', () => {
      deleteCustomer(id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Customers</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your customer database and repair history.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" /> Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search by name, phone, or email..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map(customer => {
          const customerRepairs = repairs.filter(r => r.customerId === customer.id);
          return (
            <div key={customer.id} className="bg-[#111827] border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-500 font-bold text-lg">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">{customer.name}</h3>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" /> Since {new Date(customer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleOpenModal(customer)} className="text-gray-500 hover:text-blue-400 transition-colors p-1">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(customer.id)} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Phone className="w-4 h-4 text-gray-500" /> {customer.phone || 'No phone'}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Mail className="w-4 h-4 text-gray-500" /> {customer.email || 'No email'}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <MapPin className="w-4 h-4 text-gray-500" /> {customer.address || 'No address'}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-800 flex justify-between items-center">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Wrench className="w-4 h-4" /> {customerRepairs.length} Repairs
                </div>
                <button onClick={() => setViewingCustomer(customer)} className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors">
                  View Profile
                </button>
              </div>
            </div>
          );
        })}
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-[#111827] rounded-2xl border border-gray-800">
            <User className="w-12 h-12 mx-auto mb-4 text-gray-700" />
            <p className="text-lg font-medium text-gray-400">No customers found</p>
            <p className="text-sm mt-1">Try adjusting your search or add a new customer.</p>
          </div>
        )}
      </div>

      {/* View Profile Modal */}
      {viewingCustomer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Customer Profile</h2>
              <button onClick={() => setViewingCustomer(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-500 font-bold text-2xl">
                  {viewingCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{viewingCustomer.name}</h3>
                  <p className="text-sm text-gray-400">Customer since {new Date(viewingCustomer.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 bg-[#0a0f1c] p-4 rounded-xl border border-gray-800">
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-white font-medium">{viewingCustomer.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-white font-medium">{viewingCustomer.email || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-white font-medium">{viewingCustomer.address || 'N/A'}</p>
                </div>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">Repair History</h4>
                <div className="space-y-3">
                  {repairs.filter(r => r.customerId === viewingCustomer.id).length === 0 ? (
                    <p className="text-gray-500 text-sm">No repair history found.</p>
                  ) : (
                    repairs.filter(r => r.customerId === viewingCustomer.id).map(repair => (
                      <div key={repair.id} className="bg-[#0a0f1c] p-3 rounded-xl border border-gray-800 flex justify-between items-center">
                        <div>
                          <p className="text-white font-medium">{repair.deviceModel}</p>
                          <p className="text-xs text-gray-500">{new Date(repair.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-300 border border-gray-700">
                          {repair.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end">
              <button onClick={() => setViewingCustomer(null)} className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-xl font-medium transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Full Name *</label>
                <input 
                  type="text" 
                  value={formData.name ?? ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="Jane Doe" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Phone Number *</label>
                <input 
                  type="tel" 
                  value={formData.phone ?? ''}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="+1 555-0000" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email ?? ''}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="jane@example.com" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Address</label>
                <textarea 
                  value={formData.address ?? ''}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 min-h-[80px]" 
                  placeholder="123 Main St..."
                ></textarea>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors">
                {editingCustomer ? 'Save Changes' : 'Save Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
