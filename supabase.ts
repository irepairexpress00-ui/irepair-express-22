import React, { useState } from 'react';
import { UserCog, Plus, Search, Mail, Phone, Wrench, Star, Edit, Trash2, History, X } from 'lucide-react';
import { useAppContext, Technician, Repair } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';

export default function Technicians() {
  const { technicians, repairs, addTechnician, updateTechnician, deleteTechnician, confirmAction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewTech, setShowNewTech] = useState(false);
  const [selectedTechHistory, setSelectedTechHistory] = useState<Technician | null>(null);
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const filteredTechs = technicians.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveTech = () => {
    if (!name || !phone) {
      alert('Name and phone are required.');
      return;
    }

    if (editingId) {
      updateTechnician(editingId, { name, phone, email });
    } else {
      addTechnician({
        id: `t${Date.now()}`,
        name,
        phone,
        email
      });
    }

    resetForm();
    setShowNewTech(false);
  };

  const handleEdit = (tech: Technician) => {
    setEditingId(tech.id);
    setName(tech.name);
    setPhone(tech.phone);
    setEmail(tech.email);
    setShowNewTech(true);
  };

  const handleDelete = (id: string) => {
    confirmAction('Are you sure you want to delete this technician?', () => {
      deleteTechnician(id);
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setEmail('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Ready': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'In Repair': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Waiting for Parts': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Technicians</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your repair staff and track performance.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowNewTech(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" /> Add Technician
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTechs.map(tech => {
          const techRepairs = repairs.filter(r => r.technicianId === tech.id);
          const completed = techRepairs.filter(r => r.status === 'Completed').length;
          const active = techRepairs.filter(r => r.status !== 'Completed').length;
          
          return (
            <div key={tech.id} className="bg-[#111827] border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 flex items-center gap-2">
                <button 
                  onClick={() => handleEdit(tech)}
                  className="p-2 bg-gray-800/80 text-gray-400 hover:text-blue-400 rounded-lg transition-all"
                  title="Edit Technician"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(tech.id)}
                  className="p-2 bg-gray-800/80 text-gray-400 hover:text-red-400 rounded-lg transition-all"
                  title="Delete Technician"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-blue-500/20">
                  {tech.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{tech.name}</h3>
                  <p className="text-sm text-gray-400">Technician</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Phone className="w-4 h-4 text-gray-500" /> {tech.phone || 'No phone'}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Mail className="w-4 h-4 text-gray-500" /> {tech.email || 'No email'}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-800">
                <div className="text-center p-2 bg-[#0a0f1c] rounded-xl border border-gray-800">
                  <p className="text-lg font-bold text-white">{techRepairs.length}</p>
                  <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-medium">Total</p>
                </div>
                <div className="text-center p-2 bg-[#0a0f1c] rounded-xl border border-gray-800">
                  <p className="text-lg font-bold text-blue-400">{active}</p>
                  <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-medium">Active</p>
                </div>
                <div className="text-center p-2 bg-[#0a0f1c] rounded-xl border border-gray-800">
                  <p className="text-lg font-bold text-green-400">{completed}</p>
                  <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-medium">Done</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800">
                <button 
                  onClick={() => setSelectedTechHistory(tech)}
                  className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded-xl transition-colors"
                >
                  <History className="w-4 h-4" /> View Work History
                </button>
              </div>
            </div>
          );
        })}
        {filteredTechs.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-[#111827] rounded-2xl border border-gray-800">
            <UserCog className="w-12 h-12 mx-auto mb-4 text-gray-700" />
            <p className="text-lg font-medium text-gray-400">No technicians found</p>
          </div>
        )}
      </div>

      {selectedTechHistory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-500" /> Work History: {selectedTechHistory.name}
                </h2>
                <p className="text-sm text-gray-400 mt-1">All repairs assigned to this technician</p>
              </div>
              <button onClick={() => setSelectedTechHistory(null)} className="text-gray-400 hover:text-white p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-4">
                {repairs.filter(r => r.technicianId === selectedTechHistory.id).length > 0 ? (
                  repairs.filter(r => r.technicianId === selectedTechHistory.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(repair => (
                    <div key={repair.id} className="bg-[#0a0f1c] border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-gray-700 transition-colors">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-white font-medium">{repair.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(repair.status)}`}>
                            {repair.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 font-medium">{repair.deviceType} {repair.deviceModel}</p>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{repair.problem}</p>
                        <p className="text-xs text-gray-600 mt-2">Created: {new Date(repair.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-white">{formatCurrency(repair.estimatedCost || 0, 'USD')}</p>
                        <p className="text-xs text-gray-500 mt-1">Estimated Cost</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 bg-[#0a0f1c] rounded-xl border border-gray-800">
                    <Wrench className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No repairs assigned yet</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-800 shrink-0 flex justify-end">
              <button onClick={() => setSelectedTechHistory(null)} className="px-6 py-2 rounded-xl text-white bg-gray-800 hover:bg-gray-700 transition-colors font-medium">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showNewTech && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <UserCog className="w-5 h-5 text-blue-500" /> {editingId ? 'Edit Technician' : 'Add Technician'}
              </h2>
              <button onClick={() => setShowNewTech(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Full Name *</label>
                <input 
                  type="text" 
                  value={name ?? ''}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="e.g. Mike Smith" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Phone Number *</label>
                <input 
                  type="tel" 
                  value={phone ?? ''}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="+1 555-0000" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Email Address</label>
                <input 
                  type="email" 
                  value={email ?? ''}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="mike@irepair.com" 
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowNewTech(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button 
                onClick={handleSaveTech}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors"
              >
                {editingId ? 'Save Changes' : 'Save Technician'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
