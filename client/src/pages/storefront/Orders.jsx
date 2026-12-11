import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Package, Truck, ArrowRight, ExternalLink } from 'lucide-react';
import { fetchMyOrders } from '../../api/orders.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';

export const Orders = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['myOrders'],
    queryFn: fetchMyOrders,
  });

  const orders = data?.data || [];

  const getStatusBadge = (status) => {
    const config = {
      pending_payment: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Payment Pending' },
      placed: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Order Placed' },
      packed: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', label: 'Packed & Ready' },
      shipped: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', label: 'In Transit' },
      delivered: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Delivered' },
      cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', label: 'Cancelled' },
    };
    const c = config[status] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', label: status };
    return (
      <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${c.bg} ${c.text} ${c.border}`}>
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold text-brand-forest">
            My Harvest Orders
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Track past and active spice and food deliveries.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-brand-subtle p-12 text-center max-w-md mx-auto">
            <Package className="w-12 h-12 text-brand-forest/50 mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-brand-forest">
              No orders placed yet
            </h3>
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
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-2xl border border-brand-subtle shadow-xs overflow-hidden"
              >
                {/* Order Top Bar */}
                <div className="p-4 sm:p-5 bg-brand-cream/40 border-b border-brand-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-ink-secondary">Order ID: </span>
                    <strong className="text-brand-forest text-sm font-bold">
                      {order.orderNumber}
                    </strong>
                    <span className="text-ink-secondary ml-3">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {getStatusBadge(order.status)}
                    <span className="font-serif font-bold text-base text-brand-forest">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>

                {/* Tracking bar if available */}
                {order.tracking?.number && (
                  <div className="px-5 py-2.5 bg-brand-cream/80 border-b border-brand-subtle flex items-center justify-between text-xs text-brand-forest">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-brand-gold" />
                      <span>
                        Dispatched via <strong>{order.tracking.courier}</strong> (AWB:{' '}
                        <code>{order.tracking.number}</code>)
                      </span>
                    </div>
                    {order.tracking.url && (
                      <a
                        href={order.tracking.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-gold hover:underline"
                      >
                        <span>Live Tracking</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                {/* Items in order */}
                <div className="p-5 divide-y divide-brand-subtle/50">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'}
                          alt={item.name}
                          className="w-12 h-12 object-contain rounded-md bg-brand-cream p-1 border border-brand-subtle flex-shrink-0"
                        />
                        <div>
                          <strong className="font-serif text-sm text-brand-forest block">
                            {item.name}
                          </strong>
                          <span className="text-ink-secondary">
                            Pack: {item.variantLabel} · Qty: {item.qty}
                          </span>
                        </div>
                      </div>

                      <span className="font-bold text-brand-forest">
                        {formatCurrency(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Delivery details footer */}
                <div className="px-5 py-3 bg-brand-cream/20 border-t border-brand-subtle flex flex-col sm:flex-row justify-between text-[11px] text-ink-secondary">
                  <div>
                    Delivered to: <strong>{order.shippingAddress?.name}</strong>, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})
                  </div>
                  <div>
                    Payment: <strong className="uppercase">{order.payment?.method}</strong> ({order.payment?.status})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Orders;

