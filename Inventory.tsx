import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Wrench, Users, Box, ShoppingCart, BarChart3, ShieldCheck, UserCog, Settings, LogOut, Bell, User, PackageSearch, Shield, Menu, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { cn } from '../lib/utils';

export default function Layout() {
  const { notifications, markNotificationsRead, currentUser, updateUser, logout } = useAppContext();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [adminName, setAdminName] = useState(currentUser?.name || '');
  const [adminEmail, setAdminEmail] = useState(currentUser?.email || '');
  const [adminPassword, setAdminPassword] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Technician', 'Sales', 'Viewer'] },
    { to: '/repairs', icon: Wrench, label: 'Repairs', roles: ['Admin', 'Technician', 'Viewer'] },
    { to: '/customers', icon: Users, label: 'Customers', roles: ['Admin', 'Sales', 'Viewer'] },
    { to: '/inventory', icon: Box, label: 'Inventory', roles: ['Admin', 'Sales', 'Viewer'] },
    { to: '/pos', icon: ShoppingCart, label: 'Sales / POS', roles: ['Admin', 'Sales', 'Viewer'] },
    { to: '/reports', icon: BarChart3, label: 'Reports', roles: ['Admin', 'Viewer'] },
    { to: '/warranty', icon: ShieldCheck, label: 'Warranty', roles: ['Admin', 'Technician', 'Sales', 'Viewer'] },
    { to: '/technicians', icon: UserCog, label: 'Technicians', roles: ['Admin', 'Viewer'] },
    { to: '/missing-parts', icon: PackageSearch, label: 'Missing Parts', roles: ['Admin', 'Technician', 'Viewer'] },
    { to: '/users', icon: Shield, label: 'User Management', roles: ['Admin', 'Viewer'] },
    { to: '/settings', icon: Settings, label: 'Settings', roles: ['Admin', 'Viewer'] },
  ];

  const filteredNavItems = navItems.filter(item => currentUser && item.roles.includes(currentUser.role));

  const handleSaveProfile = () => {
    if (currentUser) {
      updateUser(currentUser.id, {
        name: adminName,
        email: adminEmail,
        initials: adminName.substring(0, 2).toUpperCase(),
        ...(adminPassword ? { passwordHash: adminPassword } : {})
      });
      setShowEditProfile(false);
      setAdminPassword('');
      alert('Profile updated successfully!');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#0a0f1c] text-white overflow-hidden">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#111827] flex flex-col border-r border-gray-800 transition-transform duration-300 ease-in-out lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wrench className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white leading-tight">iRepair Express</h1>
              <p className="text-xs text-gray-400">Repair Management</p>
            </div>
          </div>
          <button 
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                isActive 
                  ? "bg-blue-600/10 text-blue-500" 
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800/50 cursor-pointer transition-colors" onClick={() => setShowEditProfile(true)}>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
              {currentUser?.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
              <p className="text-xs text-gray-400 truncate">{currentUser?.role}</p>
            </div>
            <Settings className="w-4 h-4 text-gray-400 hover:text-blue-400" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b border-gray-800 bg-[#0a0f1c] shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-gray-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-semibold text-white hidden sm:block">
              {/* Title handled by pages */}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-400 hover:text-white relative rounded-full hover:bg-gray-800 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-[#111827] rounded-xl shadow-xl border border-gray-800 z-50">
                  <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                    <h3 className="font-semibold text-white">Notifications</h3>
                    <button onClick={markNotificationsRead} className="text-xs text-blue-400 hover:text-blue-300">Mark all read</button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-sm text-gray-400">No notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={cn("p-4 border-b border-gray-800/50 hover:bg-gray-800/30", !n.read && "bg-blue-900/10")}>
                          <div className="flex items-start gap-3">
                            <div className={cn("w-2 h-2 mt-1.5 rounded-full", !n.read ? "bg-blue-500" : "bg-gray-600")} />
                            <div>
                              <p className="text-sm text-gray-200">{n.title}</p>
                              <p className="text-xs text-gray-500 mt-1">{n.time}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowProfile(!showProfile)}
                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white"
              >
                {currentUser?.initials}
              </button>
              {showProfile && (
                <div className="absolute right-0 mt-2 w-56 bg-[#111827] rounded-xl shadow-xl border border-gray-800 z-50">
                  <div className="p-4 border-b border-gray-800">
                    <p className="text-sm font-medium text-white">{currentUser?.name}</p>
                    <p className="text-xs text-gray-400">{currentUser?.email}</p>
                  </div>
                  <div className="p-2">
                    <button 
                      onClick={() => { setShowProfile(false); setShowEditProfile(true); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <User className="w-4 h-4" /> Edit Profile
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500" /> Edit Profile
              </h2>
              <button onClick={() => setShowEditProfile(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Name</label>
                <input 
                  type="text" 
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Email</label>
                <input 
                  type="email" 
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">New Password (leave blank to keep current)</label>
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" 
                  placeholder="Enter new password"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowEditProfile(false)} className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 transition-colors">Cancel</button>
              <button 
                onClick={handleSaveProfile}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
