import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Plus, Search, FileText, Printer, Edit2, Trash2 } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { useAppContext, Warranty as WarrantyType } from '../context/AppContext';

export default function Warranty() {
  const { warranties, customers, repairs, settings, addWarranty, updateWarranty, deleteWarranty, confirmAction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewWarranty, setShowNewWarranty] = useState(false);
  const [editingWarranty, setEditingWarranty] = useState<WarrantyType | null>(null);
  const sigCanvas = useRef<SignatureCanvas>(null);

  // Form State
  const [repairId, setRepairId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deviceBrand, setDeviceBrand] = useState('iPhone');
  const [deviceModel, setDeviceModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [issue, setIssue] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [days, setDays] = useState(30);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [signature, setSignature] = useState<string | undefined>(undefined);

  const filteredWarranties = warranties.filter(w => 
    w.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customers.find(c => c.id === w.customerId)?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Auto-calculate end date
  useEffect(() => {
    if (startDate && days) {
      const start = new Date(startDate);
      start.setDate(start.getDate() + Number(days));
      setEndDate(start.toISOString().split('T')[0]);
    }
  }, [startDate, days]);

  // Auto-populate from repair
  useEffect(() => {
    if (repairId) {
      const repair = repairs.find(r => r.id === repairId);
      if (repair) {
        const customer = customers.find(c => c.id === repair.customerId);
        if (customer) {
          setCustomerName(customer.name);
          setCustomerPhone(customer.phone || '');
        }
        setDeviceBrand(repair.deviceType);
        setDeviceModel(repair.deviceModel);
        setSerialNumber(repair.serialNumber || '');
        setIssue(repair.problem);
      }
    }
  }, [repairId, repairs, customers]);

  const handleCreateWarranty = () => {
    if (!customerName || !deviceModel || !issue || !startDate || !days) {
      alert('Please fill in all required fields.');
      return;
    }

    let customerId = '';
    if (repairId) {
      const repair = repairs.find(r => r.id === repairId);
      if (repair) customerId = repair.customerId;
    }

    const currentSignature = sigCanvas.current && !sigCanvas.current.isEmpty() 
      ? sigCanvas.current.getTrimmedCanvas().toDataURL('image/png') 
      : signature;

    if (editingWarranty) {
      updateWarranty(editingWarranty.id, {
        repairId: repairId || undefined,
        customerId,
        deviceType: deviceBrand,
        deviceModel,
        serialNumber,
        workDone: issue,
        partsReplaced,
        days,
        startDate,
        endDate,
        customerSignature: currentSignature
      });
      setShowNewWarranty(false);
      resetForm();
      return;
    }

    const newWarranty: WarrantyType = {
      id: `WAR-${Date.now()}`,
      repairId: repairId || undefined,
      customerId,
      deviceType: deviceBrand,
      deviceModel,
      serialNumber,
      technicianId: '', // Ideally we'd get this from the repair
      workDone: issue,
      partsReplaced,
      days,
      startDate,
      endDate,
      terms: `${days} days warranty on parts and labor for the specific repair.`,
      status: 'Active',
      notes: '',
      customerSignature: currentSignature
    };

    addWarranty(newWarranty);
    setShowNewWarranty(false);
    resetForm();
    
    confirmAction('Warranty created successfully. Would you like to print the certificate?', () => {
      handlePrintWarranty(newWarranty);
    });
  };

  const handleEdit = (warranty: WarrantyType) => {
    setEditingWarranty(warranty);
    setRepairId(warranty.repairId || '');
    setCustomerName(customers.find(c => c.id === warranty.customerId)?.name || '');
    setDeviceBrand(warranty.deviceType);
    setDeviceModel(warranty.deviceModel);
    setSerialNumber(warranty.serialNumber);
    setIssue(warranty.workDone);
    setPartsReplaced(warranty.partsReplaced);
    setDays(warranty.days);
    setStartDate(warranty.startDate);
    setEndDate(warranty.endDate);
    setSignature(warranty.customerSignature);
    setShowNewWarranty(true);
  };

  const handleDelete = (id: string) => {
    confirmAction('Are you sure you want to delete this warranty?', () => {
      deleteWarranty(id);
    });
  };

  const resetForm = () => {
    setEditingWarranty(null);
    setRepairId('');
    setCustomerName('');
    setCustomerPhone('');
    setDeviceBrand('iPhone');
    setDeviceModel('');
    setSerialNumber('');
    setIssue('');
    setPartsReplaced('');
    setDays(30);
    setStartDate(new Date().toISOString().split('T')[0]);
    setSignature(undefined);
    if (sigCanvas.current) {
      sigCanvas.current.clear();
    }
  };

  const handlePrintWarranty = (warranty: WarrantyType) => {
    const customer = customers.find(c => c.id === warranty.customerId);
    const repair = repairs.find(r => r.id === warranty.repairId);
    
    const printContent = `
      <div style="font-family: sans-serif; padding: 40px; max-width: 800px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px;">
          <h1 style="margin: 0; color: #333;">${settings.shopName}</h1>
          <p style="color: #666; margin: 5px 0;">${settings.address}</p>
          <p style="color: #666; margin: 5px 0;">${settings.phone}</p>
          <h2 style="margin-top: 20px; color: #1a56db;">WARRANTY CERTIFICATE</h2>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
          <div>
            <p><strong>Certificate ID:</strong> ${warranty.id}</p>
            <p><strong>Date Issued:</strong> ${new Date(warranty.startDate).toLocaleDateString()}</p>
            <p><strong>Valid Until:</strong> ${new Date(warranty.endDate).toLocaleDateString()}</p>
          </div>
          <div style="text-align: right;">
            <p><strong>Customer:</strong> ${customer?.name || customerName || 'N/A'}</p>
            <p><strong>Phone:</strong> ${customer?.phone || customerPhone || 'N/A'}</p>
          </div>
        </div>

        <div style="margin-bottom: 30px; background-color: #f9f9f9; padding: 20px; border-radius: 8px;">
          <h3 style="margin-top: 0; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Device Information</h3>
          <p><strong>Device:</strong> ${warranty.deviceModel}</p>
          ${repair?.serialNumber ? `<p><strong>Serial/IMEI:</strong> ${repair.serialNumber}</p>` : ''}
          <p><strong>Repair Ticket:</strong> ${warranty.repairId || 'N/A'}</p>
          <p><strong>Issue Repaired:</strong> ${repair?.problem || issue || 'N/A'}</p>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="border-bottom: 1px solid #ddd; padding-bottom: 10px;">Warranty Terms & Conditions</h3>
          <p style="line-height: 1.6; color: #444;">
            This certificate entitles the bearer to a limited warranty covering defects in parts and workmanship for the specific repair performed, valid for the period stated above.
          </p>
          <ul style="line-height: 1.6; color: #444;">
            <li>Warranty covers only the specific parts replaced and labor performed during the original repair.</li>
            <li>Warranty is void if the device shows signs of physical damage, liquid damage, or unauthorized tampering after the repair.</li>
            <li>This certificate must be presented to claim warranty service.</li>
            <li>${warranty.terms}</li>
          </ul>
        </div>

        <div style="margin-top: 60px; display: flex; justify-content: space-between;">
          <div style="width: 40%; border-top: 1px solid #333; text-align: center; padding-top: 10px;">
            <p style="margin: 0;">Authorized Signature</p>
          </div>
          <div style="width: 40%; text-align: center;">
            ${warranty.customerSignature ? `<img src="${warranty.customerSignature}" style="max-height: 50px; margin-bottom: 5px;" />` : '<div style="height: 55px;"></div>'}
            <div style="border-top: 1px solid #333; padding-top: 10px;">
              <p style="margin: 0;">Customer Signature</p>
            </div>
          </div>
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Warranty</h1>
          <p className="text-sm text-gray-400 mt-1">Manage warranty certificates for repairs.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowNewWarranty(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" /> New Certificate
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search by ID, customer, or device..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#111827] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
        />
      </div>

      <div className="bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-gray-500 uppercase bg-[#111827] border-b border-gray-800">
              <tr>
                <th className="px-6 py-4 font-medium">Warranty ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Device</th>
                <th className="px-6 py-4 font-medium">Valid Until</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredWarranties.map(warranty => {
                const customer = customers.find(c => c.id === warranty.customerId);
                const isExpired = new Date(warranty.endDate) < new Date();
                
                return (
                  <tr key={warranty.id} className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 font-medium text-blue-400">{warranty.id}</td>
                    <td className="px-6 py-4 text-gray-200">{customer?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-gray-300">{warranty.deviceModel}</td>
                    <td className="px-6 py-4 text-gray-400">{new Date(warranty.endDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      {isExpired ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                          Expired
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handlePrintWarranty(warranty)}
                          className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" 
                          title="Print Certificate"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleEdit(warranty)}
                          className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" 
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(warranty.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" 
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredWarranties.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <ShieldCheck className="w-12 h-12 text-gray-700 mb-4" />
                      <p className="text-lg font-medium text-gray-400">No warranty certificates found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewWarranty && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center sticky top-0 bg-[#111827] z-10">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-blue-500" /> {editingWarranty ? 'Edit Warranty Certificate' : 'New Warranty Certificate'}
              </h2>
              <button onClick={() => setShowNewWarranty(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-blue-500 uppercase tracking-wider">Link to Repair (Optional)</label>
                <select 
                  value={repairId}
                  onChange={(e) => setRepairId(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select a repair ticket...</option>
                  {repairs.map(r => (
                    <option key={r.id} value={r.id}>{r.id} - {r.deviceType} {r.deviceModel} ({customers.find(c => c.id === r.customerId)?.name || 'Unknown'})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Customer Name *</label>
                    <input 
                      type="text" 
                      value={customerName ?? ''}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Phone</label>
                    <input 
                      type="text" 
                      value={customerPhone ?? ''}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider">Device Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Device Type *</label>
                    <select 
                      value={deviceBrand ?? ''}
                      onChange={(e) => setDeviceBrand(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option>iPhone</option>
                      <option>Samsung</option>
                      <option>Tablet</option>
                      <option>Laptop</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Device Model *</label>
                    <input 
                      type="text" 
                      value={deviceModel ?? ''}
                      onChange={(e) => setDeviceModel(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                      placeholder="e.g. iPhone 14 Pro" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Serial / IMEI</label>
                    <input 
                      type="text" 
                      value={serialNumber ?? ''}
                      onChange={(e) => setSerialNumber(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-medium text-gray-300">Work Done / What Was Fixed *</label>
                    <textarea 
                      value={issue ?? ''}
                      onChange={(e) => setIssue(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 min-h-[80px]" 
                      placeholder="Describe what was repaired..."
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-medium text-gray-300">Parts Replaced</label>
                    <input 
                      type="text" 
                      value={partsReplaced ?? ''}
                      onChange={(e) => setPartsReplaced(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                      placeholder="List parts replaced..." 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider">Warranty Period</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Days *</label>
                    <input 
                      type="number" 
                      value={days ?? ''}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Start Date *</label>
                    <input 
                      type="date" 
                      value={startDate ?? ''}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">End Date (auto)</label>
                    <input 
                      type="date" 
                      value={endDate ?? ''}
                      disabled 
                      className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-gray-500 cursor-not-allowed" 
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider">Customer Signature</h3>
                <div className="bg-[#1f2937] border border-gray-700 rounded-xl p-2 relative">
                  {signature && !sigCanvas.current?.isEmpty() ? (
                    <div className="relative">
                      <img src={signature} alt="Customer Signature" className="max-h-32 mx-auto" />
                      <button 
                        onClick={() => setSignature(undefined)}
                        className="absolute top-0 right-0 p-1 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20"
                      >
                        Clear
                      </button>
                    </div>
                  ) : (
                    <div>
                      <SignatureCanvas 
                        ref={sigCanvas}
                        penColor="white"
                        canvasProps={{ className: 'w-full h-32 cursor-crosshair' }}
                      />
                      <button 
                        type="button"
                        onClick={() => sigCanvas.current?.clear()}
                        className="absolute top-2 right-2 text-xs text-gray-400 hover:text-white"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3 sticky bottom-0 bg-[#111827]">
              <button onClick={() => setShowNewWarranty(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button 
                onClick={handleCreateWarranty}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" /> {editingWarranty ? 'Save Changes' : 'Create Warranty'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
