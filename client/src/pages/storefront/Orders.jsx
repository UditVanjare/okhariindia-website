import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Package,
  ArrowRight,
  FileText,
  CreditCard,
  XCircle,
  Ban,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Truck,
  MapPin,
} from 'lucide-react';
import {
  fetchMyOrders,
  retryOrderPayment,
  verifyPayment,
  cancelUnpaidOrder,
  requestOrderCancellation,
} from '../../api/orders.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';
import ModalDialog from '../../components/common/ModalDialog.jsx';
import OrderBillModal from '../../components/storefront/OrderBillModal.jsx';

const CANCEL_PRESET_REASONS = [
  'Ordered by mistake',
  'Want to change items or pack size',
  'Need to update delivery address',
  'Expected delivery is taking too long',
];

const canCompletePayment = (order) =>
  order?.payment?.method !== 'cod' &&
  order?.payment?.status !== 'paid' &&
  !['cancelled', 'refunded', 'delivered'].includes(order?.status);

const canDirectCancel = (order) =>
  order?.status === 'pending_payment' &&
  order?.payment?.method !== 'cod' &&
  order?.payment?.status !== 'paid';

const canApplyForCancellation = (order) =>
  !canDirectCancel(order) &&
  ['placed', 'packed', 'shipped'].includes(order?.status) &&
  order?.cancellationRequest?.status !== 'pending';

