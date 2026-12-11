import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  AlertTriangle,
  ArrowRight,
  Inbox,
  Package,
} from 'lucide-react';
import { fetchDashboardStats } from '../../api/admin.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';

export const AdminDashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: fetchDashboardStats,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl bg-white" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl bg-white" />
      </div>
    );
  }

  const stats = data?.data || {
    metrics: {
      totalRevenue: 0,
      totalOrders: 0,
      placedOrders: 0,
      deliveredOrders: 0,
      pendingEnquiries: 0,
    },
    lowStockItems: [],
    recentOrders: [],
    recentEnquiries: [],
  };

  const { metrics, lowStockItems, recentOrders, recentEnquiries } = stats;

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Page Heading */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Live financial metrics, inventory warnings, and order processing stream.
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Sales</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">
            {formatCurrency(metrics.totalRevenue)}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
            From verified paid orders
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">{metrics.totalOrders}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">
            {metrics.deliveredOrders} delivered to customers
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Action Needed</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">{metrics.placedOrders}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">
            Orders pending packing/dispatch
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Enquiries</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-700 mt-2">
            {metrics.pendingEnquiries}
          </div>
          <span className="text-[11px] text-gray-500 mt-1 block">B2B, Gifting & Support</span>
        </div>
      </div>

      {/* Low Stock Warning Banner if any variants have stock <= 10 */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <h3 className="text-sm font-bold">Low Stock Warning (Variants Stock &le; 10 units)</h3>
            </div>
            <Link
              to="/admin/products"
              className="text-xs font-bold text-amber-900 hover:underline"
            >
              Manage Inventory ➔
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockItems.map((item, idx) => (
              <div
                key={idx}
                className="bg-white p-3 rounded-lg border border-amber-200 flex items-center justify-between text-xs"
              >
                <div>
                  <strong className="block text-gray-900 truncate max-w-[180px]">
                    {item.productName}
                  </strong>
                  <span className="text-[11px] text-gray-500">
                    {item.variantLabel} ({item.sku})
                  </span>
                </div>
                <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  {item.stock} left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders & Enquiries Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-brand-forest" />
              <h3 className="text-sm font-bold text-gray-900">Recent Customer Orders</h3>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-brand-gold hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-400">
                      No orders recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4 font-mono font-bold text-brand-forest">
                        <Link to={`/admin/orders`} className="hover:underline">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-900 block">
                          {order.customer?.name}
                        </span>
                        <span className="text-[11px] text-gray-500">{order.customer?.phone}</span>
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="uppercase text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                          {order.payment?.method}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Enquiries Box */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 shadow-xs flex flex-col">
          <div className="p-5 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-purple-700" />
              <h3 className="text-sm font-bold text-gray-900">Recent Inquiries</h3>
            </div>
            <Link
              to="/admin/enquiries"
              className="text-xs font-semibold text-brand-gold hover:underline"
            >
              Inbox ➔
            </Link>
          </div>

          <div className="p-4 space-y-3 flex-1 overflow-y-auto">
            {recentEnquiries.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">No recent inquiries.</p>
            ) : (
              recentEnquiries.map((enq) => (
                <div
                  key={enq._id}
                  className="p-3 rounded-lg border border-gray-100 bg-gray-50/50 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-gray-900 font-bold">{enq.name}</strong>
                    <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                      {enq.type}
                    </span>
                  </div>
                  {enq.company && (
                    <span className="text-[11px] text-gray-600 block">{enq.company}</span>
                  )}
                  <p className="text-gray-500 line-clamp-2 mt-1">{enq.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

