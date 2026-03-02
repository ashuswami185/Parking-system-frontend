import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Users,
  FileText,
  LogOut,
  Menu,
  X,
  Building2,
  Settings,
} from 'lucide-react';
import Breadcrumb from './Breadcrumb';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['admin', 'vendor', 'auditor'],
    },
    {
      name: 'Procurements',
      href: '/procurements',
      icon: ShoppingCart,
      roles: ['admin', 'vendor', 'auditor'],
    },
    {
      name: 'Payments',
      href: '/payments',
      icon: CreditCard,
      roles: ['admin', 'vendor', 'auditor'],
    },
    {
      name: 'Vendors',
      href: '/vendors',
      icon: Users,
      roles: ['admin'],
    },
    {
      name: 'MSE & GeM',
      href: '/mse-gem',
      icon: Building2,
      roles: ['admin', 'auditor'],
    },
    {
      name: 'Reports',
      href: '/reports',
      icon: FileText,
      roles: ['admin', 'auditor'],
    },
  ];

  const bottomNavigation = [
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      roles: ['admin', 'vendor', 'auditor'],
    },
  ];

  const filteredNavigation = navigation.filter((item) => {
    if (!user || !user.role) return false;
    return item.roles.includes(user.role);
  });

  const filteredBottomNav = bottomNavigation.filter((item) => {
    if (!user || !user.role) return false;
    return item.roles.includes(user.role);
  });

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 text-white transition-all duration-300 ease-in-out flex flex-col shadow-2xl`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-blue-700/50 bg-blue-800/30">
          {sidebarOpen && (
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">NEEPCO</h1>
              <p className="text-xs text-blue-300">Procurement Portal</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-blue-700 transition-all duration-200 hover:scale-110"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {filteredNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-lg'
                    : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'animate-pulse' : ''} />
                {sidebarOpen && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Navigation */}
        <div className="border-t border-blue-700/50 p-4 space-y-2">
          {filteredBottomNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-lg'
                    : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'animate-pulse' : ''} />
                {sidebarOpen && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </div>

        {/* User Info */}
        <div className="p-4 border-t border-blue-700/50 bg-blue-800/30">
          {sidebarOpen ? (
            <div className="mb-3">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-blue-200 capitalize">{user?.role}</p>
            </div>
          ) : null}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 w-full rounded-lg text-blue-100 hover:bg-blue-700 transition-all duration-200 hover:scale-105"
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-lg z-10 border-b-2 border-blue-100">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  {navigation.find((item) => item.href === location.pathname)?.name || 
                   bottomNavigation.find((item) => item.href === location.pathname)?.name || 
                   'Dashboard'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">Manage your operations efficiently</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize px-2 py-1 bg-blue-100 rounded-full inline-block">{user?.role}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg ring-4 ring-blue-100">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Breadcrumb />
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

