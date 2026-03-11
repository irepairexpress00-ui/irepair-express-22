import React, { useState } from 'react';
import { Plus, Search, Filter, MoreVertical, Printer, Edit, Eye, Wrench, Calendar, Trash2 } from 'lucide-react';
import { useAppContext, Repair, RepairStatus } from '../context/AppContext';
import { cn, formatCurrency } from '../lib/utils';

export default function Repairs() {
  const { repairs, customers, technicians, addRepair, updateRepair, deleteRepair, settings, confirmAction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RepairStatus | 'All'>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | 'This Week' | 'This Month' | 'This Year'>('All');
  const [showModal, setShowModal] = useState(false);
  const [editingRepair, setEditingRepair] = useState<Repair | null>(null);
  const [viewingRepair, setViewingRepair] = useState<Repair | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Repair>>({
    customerId: customers[0]?.id || '',
    deviceType: 'Smartphone',
    deviceModel: '',
    serialNumber: '',
    technicianId: '',
    problem: '',
    status: 'Diagnosing',
    estimatedCost: 0,
  });

  const filteredRepairs = repairs.filter(r => {
    const matchesSearch = r.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          customers.find(c => c.id === r.customerId)?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'All') {
      const repairDate = new Date(r.createdAt);
      const today = new Date();
      
      if (dateFilter === 'Today') {
        matchesDate = repairDate.toDateString() === today.toDateString();
      } else if (dateFilter === 'This Week') {
        const firstDay = new Date(today.setDate(today.getDate() - today.getDay()));
        const lastDay = new Date(today.setDate(today.getDate() - today.getDay() + 6));
        matchesDate = repairDate >= firstDay && repairDate <= lastDay;
      } else if (dateFilter === 'This Month') {
        matchesDate = repairDate.getMonth() === today.getMonth() && repairDate.getFullYear() === today.getFullYear();
      } else if (dateFilter === 'This Year') {
        matchesDate = repairDate.getFullYear() === today.getFullYear();
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const statusColors: Record<RepairStatus, string> = {
    'Diagnosing': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    'Waiting for Parts': 'bg-red-500/10 text-red-500 border-red-500/20',
    'In Repair': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Ready': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Completed': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    'Not Fixed': 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  const handleOpenModal = (repair?: Repair) => {
    if (repair) {
      setEditingRepair(repair);
      setFormData(repair);
    } else {
      setEditingRepair(null);
      setFormData({
        customerId: customers[0]?.id || '',
        deviceType: 'Smartphone',
        deviceModel: '',
        serialNumber: '',
        technicianId: '',
        problem: '',
        status: 'Diagnosing',
        estimatedCost: 0,
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.customerId || !formData.deviceModel || !formData.problem) {
      alert('Please fill in all required fields.');
      return;
    }

    if (editingRepair) {
      updateRepair(editingRepair.id, formData);
    } else {
      const newRepair: Repair = {
        id: `${settings.invoicePrefix}-${String(repairs.length + 1).padStart(5, '0')}`,
        customerId: formData.customerId as string,
        deviceType: formData.deviceType as string,
        deviceModel: formData.deviceModel as string,
        serialNumber: formData.serialNumber || '',
        technicianId: formData.technicianId || '',
        problem: formData.problem as string,
        status: formData.status as RepairStatus,
        estimatedCost: Number(formData.estimatedCost),
        finalCost: 0,
        deliveryDate: '',
        notes: '',
        createdAt: new Date().toISOString(),
      };
      addRepair(newRepair);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    confirmAction('Are you sure you want to delete this repair ticket?', () => {
      deleteRepair(id);
    });
  };

  const handlePrint = (repair: Repair) => {
    const customer = customers.find(c => c.id === repair.customerId);
    const printContent = `
      <div style="font-family: 'Courier New', Courier, monospace; width: 80mm; margin: 0 auto; padding: 10px; font-size: 12px; color: #000; background: #fff;">
        <div style="text-align: center; margin-bottom: 15px;">
          <h2 style="margin: 0; font-size: 20px; font-weight: bold; text-transform: uppercase;">${settings.shopName}</h2>
          <p style="margin: 4px 0;">${settings.address}</p>
          <p style="margin: 4px 0;">Tel: ${settings.phone}</p>
          <p style="margin: 4px 0;">${settings.email}</p>
        </div>
        
        <div style="text-align: center; font-size: 16px; font-weight: bold; margin: 15px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 10px 0;">
          REPAIR TICKET<br/>
          #${repair.id}
        </div>

        <div style="margin-bottom: 15px;">
          <p style="margin: 4px 0;"><strong>Date:</strong> ${new Date(repair.createdAt).toLocaleString()}</p>
          <p style="margin: 4px 0;"><strong>Customer:</strong> ${customer?.name || 'Walk-in'}</p>
          <p style="margin: 4px 0;"><strong>Phone:</strong> ${customer?.phone || 'N/A'}</p>
        </div>

        <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 15px;">
          <p style="margin: 4px 0; font-size: 14px;"><strong>DEVICE DETAILS</strong></p>
          <p style="margin: 4px 0;"><strong>Model:</strong> ${repair.deviceModel} (${repair.deviceType})</p>
          <p style="margin: 4px 0;"><strong>SN/IMEI:</strong> ${repair.serialNumber || 'N/A'}</p>
          <p style="margin: 4px 0;"><strong>Issue:</strong> ${repair.problem}</p>
        </div>

        <div style="border-top: 2px dashed #000; padding-top: 10px; margin-bottom: 20px; text-align: right;">
          <p style="margin: 4px 0; font-size: 16px;"><strong>Est. Cost: ${formatCurrency(repair.estimatedCost, settings.currency)}</strong></p>
        </div>

        <div style="text-align: center; font-size: 10px; color: #333; margin-top: 30px; border-top: 1px solid #000; padding-top: 10px;">
          <p style="margin: 2px 0;">Thank you for your business!</p>
          <p style="margin: 2px 0;">Please keep this ticket for pickup.</p>
          <p style="margin: 2px 0;">Not responsible for devices left over 30 days.</p>
        </div>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handlePrintLabel = (repair: Repair) => {
    const customer = customers.find(c => c.id === repair.customerId);
    const printContent = `
      <div style="font-family: 'Courier New', Courier, monospace; width: 2.25in; height: 1.25in; margin: 0; padding: 0.1in; box-sizing: border-box; border: 2px solid #000; border-radius: 8px; display: flex; flex-direction: column; justify-content: space-between; background: #fff; color: #000;">
        <div style="text-align: center; border-bottom: 2px dashed #000; padding-bottom: 4px; margin-bottom: 4px;">
          <div style="font-weight: bold; font-size: 16px; letter-spacing: 1px;">${repair.id}</div>
        </div>
        <div style="font-size: 12px; font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">👤 ${customer?.name || 'Walk-in'}</div>
        <div style="font-size: 11px; font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">📱 ${repair.deviceModel}</div>
        <div style="font-size: 10px; margin-top: 2px; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">⚠️ ${repair.problem.substring(0, 30)}...</div>
        <div style="text-align: right; font-size: 10px; border-top: 1px dashed #000; padding-top: 2px; margin-top: auto; font-weight: bold;">
          📅 ${new Date(repair.createdAt).toLocaleDateString()}
        </div>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handlePrintList = () => {
    const printContent = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h1>Repair Tickets Report</h1>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr style="background-color: #f3f4f6; text-align: left;">
              <th style="padding: 10px; border: 1px solid #e5e7eb;">ID</th>
              <th style="padding: 10px; border: 1px solid #e5e7eb;">Customer</th>
              <th style="padding: 10px; border: 1px solid #e5e7eb;">Device</th>
              <th style="padding: 10px; border: 1px solid #e5e7eb;">Status</th>
              <th style="padding: 10px; border: 1px solid #e5e7eb;">Date</th>
            </tr>
          </thead>
          <tbody>
            ${filteredRepairs.map(r => `
              <tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb;">${r.id}</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb;">${customers.find(c => c.id === r.customerId)?.name || 'Unknown'}</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb;">${r.deviceModel}</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb;">${r.status}</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb;">${new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Repair Tickets</h1>
          <p className="text-sm text-gray-400 mt-1">Manage and track all device repairs.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePrintList}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
          >
            <Printer className="w-5 h-5" /> Print List
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" /> New Ticket
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search by ID, customer, or device..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="relative min-w-[160px]">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <select 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
          >
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
            <option value="This Year">This Year</option>
          </select>
        </div>
        <div className="relative min-w-[160px]">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Diagnosing">Diagnosing</option>
            <option value="Waiting for Parts">Waiting for Parts</option>
            <option value="In Repair">In Repair</option>
            <option value="Ready">Ready</option>
            <option value="Completed">Completed</option>
            <option value="Not Fixed">Not Fixed</option>
          </select>
        </div>
      </div>

      <div className="bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-gray-500 uppercase bg-[#111827] border-b border-gray-800">
              <tr>
                <th className="px-6 py-4 font-medium">Ticket ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Device</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Est. Cost</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredRepairs.map(repair => {
                const customer = customers.find(c => c.id === repair.customerId);
                return (
                  <tr key={repair.id} className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 font-medium text-blue-400">{repair.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-gray-200 font-medium">{customer?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{customer?.phone}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      <p className="font-medium">{repair.deviceModel}</p>
                      <p className="text-xs text-gray-500">{repair.deviceType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={repair.status}
                        onChange={(e) => updateRepair(repair.id, { status: e.target.value as RepairStatus })}
                        className={cn("px-3 py-1 rounded-full text-xs font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50", statusColors[repair.status])}
                      >
                        <option value="Diagnosing" className="bg-[#111827] text-gray-200">Diagnosing</option>
                        <option value="Waiting for Parts" className="bg-[#111827] text-gray-200">Waiting for Parts</option>
                        <option value="In Repair" className="bg-[#111827] text-gray-200">In Repair</option>
                        <option value="Ready" className="bg-[#111827] text-gray-200">Ready</option>
                        <option value="Completed" className="bg-[#111827] text-gray-200">Completed</option>
                        <option value="Not Fixed" className="bg-[#111827] text-gray-200">Not Fixed</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-green-400 font-medium">{formatCurrency(repair.estimatedCost, settings.currency)}</td>
                    <td className="px-6 py-4 text-gray-400">{new Date(repair.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handlePrintLabel(repair)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="Print Sticker">
                          <Printer className="w-4 h-4" />
                        </button>
                        <button onClick={() => setViewingRepair(repair)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handlePrint(repair)} className="p-2 text-gray-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg transition-colors" title="Print Ticket">
                          <Printer className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenModal(repair)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(repair.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRepairs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Wrench className="w-12 h-12 text-gray-700 mb-4" />
                      <p className="text-lg font-medium text-gray-400">No repair tickets found</p>
                      <p className="text-sm mt-1">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewingRepair && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Repair Details: {viewingRepair.id}</h2>
              <button onClick={() => setViewingRepair(null)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="text-white font-medium">{customers.find(c => c.id === viewingRepair.customerId)?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Device</p>
                  <p className="text-white font-medium">{viewingRepair.deviceModel} ({viewingRepair.deviceType})</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium border inline-block mt-1", statusColors[viewingRepair.status])}>
                    {viewingRepair.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Estimated Cost</p>
                  <p className="text-green-400 font-medium">{formatCurrency(viewingRepair.estimatedCost, settings.currency)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Problem Description</p>
                  <p className="text-white mt-1 bg-[#0a0f1c] p-3 rounded-xl border border-gray-800">{viewingRepair.problem}</p>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
              <button onClick={() => handlePrint(viewingRepair)} className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors">
                <Printer className="w-4 h-4" /> Print
              </button>
              <button onClick={() => setViewingRepair(null)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center sticky top-0 bg-[#111827] z-10">
              <h2 className="text-xl font-bold text-white">{editingRepair ? 'Edit Ticket' : 'New Repair Ticket'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Customer *</label>
                  <select 
                    value={formData.customerId ?? ''}
                    onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select Customer</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Device Type *</label>
                  <select 
                    value={formData.deviceType ?? ''}
                    onChange={(e) => setFormData({...formData, deviceType: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Smartphone">Smartphone</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Laptop">Laptop</option>
                    <option value="Smartwatch">Smartwatch</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Device Model *</label>
                  <input 
                    type="text" 
                    value={formData.deviceModel ?? ''}
                    onChange={(e) => setFormData({...formData, deviceModel: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    placeholder="e.g. iPhone 14 Pro" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Serial / IMEI</label>
                  <input 
                    type="text" 
                    value={formData.serialNumber ?? ''}
                    onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    placeholder="123456789012345" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Assigned Technician</label>
                  <select 
                    value={formData.technicianId ?? ''}
                    onChange={(e) => setFormData({...formData, technicianId: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Status</label>
                  <select 
                    value={formData.status ?? ''}
                    onChange={(e) => setFormData({...formData, status: e.target.value as RepairStatus})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Diagnosing">Diagnosing</option>
                    <option value="Waiting for Parts">Waiting for Parts</option>
                    <option value="In Repair">In Repair</option>
                    <option value="Ready">Ready</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-300">Problem Description *</label>
                  <textarea 
                    value={formData.problem ?? ''}
                    onChange={(e) => setFormData({...formData, problem: e.target.value})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 min-h-[100px]" 
                    placeholder="Describe the issue..."
                  ></textarea>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Estimated Cost ({settings.currency})</label>
                  <input 
                    type="number" 
                    value={formData.estimatedCost ?? ''}
                    onChange={(e) => setFormData({...formData, estimatedCost: Number(e.target.value)})}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    placeholder="0.00" 
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3 sticky bottom-0 bg-[#111827]">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors">
                {editingRepair ? 'Save Changes' : 'Create Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
