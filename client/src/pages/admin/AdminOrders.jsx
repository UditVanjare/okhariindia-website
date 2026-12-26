import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShoppingBag,
  Search,
  Truck,
  Eye,
  Printer,
  X,
  CheckCircle2,
  Clock,
  Package,
} from 'lucide-react';
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
  updateAdminOrderTracking,
  reviewAdminOrderCancellation,
} from '../../api/admin.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';
import BrandLogo from '../../components/common/BrandLogo.jsx';

export const AdminOrders = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingForm, setTrackingForm] = useState({ courier: '', number: '', url: '' });
  const [adminCancelNote, setAdminCancelNote] = useState('');

  const isCancelTab = statusFilter === 'cancel_requests';

  const { data, isLoading } = useQuery({
    queryKey: ['adminOrders', { status: statusFilter, q: searchQuery }],
    queryFn: () =>
      fetchAdminOrders({
        status: statusFilter !== 'all' && !isCancelTab ? statusFilter : undefined,
        cancellationStatus: isCancelTab ? 'pending' : undefined,
        q: searchQuery || undefined,
      }),
  });

  const orders = data?.data || [];

  const statusMutation = useMutation({
    mutationFn: ({ id, status, adminNotes }) => updateAdminOrderStatus(id, { status, adminNotes }),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['adminOrders']);
      if (selectedOrder && res?.data) {
        setSelectedOrder(res.data);
      }
    },
  });

  const cancelReviewMutation = useMutation({
    mutationFn: ({ id, action, adminResponse }) =>
      reviewAdminOrderCancellation(id, { action, adminResponse }),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['adminOrders']);
      setAdminCancelNote('');
      if (selectedOrder && res?.data) {
        setSelectedOrder(res.data);
      }
    },
  });

  const trackingMutation = useMutation({
    mutationFn: ({ id, data }) => updateAdminOrderTracking(id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['adminOrders']);
      if (selectedOrder && res?.data) {
        setSelectedOrder(res.data);
      }
      alert('Tracking information updated and order marked shipped!');
    },
  });

  const handleStatusChange = (newStatus) => {
    if (!selectedOrder) return;
    statusMutation.mutate({ id: selectedOrder._id, status: newStatus });
  };

  const handleTrackingSubmit = (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    trackingMutation.mutate({ id: selectedOrder._id, data: trackingForm });
  };

  const handlePrint = () => {
    window.print();
  };

  const statuses = [
    { id: 'all', label: 'All Orders' },
    { id: 'pending_payment', label: 'Payment Pending' },
    { id: 'placed', label: 'Placed (New)' },
    { id: 'packed', label: 'Packed' },
    { id: 'shipped', label: 'In Transit' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancel_requests', label: 'Cancel Requests' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Orders & Fulfillment</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Process incoming orders, print GST tax invoices, and assign AWB courier numbers.
          </p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-4">
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
          {statuses.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                statusFilter === s.id
                  ? 'bg-brand-forest text-brand-cream shadow-xs'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, customer name, or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No matching orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4">
                        <strong className="font-mono text-brand-forest font-bold block">
                          {ord.orderNumber}
                        </strong>
                        <span className="text-[10px] text-gray-400">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <strong className="text-gray-900 block">{ord.customer?.name}</strong>
                        <span className="text-[11px] text-gray-500">{ord.customer?.phone}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-gray-800 font-medium">
                          {ord.items?.length || 0} items
                        </span>
                        <div className="text-[10px] text-gray-400 truncate max-w-[140px]">
                          {ord.items?.map((i) => i.name).join(', ')}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-gray-900">
                        {formatCurrency(ord.total)}
                      </td>

                      <td className="py-3 px-4">
                        <span className="uppercase text-[10px] font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          {ord.payment?.method} ({ord.payment?.status})
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                            {ord.status}
                          </span>
                          {ord.cancellationRequest?.status === 'pending' &&
                            ord.status !== 'cancelled' && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded">
                                Cancel Req
                              </span>
                            )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(ord);
                            setAdminCancelNote(ord.cancellationRequest?.adminResponse || '');
                            setTrackingForm({
                              courier: ord.tracking?.courier || 'BlueDart Express',
                              number: ord.tracking?.number || '',
                              url: ord.tracking?.url || '',
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-brand-forest text-brand-cream px-3 py-1.5 rounded-lg hover:bg-brand-forest-dark"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Process</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ORDER DETAIL & GST INVOICE MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setSelectedOrder(null)} />
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-gray-900">
                    Order Details: {selectedOrder.orderNumber}
                  </h3>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-gray-300 px-3 py-1 rounded-md text-gray-700 hover:bg-gray-100"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Printable Body Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs printable-invoice">
                {/* Print Invoice Header */}
                <div className="border-b border-gray-200 pb-4 flex justify-between items-start">
                  <div>
                    <div className="mb-1">
                      <BrandLogo variant="light" size="sm" />
                    </div>
                    <p className="text-gray-500 text-[11px] mt-0.5">
                      236 P.H. No. 72, House No. 189 to End,<br />
                      Dhamangaon, Betul, Madhya Pradesh - 460220<br />
                      Phone: +91 89895 25595 / +91 78981 74528 · Email: okhariindia@gmail.com
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold block">{selectedOrder.orderNumber}</span>
                    <span className="text-gray-500 text-[11px]">
                      Date: {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Status Updater Bar */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 no-print">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-700">Update Order Status:</span>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="p-1.5 rounded-lg border border-gray-300 bg-white font-bold text-brand-forest"
                    >
                      <option value="pending_payment">Pending Payment</option>
                      <option value="placed">Placed</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Customer Cancellation Request Review */}
                {selectedOrder.cancellationRequest?.status &&
                  selectedOrder.cancellationRequest.status !== 'none' && (
                    <div
                      className={`p-4 rounded-xl border space-y-2.5 no-print ${
                        selectedOrder.cancellationRequest.status === 'pending'
                          ? 'bg-amber-50 border-amber-300'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-bold text-gray-900">
                          Customer Cancellation Request ({selectedOrder.cancellationRequest.status.toUpperCase()})
                        </strong>
                        {selectedOrder.cancellationRequest.requestedAt && (
                          <span className="text-[11px] text-gray-500">
                            {new Date(selectedOrder.cancellationRequest.requestedAt).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-700">
                        <strong>Reason:</strong> {selectedOrder.cancellationRequest.reason}
                      </p>

                      {selectedOrder.cancellationRequest.status === 'pending' && (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={adminCancelNote}
                            onChange={(e) => setAdminCancelNote(e.target.value)}
                            placeholder="Optional note to customer (e.g. refund or dispatch status)..."
                            className="w-full p-2 rounded-lg border border-amber-200 bg-white text-xs"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={cancelReviewMutation.isPending}
                              onClick={() =>
                                cancelReviewMutation.mutate({
                                  id: selectedOrder._id,
                                  action: 'approve',
                                  adminResponse: adminCancelNote,
                                })
                              }
                              className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white font-semibold text-xs hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                            >
                              Approve & Cancel Order
                            </button>
                            <button
                              type="button"
                              disabled={cancelReviewMutation.isPending}
                              onClick={() =>
                                cancelReviewMutation.mutate({
                                  id: selectedOrder._id,
                                  action: 'reject',
                                  adminResponse: adminCancelNote,
                                })
                              }
                              className="px-3.5 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-gray-100 disabled:opacity-60 cursor-pointer"
                            >
                              Decline Request
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {/* Shipping & Customer Details */}
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div>
                    <strong className="block text-gray-700 font-bold mb-1">Customer Info:</strong>
                    <p>{selectedOrder.customer?.name}</p>
                    <p className="text-gray-500">{selectedOrder.customer?.email}</p>
                    <p className="text-gray-500">{selectedOrder.customer?.phone}</p>
                  </div>
                  <div>
                    <strong className="block text-gray-700 font-bold mb-1">Shipping Destination:</strong>
                    <p>{selectedOrder.shippingAddress?.line1}</p>
                    {selectedOrder.shippingAddress?.line2 && <p>{selectedOrder.shippingAddress.line2}</p>}
                    <p>
                      {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                    </p>
                  </div>
                </div>

                {/* Items Table */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3">Pack</th>
                        <th className="py-2.5 px-3 text-center">Qty</th>
                        <th className="py-2.5 px-3 text-right">Rate</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-semibold">{item.name}</td>
                          <td className="py-2.5 px-3">{item.variantLabel}</td>
                          <td className="py-2.5 px-3 text-center font-bold">{item.qty}</td>
                          <td className="py-2.5 px-3 text-right">{formatCurrency(item.price)}</td>
                          <td className="py-2.5 px-3 text-right font-bold">
                            {formatCurrency(item.price * item.qty)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-60 space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Shipping Fee:</span>
                      <span>{selectedOrder.deliveryCharge === 0 ? 'FREE' : formatCurrency(selectedOrder.deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200 text-sm">
                      <span>Total Invoice Amount:</span>
                      <span>{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Tracking Details Form (Admin utility) */}
                <div className="border-t border-gray-200 pt-4 no-print space-y-2">
                  <h4 className="font-bold text-gray-800">Dispatch Courier & Tracking Details</h4>
                  <form onSubmit={handleTrackingSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={trackingForm.courier}
                      onChange={(e) => setTrackingForm({ ...trackingForm, courier: e.target.value })}
                      placeholder="Courier (e.g. BlueDart)"
                      className="p-2 rounded border border-gray-300 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={trackingForm.number}
                      onChange={(e) => setTrackingForm({ ...trackingForm, number: e.target.value })}
                      placeholder="AWB / Tracking Number"
                      className="p-2 rounded border border-gray-300 text-xs"
                    />
                    <button
                      type="submit"
                      className="bg-brand-forest text-brand-cream font-semibold rounded px-4 py-2 text-xs"
                    >
                      Update & Mark Shipped
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

