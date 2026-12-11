import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  User,
  Instagram,
  LayoutGrid,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    {
      label: 'Products',
      icon: Package,
      path: '/admin/products',
      children: [
        { label: 'Home Product Fields', icon: LayoutGrid, path: '/admin/home-sections' },
      ],
    },
    { label: 'Categories', icon: FolderTree, path: '/admin/categories' },
    { label: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
    { label: 'Enquiries Inbox', icon: Inbox, path: '/admin/enquiries' },
    {
      label: 'Site Settings',
      icon: Settings,
      path: '/admin/settings',
      children: [
        { label: 'Instagram & WhatsApp', icon: Instagram, path: '/admin/social' },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1B3B2B] text-brand-cream">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10">
        <Link to="/admin" className="block">
          <span className="font-serif text-xl font-bold tracking-tight text-brand-cream">
            OKHARI<span className="text-brand-gold">INDIA</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-gold-light block mt-0.5">
            Admin Management Console
          </span>
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto font-sans">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.path} className="space-y-1">
              <NavLink
                to={item.path}
                end={item.path === '/admin' || item.path === '/admin/settings' || item.path === '/admin/products'}
                onClick={() => setMobileSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-gold text-brand-forest shadow-xs'
                      : 'text-brand-cream/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>

              {item.children && (
                <div className="pl-5 space-y-1 border-l border-white/15 ml-5">
                  {item.children.map((sub) => {
                    const SubIcon = sub.icon;
                    return (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        onClick={() => setMobileSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                            isActive
                              ? 'bg-brand-gold text-brand-forest shadow-xs'
                              : 'text-brand-cream/75 hover:bg-white/10 hover:text-white'
                          }`
                        }
                      >
                        <SubIcon className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{sub.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer Utility links */}
      <div className="p-4 border-t border-white/10 space-y-2 text-xs font-sans">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-brand-cream/90 transition-colors"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-300 hover:bg-red-500/20 transition-colors text-left"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] font-sans flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 fixed inset-y-0 left-0 z-30 shadow-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm text-gray-800">
              OKHARIINDIA Store Operations
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg text-xs">
              <User className="w-3.5 h-3.5 text-brand-forest" />
              <span className="font-semibold text-gray-800">{user?.name}</span>
              <span className="text-[10px] bg-brand-forest text-brand-cream px-1.5 py-0.5 rounded font-bold uppercase">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Nested Page View */}
        <main className="p-4 sm:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

