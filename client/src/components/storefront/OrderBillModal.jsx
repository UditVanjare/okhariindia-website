import React from 'react';
import { Printer } from 'lucide-react';
import ModalDialog from '../common/ModalDialog.jsx';
import BrandLogo from '../common/BrandLogo.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';

/**
 * Customer-facing Tax / Order Bill modal with print / PDF export support.
 */
export const OrderBillModal = ({ order, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <ModalDialog
      open={Boolean(order)}
      onClose={onClose}
      title={order ? `Order Bill — ${order.orderNumber}` : 'Order Bill'}
      subtitle={
        order
          ? `Placed on ${new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}`
          : ''
      }
      maxWidthClass="max-w-3xl"
      printable
      headerActions={
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-brand-forest text-brand-cream px-3 py-1.5 rounded-lg hover:bg-brand-forest-dark transition-colors cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Save Bill</span>
        </button>
      }
    >
      {order && (
        <div className="p-6 space-y-6 text-xs printable-invoice bg-white">
          {/* Brand Header */}
          <div className="border-b border-brand-subtle pb-4 flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <div className="mb-1.5">
                <BrandLogo variant="light" size="sm" />
              </div>
              <p className="text-ink-secondary text-[11px] leading-relaxed">
                236 P.H. No. 72, House No. 189 to End,<br />
                Dhamangaon, Betul, Madhya Pradesh - 460220<br />
                Phone: +91 89895 25595 / +91 78981 74528 · Email: okhariindia@gmail.com
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-gold block">
                Order Invoice / Bill
              </span>
              <span className="font-mono text-sm font-bold text-brand-forest block mt-0.5">
                {order.orderNumber}
              </span>
              <span className="text-ink-secondary text-[11px] block mt-0.5">
                Date:{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-cream border border-brand-subtle text-brand-forest">
                Status: {order.status?.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Customer, Shipping & Payment Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-brand-cream/40 p-4 rounded-xl border border-brand-subtle">
            <div className="space-y-1">
              <strong className="block text-brand-forest font-bold uppercase text-[10px] tracking-wider">
                Billed & Shipped To
              </strong>
              <p className="font-semibold text-ink-primary">{order.shippingAddress?.name || order.customer?.name}</p>
              <p className="text-ink-secondary">{order.shippingAddress?.line1}</p>
              {order.shippingAddress?.line2 && (
                <p className="text-ink-secondary">{order.shippingAddress.line2}</p>
              )}
              <p className="text-ink-secondary">
                {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
                {order.shippingAddress?.pincode}
              </p>
              <p className="text-ink-secondary">Phone: {order.shippingAddress?.phone || order.customer?.phone}</p>
            </div>

            <div className="space-y-1 sm:text-right">
              <strong className="block text-brand-forest font-bold uppercase text-[10px] tracking-wider">
                Payment Details
              </strong>
              <p className="text-ink-primary">
                Method:{' '}
                <strong className="uppercase">
                  {order.payment?.method === 'cod' ? 'Cash on Delivery (COD)' : 'Online (Razorpay)'}
                </strong>
              </p>
              <p className="text-ink-secondary">
                Payment Status:{' '}
                <strong className="uppercase text-brand-forest">{order.payment?.status}</strong>
              </p>
              {order.payment?.razorpayPaymentId && (
                <p className="text-ink-secondary font-mono text-[10px]">
                  Txn ID: {order.payment.razorpayPaymentId}
                </p>
              )}
              {order.payment?.paidAt && (
                <p className="text-ink-secondary text-[11px]">
                  Paid on:{' '}
                  {new Date(order.payment.paidAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-brand-subtle rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/60 text-brand-forest font-bold border-b border-brand-subtle">
                <tr>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">Pack</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-subtle/60">
                {order.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3 font-semibold text-ink-primary">{item.name}</td>
                    <td className="py-2.5 px-3 text-ink-secondary">{item.variantLabel}</td>
                    <td className="py-2.5 px-3 text-center font-bold">{item.qty}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(item.price)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-brand-forest">
                      {formatCurrency(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between text-ink-secondary">
                <span>Items Subtotal:</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Delivery Charge:</span>
                <span>{order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}</span>
              </div>
              {order.codFee > 0 && (
                <div className="flex justify-between text-ink-secondary">
                  <span>COD Handling Fee:</span>
                  <span>{formatCurrency(order.codFee)}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-serif font-bold text-brand-forest pt-2 border-t border-brand-subtle text-sm">
                <span>Grand Total:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-center text-ink-secondary pt-3 border-t border-brand-subtle/60">
            Thank you for choosing OKHARIINDIA · हमारे खेतों से आपके घर तक
          </p>
        </div>
      )}
    </ModalDialog>
  );
};

export default OrderBillModal;
