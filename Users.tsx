import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, DollarSign, Wrench, PieChart as PieChartIcon, Activity, Printer, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';

const revenueData = [
  { name: 'Jan', sales: 0, repairs: 0 },
  { name: 'Feb', sales: 0, repairs: 0 },
  { name: 'Mar', sales: 500, repairs: 632 },
  { name: 'Apr', sales: 0, repairs: 0 },
  { name: 'May', sales: 0, repairs: 0 },
  { name: 'Jun', sales: 0, repairs: 0 },
  { name: 'Jul', sales: 0, repairs: 0 },
  { name: 'Aug', sales: 0, repairs: 0 },
  { name: 'Sep', sales: 0, repairs: 0 },
  { name: 'Oct', sales: 0, repairs: 0 },
  { name: 'Nov', sales: 0, repairs: 0 },
  { name: 'Dec', sales: 0, repairs: 0 },
];

const deviceData = [
  { name: 'iPhone', value: 1 },
  { name: 'Samsung', value: 0 },
  { name: 'Tablet', value: 0 },
  { name: 'Laptop', value: 0 },
  { name: 'Other', value: 0 },
];

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#6366f1', '#8b5cf6'];

export default function Reports() {
  const { repairs, sales, technicians, settings, inventory, warranties, missingItems, customers } = useAppContext();
  
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'year' | 'custom'>('today');
  const [customStartDate, setCustomStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [customEndDate, setCustomEndDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredData = useMemo(() => {
    const now = new Date();
    let start = new Date();
    let end = new Date();

    switch (dateRange) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
        start.setDate(now.getDate() - now.getDay());
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end.setHours(23, 59, 59, 999);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end.setHours(23, 59, 59, 999);
        break;
      case 'custom':
        start = new Date(customStartDate);
        start.setHours(0, 0, 0, 0);
        end = new Date(customEndDate);
        end.setHours(23, 59, 59, 999);
        break;
    }

    const filteredSales = sales.filter(s => {
      const date = new Date(s.createdAt);
      return date >= start && date <= end;
    });

    const filteredRepairs = repairs.filter(r => {
      const date = new Date(r.createdAt);
      return date >= start && date <= end;
    });

    const filteredWarranties = warranties.filter(w => {
      const date = new Date(w.startDate);
      return date >= start && date <= end;
    });

    const filteredMissingItems = missingItems.filter(m => {
      const date = new Date(m.createdAt);
      return date >= start && date <= end;
    });

    const filteredCustomers = customers.filter(c => {
      const date = new Date(c.createdAt);
      return date >= start && date <= end;
    });

    return { sales: filteredSales, repairs: filteredRepairs, warranties: filteredWarranties, missingItems: filteredMissingItems, customers: filteredCustomers, start, end };
  }, [sales, repairs, warranties, missingItems, customers, dateRange, customStartDate, customEndDate]);

  const today = new Date().toISOString().split('T')[0];
  
  // Calculate actual revenue from sales and repairs
  const todaySales = sales.filter(s => s.createdAt.startsWith(today)).reduce((sum, s) => sum + s.total, 0);
  const todayRepairs = repairs.filter(r => r.createdAt.startsWith(today)).reduce((sum, r) => sum + (r.estimatedCost || 0), 0);
  const todayRevenue = todaySales + todayRepairs;
  
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlySales = sales.filter(s => s.createdAt.startsWith(currentMonth)).reduce((sum, s) => sum + s.total, 0);
  const monthlyRepairs = repairs.filter(r => r.createdAt.startsWith(currentMonth)).reduce((sum, r) => sum + (r.estimatedCost || 0), 0);
  const monthlyRevenue = monthlySales + monthlyRepairs;
  
  const totalSales = filteredData.sales.reduce((sum, s) => sum + s.total, 0);
  const totalRepairs = filteredData.repairs.reduce((sum, r) => sum + (r.estimatedCost || 0), 0);
  const totalRevenue = totalSales + totalRepairs;
  
  const completedRepairs = filteredData.repairs.filter(r => r.status === 'Completed').length;

  const statusData = [
    { name: 'Diagnosing', value: filteredData.repairs.filter(r => r.status === 'Diagnosing').length },
    { name: 'Waiting for Parts', value: filteredData.repairs.filter(r => r.status === 'Waiting for Parts').length },
    { name: 'In Repair', value: filteredData.repairs.filter(r => r.status === 'In Repair').length },
    { name: 'Ready', value: filteredData.repairs.filter(r => r.status === 'Ready').length },
    { name: 'Completed', value: completedRepairs },
  ].filter(d => d.value > 0);

  const handlePrintReport = () => {
    // Generate itemized sales list
    const itemizedSales = filteredData.sales.flatMap(sale => sale.items).reduce((acc, item) => {
      const existing = acc.find(i => i.itemId === item.itemId);
      if (existing) {
        existing.quantity += item.quantity;
        existing.total += item.price * item.quantity;
      } else {
        const invItem = inventory.find(inv => inv.id === item.itemId);
        acc.push({
          itemId: item.itemId,
          name: invItem ? invItem.name : 'Unknown Item',
          quantity: item.quantity,
          total: item.price * item.quantity
        });
      }
      return acc;
    }, [] as { itemId: string, name: string, quantity: number, total: number }[]);

    const printContent = `
      <div style="font-family: sans-serif; padding: 40px; max-width: 800px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 40px;">
          <h1 style="margin: 0;">${settings.shopName}</h1>
          <p style="color: #666; margin: 5px 0;">Business Performance Report</p>
          <p style="color: #666; margin: 5px 0;">Period: ${filteredData.start.toLocaleDateString()} to ${filteredData.end.toLocaleDateString()}</p>
          <p style="color: #666; margin: 5px 0;">Generated: ${new Date().toLocaleString()}</p>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px;">
          <div>
            <h3 style="margin: 0 0 10px 0; color: #333;">Revenue Summary</h3>
            <p style="margin: 5px 0;"><strong>Period Sales:</strong> ${formatCurrency(totalSales, settings.currency)}</p>
            <p style="margin: 5px 0;"><strong>Period Repairs:</strong> ${formatCurrency(totalRepairs, settings.currency)}</p>
            <p style="margin: 5px 0; font-size: 1.2em;"><strong>Total Revenue:</strong> ${formatCurrency(totalRevenue, settings.currency)}</p>
          </div>
          <div>
            <h3 style="margin: 0 0 10px 0; color: #333;">Activity Summary</h3>
            <p style="margin: 5px 0;"><strong>Total Repairs:</strong> ${filteredData.repairs.length} (${completedRepairs} completed)</p>
            <p style="margin: 5px 0;"><strong>New Customers:</strong> ${filteredData.customers.length}</p>
            <p style="margin: 5px 0;"><strong>Warranties Issued:</strong> ${filteredData.warranties.length}</p>
            <p style="margin: 5px 0;"><strong>Parts Ordered/Missing:</strong> ${filteredData.missingItems.length}</p>
          </div>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">Itemized Sales (What was sold)</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f9f9f9;">
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Item Name</th>
                <th style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">Qty Sold</th>
                <th style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              ${itemizedSales.length > 0 ? itemizedSales.map(item => `
                <tr>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                  <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee;">${item.quantity}</td>
                  <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee;">${formatCurrency(item.total, settings.currency)}</td>
                </tr>
              `).join('') : '<tr><td colspan="3" style="padding: 10px; text-align: center; color: #666;">No items sold in this period</td></tr>'}
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">Repairs Performed (What was fixed)</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f9f9f9;">
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Ticket</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Device</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Issue</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Status</th>
                <th style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">Est. Cost</th>
              </tr>
            </thead>
            <tbody>
              ${filteredData.repairs.length > 0 ? filteredData.repairs.map(repair => `
                <tr>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${repair.id}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${repair.deviceType} ${repair.deviceModel}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${repair.problem}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${repair.status}</td>
                  <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee;">${formatCurrency(repair.estimatedCost || 0, settings.currency)}</td>
                </tr>
              `).join('') : '<tr><td colspan="5" style="padding: 10px; text-align: center; color: #666;">No repairs in this period</td></tr>'}
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">Missing Parts & Orders</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f9f9f9;">
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Part Name</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Supplier</th>
                <th style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">Qty</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredData.missingItems.length > 0 ? filteredData.missingItems.map(item => `
                <tr>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.supplier}</td>
                  <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee;">${item.quantityNeeded}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.status}</td>
                </tr>
              `).join('') : '<tr><td colspan="4" style="padding: 10px; text-align: center; color: #666;">No missing parts recorded in this period</td></tr>'}
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">Warranties Issued</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f9f9f9;">
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Device</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Work Done</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Duration</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredData.warranties.length > 0 ? filteredData.warranties.map(warranty => `
                <tr>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${warranty.deviceModel}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${warranty.workDone}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${warranty.days} days</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${warranty.status}</td>
                </tr>
              `).join('') : '<tr><td colspan="4" style="padding: 10px; text-align: center; color: #666;">No warranties issued in this period</td></tr>'}
            </tbody>
          </table>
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-sm text-gray-400 mt-1">Business performance overview</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-1 flex items-center">
            <button
              onClick={() => setDateRange('today')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${dateRange === 'today' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Today
            </button>
            <button
              onClick={() => setDateRange('week')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${dateRange === 'week' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              This Week
            </button>
            <button
              onClick={() => setDateRange('month')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${dateRange === 'month' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              This Month
            </button>
            <button
              onClick={() => setDateRange('year')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${dateRange === 'year' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              This Year
            </button>
            <button
              onClick={() => setDateRange('custom')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${dateRange === 'custom' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Custom
            </button>
          </div>
          
          {dateRange === 'custom' && (
            <div className="flex items-center gap-2 bg-[#111827] border border-gray-800 rounded-xl p-1">
              <input 
                type="date" 
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-transparent border-none text-white text-sm focus:ring-0 px-2 py-1"
              />
              <span className="text-gray-500">-</span>
              <input 
                type="date" 
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-transparent border-none text-white text-sm focus:ring-0 px-2 py-1"
              />
            </div>
          )}

          <button 
            onClick={handlePrintReport}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-green-500/10 rounded-xl">
            <DollarSign className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Today's Revenue</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(todayRevenue, settings.currency)}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <TrendingUp className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Monthly Revenue</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(monthlyRevenue, settings.currency)}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl">
            <BarChart3 className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Period Revenue</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalRevenue, settings.currency)}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-orange-500/10 rounded-xl">
            <Wrench className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Period Completed Repairs</p>
            <p className="text-2xl font-bold text-white">{completedRepairs}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Monthly Revenue (2026)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }}
                  cursor={{ fill: '#1f2937', opacity: 0.4 }}
                />
                <Bar dataKey="sales" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                <Bar dataKey="repairs" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="w-3 h-3 rounded-full bg-blue-500" /> Sales
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="w-3 h-3 rounded-full bg-green-500" /> Repairs
            </div>
          </div>
        </div>

        {/* Repair Status Distribution */}
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Repair Status Distribution</h3>
          <div className="h-64 flex justify-center items-center">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500">No active repairs</p>
            )}
            <div className="ml-8 space-y-3">
              {statusData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-gray-400 w-32">{entry.name}</span>
                  <span className="text-white font-medium">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Repairs by Device Type */}
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Repairs by Device Type</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deviceData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                <XAxis type="number" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }}
                  cursor={{ fill: '#1f2937', opacity: 0.4 }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technician Performance */}
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Technician Performance (Period)</h3>
          <div className="space-y-4">
            {technicians.length > 0 ? (
              technicians.map(tech => {
                const techRepairs = filteredData.repairs.filter(r => r.technicianId === tech.id);
                const completed = techRepairs.filter(r => r.status === 'Completed').length;
                const total = techRepairs.length;
                const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
                
                return (
                  <div key={tech.id} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-200 font-medium">{tech.name}</span>
                      <span className="text-gray-400">{completed} / {total} completed</span>
                    </div>
                    <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-500">
                No technicians yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