export const Orders = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Active modals
  const [billOrder, setBillOrder] = useState(null);
  const [directCancelOrder, setDirectCancelOrder] = useState(null);
  const [cancelRequestOrder, setCancelRequestOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [testPaymentData, setTestPaymentData] = useState(null);
  const [retryingOrderId, setRetryingOrderId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['myOrders'],
    queryFn: fetchMyOrders,
  });

  const orders = data?.data || [];

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    if (statusFilter === 'active') {
      return orders.filter((o) => ['placed', 'packed', 'shipped'].includes(o.status));
    }
    if (statusFilter === 'pending_payment') {
      return orders.filter((o) => canCompletePayment(o));
    }
    if (statusFilter === 'delivered') {
      return orders.filter((o) => o.status === 'delivered');
    }
    if (statusFilter === 'cancelled') {
      return orders.filter((o) => ['cancelled', 'refunded'].includes(o.status));
    }
    return orders;
  }, [orders, statusFilter]);

  const filterTabs = useMemo(
    () => [
      { id: 'all', label: 'All Orders', count: orders.length },
      {
        id: 'active',
        label: 'Active',
        count: orders.filter((o) => ['placed', 'packed', 'shipped'].includes(o.status)).length,
      },
      {
        id: 'pending_payment',
        label: 'Payment Pending',
        count: orders.filter((o) => canCompletePayment(o)).length,
      },
      {
        id: 'delivered',
        label: 'Delivered',
        count: orders.filter((o) => o.status === 'delivered').length,
      },
      {
        id: 'cancelled',
        label: 'Cancelled',
        count: orders.filter((o) => ['cancelled', 'refunded'].includes(o.status)).length,
      },
    ],
    [orders]
  );

  const directCancelMutation = useMutation({
    mutationFn: (orderId) => cancelUnpaidOrder(orderId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      setDirectCancelOrder(null);
      setFeedback({
        type: 'success',
        message: res?.message || 'Order cancelled successfully.',
      });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not cancel this order.',
      });
    },
  });

  const cancelRequestMutation = useMutation({
    mutationFn: ({ id, reason }) => requestOrderCancellation(id, reason),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      setCancelRequestOrder(null);
      setCancelReason('');
      setFeedback({
        type: 'success',
        message:
          res?.message || 'Cancellation request submitted. Our team will review it shortly.',
      });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not submit cancellation request.',
      });
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: (payload) => verifyPayment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      setTestPaymentData(null);
      setRetryingOrderId(null);
      setFeedback({
        type: 'success',
        message: 'Payment completed and your order is now confirmed!',
      });
    },
    onError: (err) => {
      setRetryingOrderId(null);
      setFeedback({
        type: 'error',
        message: err?.message || 'Payment verification failed. Please try again.',
      });
    },
  });

  const handleCompletePayment = async (order) => {
    setFeedback({ type: '', message: '' });
    setRetryingOrderId(order._id);

    try {
      const res = await retryOrderPayment(order._id);
      const { order: refreshedOrder, razorpayOrder } = res?.data || {};

      if (!razorpayOrder) {
        throw new Error('Could not initialize payment session.');
      }

      if (window.Razorpay && !razorpayOrder.isTestMock) {
        const options = {
          key: razorpayOrder.key,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency || 'INR',
          name: 'OKHARIINDIA',
          description: `Order ${refreshedOrder.orderNumber}`,
          order_id: razorpayOrder.id,
          handler: (response) => {
            verifyPaymentMutation.mutate({
              orderId: refreshedOrder._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          },
          modal: {
            ondismiss: () => setRetryingOrderId(null),
          },
          prefill: {
            name: refreshedOrder.customer?.name || '',
            email: refreshedOrder.customer?.email || '',
            contact: refreshedOrder.customer?.phone || '',
          },
          theme: {
            color: '#1B3B2B',
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (failRes) => {
          setRetryingOrderId(null);
          setFeedback({
            type: 'error',
            message:
              failRes?.error?.description || 'Payment failed in gateway. Please try again.',
          });
        });
        rzp.open();
      } else {
        setRetryingOrderId(null);
        setTestPaymentData({ order: refreshedOrder, razorpayOrder });
      }
    } catch (err) {
      setRetryingOrderId(null);
      setFeedback({
        type: 'error',
        message: err?.message || 'Unable to start payment for this order.',
      });
    }
  };

  const handleConfirmTestPayment = () => {
    if (!testPaymentData) return;
    verifyPaymentMutation.mutate({
      orderId: testPaymentData.order._id,
      razorpayOrderId: testPaymentData.razorpayOrder.id,
      razorpayPaymentId: `pay_mock_${Date.now()}`,
      razorpaySignature: 'dev_mock_signature',
    });
  };

  const handleCancelRequestSubmit = (e) => {
    e.preventDefault();
    if (!cancelRequestOrder || cancelReason.trim().length < 3) return;
    cancelRequestMutation.mutate({
      id: cancelRequestOrder._id,
      reason: cancelReason.trim(),
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      pending_payment: {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        label: 'Payment Pending',
      },
      placed: {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        label: 'Order Placed',
      },
      packed: {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        border: 'border-indigo-200',
        label: 'Packed & Ready',
      },
      shipped: {
        bg: 'bg-purple-50',
        text: 'text-purple-700',
        border: 'border-purple-200',
        label: 'In Transit',
      },
      delivered: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        label: 'Delivered',
      },
      cancelled: {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        label: 'Cancelled',
      },
      refunded: {
        bg: 'bg-gray-100',
        text: 'text-gray-700',
        border: 'border-gray-300',
        label: 'Refunded',
      },
    };
    const c = config[status] || {
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      border: 'border-gray-200',
      label: status,
    };
    return (
      <span
        className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${c.bg} ${c.text} ${c.border}`}
      >
        {c.label}
      </span>
    );
  };

  return (
    <>
      <Helmet>
        <title>Order History — OKHARIINDIA</title>
      </Helmet>

      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-brand-forest">
              My Harvest Orders
            </h1>
            <p className="text-xs text-ink-secondary mt-1">
              View bills, complete pending payments, and manage order cancellations.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold text-brand-forest hover:text-brand-gold inline-flex items-center gap-1"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {feedback.message && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
              feedback.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span className="font-medium">{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', message: '' })}
              className="text-[11px] font-bold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {!isLoading && orders.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
                  statusFilter === tab.id
                    ? 'bg-brand-forest text-brand-cream border-brand-forest shadow-xs'
                    : 'bg-white text-ink-secondary border-brand-subtle hover:border-brand-forest/40'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    statusFilter === tab.id
                      ? 'bg-white/20 text-brand-cream'
                      : 'bg-brand-cream text-brand-forest'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full rounded-xl" />
            <Skeleton className="h-36 w-full rounded-xl" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-brand-subtle p-12 text-center max-w-md mx-auto">
            <Package className="w-12 h-12 text-brand-forest/50 mx-auto mb-3" />
            <h2 className="font-serif text-xl font-bold text-brand-forest">
              No orders placed yet
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              Explore our single-origin stone ground spices and healthy makhana.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-1.5 bg-brand-forest text-brand-cream text-xs font-semibold px-5 py-2.5 rounded-lg"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-brand-subtle p-10 text-center">
            <p className="text-sm font-serif font-bold text-brand-forest">
              No orders in this category
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="mt-3 text-xs font-semibold text-brand-forest underline cursor-pointer"
            >
              View all orders
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const showCompletePay = canCompletePayment(order);
              const showDirectCancel = canDirectCancel(order);
              const showApplyCancel = canApplyForCancellation(order);
              const cancelReq = order.cancellationRequest;

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-brand-subtle shadow-xs overflow-hidden"
                >
                  {/* Order Top Bar */}
                  <div className="p-4 sm:p-5 bg-brand-cream/40 border-b border-brand-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <div>
                        <span className="text-ink-secondary">Order ID: </span>
                        <strong className="text-brand-forest text-sm font-bold">
                          {order.orderNumber}
                        </strong>
                      </div>
                      <span className="text-ink-secondary">
                        Placed on{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {getStatusBadge(order.status)}
                      {cancelReq?.status === 'pending' && order.status !== 'cancelled' && (
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border bg-amber-50 text-amber-800 border-amber-300">
                          Cancellation Requested
                        </span>
                      )}
                      <span className="font-serif font-bold text-base text-brand-forest ml-1">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Items in order */}
                  <div className="p-5 divide-y divide-brand-subtle/50">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.image || '/images/story-betul-spices.jpg'}
                            alt={item.name}
                            className="w-12 h-12 object-contain rounded-md bg-brand-cream p-1 border border-brand-subtle flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <strong className="font-serif text-sm text-brand-forest block truncate">
                              {item.name}
                            </strong>
                            <span className="text-ink-secondary">
                              Pack: {item.variantLabel} · Qty: {item.qty} × {formatCurrency(item.price)}
                            </span>
                          </div>
                        </div>

                        <span className="font-bold text-brand-forest shrink-0">
                          {formatCurrency(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Cancellation Request / Status Notice */}
                  {cancelReq?.status === 'pending' && order.status !== 'cancelled' && (
                    <div className="mx-5 mb-4 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900">
                      <strong className="block font-semibold">
                        Cancellation Request Under Review
                      </strong>
                      <p className="text-[11px] mt-0.5 text-amber-800">
                        Reason: {cancelReq.reason}
                      </p>
                    </div>
                  )}

                  {cancelReq?.status === 'rejected' && order.status !== 'cancelled' && (
                    <div className="mx-5 mb-4 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-ink-secondary">
                      <strong className="block font-semibold text-ink-primary">
                        Cancellation Request Declined
                      </strong>
                      {cancelReq.adminResponse && (
                        <p className="text-[11px] mt-0.5">Note: {cancelReq.adminResponse}</p>
                      )}
                    </div>
                  )}

                  {order.status === 'cancelled' && order.cancelReason && (
                    <div className="mx-5 mb-4 p-3 rounded-xl bg-red-50/70 border border-red-200 text-xs text-red-800">
                      <strong className="font-semibold">Cancelled: </strong>
                      <span>{order.cancelReason}</span>
                    </div>
                  )}

                  {/* Courier Tracking Banner (shown only if admin set real courier details) */}
                  {order.tracking?.number && (
                    <div className="mx-5 mb-4 p-3 rounded-xl bg-purple-50/60 border border-purple-200 text-xs flex flex-wrap items-center justify-between gap-2 text-purple-900">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 shrink-0 text-purple-700" />
                        <span>
                          Dispatched via <strong>{order.tracking.courier}</strong> · AWB:{' '}
                          <strong className="font-mono">{order.tracking.number}</strong>
                        </span>
                      </div>
                      {order.tracking.url && (
                        <a
                          href={order.tracking.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold underline text-purple-800"
                        >
                          Track Shipment →
                        </a>
                      )}
                    </div>
                  )}

                  {/* Delivery & Payment Footer + Action Controls */}
                  <div className="px-5 py-3.5 bg-brand-cream/25 border-t border-brand-subtle flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1 text-[11px] text-ink-secondary">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-forest shrink-0 mt-0.5" />
                        <span>
                          Deliver to: <strong className="text-ink-primary">{order.shippingAddress?.name}</strong>,{' '}
                          {order.shippingAddress?.line1}, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})
                        </span>
                      </div>
                      <div>
                        Payment:{' '}
                        <strong className="uppercase text-ink-primary">
                          {order.payment?.method === 'cod' ? 'COD' : order.payment?.method}
                        </strong>{' '}
                        ({order.payment?.status})
                        {order.deliveryCharge > 0
                          ? ` · Delivery: ${formatCurrency(order.deliveryCharge)}`
                          : ' · Free Delivery'}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setBillOrder(order)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border border-brand-subtle bg-white text-brand-forest hover:bg-brand-cream transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Bill</span>
                      </button>

                      {showCompletePay && (
                        <button
                          type="button"
                          onClick={() => handleCompletePayment(order)}
                          disabled={retryingOrderId === order._id}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-brand-forest text-brand-cream hover:bg-brand-forest-dark transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {retryingOrderId === order._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="w-3.5 h-3.5" />
                          )}
                          <span>Complete Payment</span>
                        </button>
                      )}

                      {showDirectCancel && (
                        <button
                          type="button"
                          onClick={() => setDirectCancelOrder(order)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      )}

                      {showApplyCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelReason('');
                            setCancelRequestOrder(order);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Apply for Cancellation</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* View Bill / Tax Invoice Modal */}
      <OrderBillModal order={billOrder} onClose={() => setBillOrder(null)} />

      {/* Direct Cancel Confirmation Modal (Online Payment Pending Orders Only) */}
      <ModalDialog
        open={Boolean(directCancelOrder)}
        onClose={() => setDirectCancelOrder(null)}
        title="Cancel Unpaid Order?"
        subtitle={
          directCancelOrder ? `Order ${directCancelOrder.orderNumber}` : ''
        }
        maxWidthClass="max-w-md"
      >
        <div className="p-5 space-y-4 text-xs">
          <p className="text-ink-secondary leading-relaxed">
            Because payment is still pending for this online order, you can cancel it immediately.
            Reserved items will be released back to stock right away.
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              autoFocus
              onClick={() => setDirectCancelOrder(null)}
              className="px-4 py-2 rounded-lg border border-brand-subtle bg-white text-ink-primary font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Keep Order
            </button>
            <button
              type="button"
              disabled={directCancelMutation.isPending}
              onClick={() => directCancelMutation.mutate(directCancelOrder._id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {directCancelMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Yes, Cancel Order</span>
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Apply for Cancellation Modal (COD / Placed / Paid Orders) */}
      <ModalDialog
        open={Boolean(cancelRequestOrder)}
        onClose={() => setCancelRequestOrder(null)}
        title="Apply for Order Cancellation"
        subtitle={
          cancelRequestOrder ? `Order ${cancelRequestOrder.orderNumber}` : ''
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleCancelRequestSubmit} className="p-5 space-y-4 text-xs">
          <p className="text-ink-secondary leading-relaxed">
            Confirmed orders (COD or paid online) require a quick admin review before cancellation.
            Tell us why you would like to cancel this order:
          </p>

          <div className="flex flex-wrap gap-1.5">
            {CANCEL_PRESET_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCancelReason(preset)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                  cancelReason === preset
                    ? 'bg-brand-forest text-brand-cream border-brand-forest'
                    : 'bg-brand-cream/40 text-ink-secondary border-brand-subtle hover:border-brand-forest/50'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="cancel-reason-input" className="block font-semibold text-brand-forest mb-1.5">
              Cancellation Reason *
            </label>
            <textarea
              id="cancel-reason-input"
              required
              minLength={3}
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Please share the reason for cancellation..."
              className="w-full p-2.5 rounded-lg border border-brand-subtle focus:border-brand-forest focus:outline-none text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setCancelRequestOrder(null)}
              className="px-4 py-2 rounded-lg border border-brand-subtle bg-white text-ink-primary font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={cancelRequestMutation.isPending || cancelReason.trim().length < 3}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-forest text-brand-cream font-semibold hover:bg-brand-forest-dark disabled:opacity-50 cursor-pointer"
            >
              {cancelRequestMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Submit Request</span>
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Test Mode Complete Payment Modal (when Razorpay keys are dev placeholders) */}
      <ModalDialog
        open={Boolean(testPaymentData)}
        onClose={() => setTestPaymentData(null)}
        title="Complete Pending Payment"
        subtitle={
          testPaymentData ? `Order ${testPaymentData.order.orderNumber}` : ''
        }
        maxWidthClass="max-w-md"
      >
        {testPaymentData && (
          <div className="p-5 space-y-4 text-xs">
            <div className="bg-brand-cream/50 border border-brand-subtle rounded-xl p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Order Number:</span>
                <strong className="text-brand-forest">{testPaymentData.order.orderNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Items:</span>
                <strong className="text-ink-primary">
                  {testPaymentData.order.items?.length || 0} item(s)
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-brand-subtle text-sm font-serif font-bold text-brand-forest">
                <span>Payable Amount:</span>
                <span>{formatCurrency(testPaymentData.order.total)}</span>
              </div>
            </div>

            <p className="text-[11px] text-ink-secondary">
              Razorpay test keys are currently active in development mode. Click below to complete
              verification and confirm your order.
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTestPaymentData(null)}
                className="px-4 py-2 rounded-lg border border-brand-subtle bg-white text-ink-primary font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={verifyPaymentMutation.isPending}
                onClick={handleConfirmTestPayment}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-forest text-brand-cream font-semibold hover:bg-brand-forest-dark disabled:opacity-60 cursor-pointer"
              >
                {verifyPaymentMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>Pay {formatCurrency(testPaymentData.order.total)}</span>
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </>
  );
};

export default Orders;
