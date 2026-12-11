import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Inbox, CheckCircle2, Phone, Mail, Building, Clock } from 'lucide-react';
import { fetchAdminEnquiries, updateAdminEnquiry } from '../../api/admin.js';
import Skeleton from '../../components/common/Skeleton.jsx';

export const AdminEnquiries = () => {
  const queryClient = useQueryClient();
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['adminEnquiries', { type: typeFilter, status: statusFilter }],
    queryFn: () =>
      fetchAdminEnquiries({
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      }),
  });

  const enquiries = data?.data || [];

  const updateMutation = useMutation({
    mutationFn: ({ id, status, notes }) => updateAdminEnquiry(id, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminEnquiries']);
    },
  });

  const types = [
    { id: 'all', label: 'All Inquiries' },
    { id: 'contact', label: 'General / Support' },
    { id: 'gifting', label: 'Corporate Gifting' },
    { id: 'distributor', label: 'Distributor' },
    { id: 'wholesale', label: 'Wholesale' },
    { id: 'retailer', label: 'Retailer' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Inquiries & Leads Inbox</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage B2B distributor applications, corporate gifting requests, and support tickets.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTypeFilter(t.id)}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              typeFilter === t.id
                ? 'bg-brand-forest text-brand-cream shadow-xs'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inquiries List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-xl bg-white" />
            <Skeleton className="h-28 w-full rounded-xl bg-white" />
          </div>
        ) : enquiries.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-gray-200 text-gray-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No inquiries matching this filter.</p>
          </div>
        ) : (
          enquiries.map((enq) => (
            <div
              key={enq._id}
              className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded">
                    {enq.type}
                  </span>
                  <strong className="text-sm font-bold text-gray-900">{enq.name}</strong>
                  {enq.company && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-gray-400" />
                      <span>{enq.company}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-gray-400">
                    {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <select
                    value={enq.status}
                    onChange={(e) => updateMutation.mutate({ id: enq._id, status: e.target.value })}
                    className={`text-xs font-bold px-2 py-1 rounded border focus:outline-none ${
                      enq.status === 'new'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : enq.status === 'contacted'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    <option value="new">Status: New</option>
                    <option value="contacted">Status: Contacted</option>
                    <option value="closed">Status: Resolved / Closed</option>
                  </select>
                </div>
              </div>

              {/* Message */}
              <div className="text-xs text-gray-700 whitespace-pre-line bg-gray-50 p-3 rounded-lg border border-gray-100 leading-relaxed">
                {enq.message}
              </div>

              {/* Contact Footer & Internal notes */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-gray-500">
                <div className="flex items-center gap-4">
                  <a
                    href={`tel:${enq.mobile}`}
                    className="flex items-center gap-1.5 text-brand-forest hover:underline font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{enq.mobile}</span>
                  </a>
                  {enq.email && (
                    <a
                      href={`mailto:${enq.email}`}
                      className="flex items-center gap-1.5 hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{enq.email}</span>
                    </a>
                  )}
                </div>

                {enq.notes && (
                  <span className="text-[11px] text-gray-400 italic">
                    Note: &ldquo;{enq.notes}&rdquo;
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminEnquiries;

