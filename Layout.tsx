import React from 'react';
import { Smartphone, Wrench, CheckCircle, Package, AlertTriangle, ArrowRight, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { cn, formatCurrency } from '../lib/utils';

const data = [
  { name: 'Jan', revenue: 0 },
  { name: 'Feb', revenue: 0 },
  { name: 'Mar', revenue: 1132 },
  { name: 'Apr', revenue: 0 },
  { name: 'May', revenue: 0 },
  { name: 'Jun', revenue: 0 },
  { name: 'Jul', revenue: 0 },
  { name: 'Aug', revenue: 0 },
  { name: 'Sep', revenue: 0 },
  { name: 'Oct', revenue: 0 },
  { name: 'Nov', revenue: 0 },
  { name: 'Dec', revenue: 0 },
];

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#6366f1', '#8b5cf6'];

export default function Dashboard() {
  const { repairs, inventory, technicians, settings, updateRepair, sales, customers } = useAppContext();

  const today = new Date().toISOString().split('T')[0];
  const devicesToday = repairs.filter(r => r.createdAt.startsWith(today)).length;
  const inRepair = repairs.filter(r => r.status === 'In Repair').length;
  const ready = repairs.filter(r => r.status === 'Ready').length;
  const totalDevices = repairs.length;

  const lowStockItems = inventory.filter(i => i.quantity <= 5);

  const statusColors: Record<string, string> = {
    'Diagnosing': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    'Waiting for Parts': 'bg-red-500/10 text-red-500 border-red-500/20',
    'In Repair': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Ready': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Completed': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  };

  const statusData = [
    { name: 'Diagnosing', value: repairs.filter(r => r.status === 'Diagnosing').length },
    { name: 'Waiting for Parts', value: repairs.filter(r => r.status === 'Waiting for Parts').length },
    { name: 'In Repair', value: inRepair },
    { name: 'Ready', value: ready },
    { name: 'Completed', value: repairs.filter(r => r.status === 'Completed').length },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-orange-500/10 rounded-xl">
            <Smartphone className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Devices Today</p>
            <p className="text-2xl font-bold text-white">{devicesToday}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <Wrench className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">In Repair</p>
            <p className="text-2xl font-bold text-white">{inRepair}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-green-500/10 rounded-xl">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Ready for Pickup</p>
            <p className="text-2xl font-bold text-white">{ready}</p>
          </div>
        </div>
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl">
            <Package className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Total Devices</p>
            <p className="text-2xl font-bold text-white">{totalDevices}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <div className="lg:col-span-2 bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">Profit Overview</h3>
            <span className="text-sm text-green-400 flex items-center gap-1">
              <BarChart3 className="w-4 h-4" /> Monthly Revenue
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value, settings.currency)} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Repair Status */}
        <div className="bg-[#111827] p-6 rounded-2xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Repair Status</h3>
          <div className="h-48 flex justify-center items-center">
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
          </div>
          <div className="mt-4 space-y-2">
            {statusData.map((entry, index) => (
              <div key={entry.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-gray-400">{entry.name}</span>
                </div>
                <span className="text-white font-medium">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Repairs */}
          <div className="bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Recent Repairs</h3>
              <Link to="/repairs" className="text-sm text-blue-500 hover:text-blue-400 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-gray-500 uppercase bg-[#111827]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Repair ID</th>
                    <th className="px-6 py-4 font-medium">Device</th>
                    <th className="px-6 py-4 font-medium">Customer</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {repairs.slice(0, 5).map(repair => {
                    const customer = customers.find(c => c.id === repair.customerId);
                    return (
                      <tr key={repair.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-blue-400">{repair.id}</td>
                        <td className="px-6 py-4 text-gray-300">{repair.deviceModel}</td>
                        <td className="px-6 py-4 text-gray-300">{customer?.name || 'Unknown'}</td>
                        <td className="px-6 py-4">
                          <select
                            value={repair.status}
                            onChange={(e) => updateRepair(repair.id, { status: e.target.value as any })}
                            className={cn("px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50", statusColors[repair.status])}
                          >
                            <option value="Diagnosing" className="bg-[#111827] text-gray-200">Diagnosing</option>
                            <option value="Waiting for Parts" className="bg-[#111827] text-gray-200">Waiting for Parts</option>
                            <option value="In Repair" className="bg-[#111827] text-gray-200">In Repair</option>
                            <option value="Ready" className="bg-[#111827] text-gray-200">Ready</option>
                            <option value="Completed" className="bg-[#111827] text-gray-200">Completed</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-green-400 font-medium">{formatCurrency(repair.estimatedCost, settings.currency)}</td>
                      </tr>
                    );
                  })}
                  {repairs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No recent repairs found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Recent Sales</h3>
              <Link to="/pos" className="text-sm text-blue-500 hover:text-blue-400 flex items-center gap-1">
                New Sale <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-gray-500 uppercase bg-[#111827]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Sale ID</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Customer</th>
                    <th className="px-6 py-4 font-medium">Items</th>
                    <th className="px-6 py-4 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {sales.slice(0, 5).map(sale => {
                    const customer = customers.find(c => c.id === sale.customerId);
                    return (
                      <tr key={sale.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-blue-400">{sale.id}</td>
                        <td className="px-6 py-4 text-gray-300">{new Date(sale.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4 text-gray-300">{customer?.name || 'Walk-in'}</td>
                        <td className="px-6 py-4 text-gray-300">{sale.items.length} items</td>
                        <td className="px-6 py-4 text-green-400 font-medium">{formatCurrency(sale.total, settings.currency)}</td>
                      </tr>
                    );
                  })}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No recent sales found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Low Stock Alerts */}
          <div className="bg-[#111827] rounded-2xl border border-gray-800 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" /> Low Stock Alerts
              </h3>
              <span className="bg-red-500/10 text-red-500 text-xs font-bold px-2 py-1 rounded-full">{lowStockItems.length}</span>
            </div>
            <div className="space-y-3">
              {lowStockItems.length > 0 ? (
                lowStockItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-red-500/5 rounded-xl border border-red-500/10">
                    <div>
                      <p className="text-sm font-medium text-gray-200">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    <span className="text-red-400 font-bold">{item.quantity} left</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">All stock levels OK</p>
              )}
            </div>
          </div>

          {/* Top Technicians */}
          <div className="bg-[#111827] rounded-2xl border border-gray-800 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Top Technicians</h3>
              <Link to="/technicians" className="text-gray-400 hover:text-white"><ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="space-y-4">
              {technicians.length > 0 ? (
                technicians.slice(0, 3).map(tech => {
                  const completed = repairs.filter(r => r.technicianId === tech.id && r.status === 'Completed').length;
                  return (
                    <div key={tech.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white">
                        {tech.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-200">{tech.name}</p>
                        <p className="text-xs text-gray-500">{completed} repairs completed</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No technicians yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
