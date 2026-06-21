'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { formatCurrency, formatDate } from '@/lib/utils'
import {
  Plus,
  Pencil,
  Trash2,
  Ticket,
  Search,
  X,
  AlertTriangle,
  CheckCircle,
  Clock,
  Ban,
} from 'lucide-react'

interface Coupon {
  id: string
  code: string
  type: 'PERCENTAGE' | 'FIXED'
  value: number
  minAmount?: number | null
  maxUses?: number | null
  usedCount: number
  expiresAt?: string | null
  createdAt: string
}

interface CouponFormData {
  code: string
  type: 'PERCENTAGE' | 'FIXED'
  value: number | ''
  minAmount: number | ''
  maxUses: number | ''
  expiresAt: string
}

const initialFormData: CouponFormData = {
  code: '',
  type: 'PERCENTAGE',
  value: '',
  minAmount: '',
  maxUses: '',
  expiresAt: '',
}

function getCouponStatus(
  coupon: Coupon
): { label: string; color: string; icon: React.ReactNode } {
  const now = new Date()
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return {
      label: 'Expired',
      color: 'text-red-400 bg-red-500/10 border-red-500/20',
      icon: <Ban className="w-3.5 h-3.5" />,
    }
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return {
      label: 'Maxed Out',
      color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    }
  }
  return {
    label: 'Active',
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  }
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const [formData, setFormData] = useState<CouponFormData>(initialFormData)
  const [submitting, setSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const fetchCoupons = async () => {
    try {
      setLoading(true)
      const res = await api.get('/coupons')
      setCoupons(res.data)
    } catch {
      toast.error('Failed to load coupons')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const openCreateModal = () => {
    setEditingCoupon(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon)
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minAmount: coupon.minAmount ?? '',
      maxUses: coupon.maxUses ?? '',
      expiresAt: coupon.expiresAt
        ? new Date(coupon.expiresAt).toISOString().slice(0, 10)
        : '',
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingCoupon(null)
    setFormData(initialFormData)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.code.trim()) return toast.error('Code is required')
    if (formData.value === '' || formData.value <= 0)
      return toast.error('Value must be greater than 0')

    setSubmitting(true)
    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        type: formData.type,
        value: Number(formData.value),
        ...(formData.minAmount !== '' && { minAmount: Number(formData.minAmount) }),
        ...(formData.maxUses !== '' && { maxUses: Number(formData.maxUses) }),
        ...(formData.expiresAt && { expiresAt: formData.expiresAt }),
      }

      if (editingCoupon) {
        await api.patch(`/coupons/${editingCoupon.id}`, payload)
        toast.success('Coupon updated')
      } else {
        await api.post('/coupons', payload)
        toast.success('Coupon created')
      }

      closeModal()
      fetchCoupons()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/coupons/${id}`)
      toast.success('Coupon deleted')
      setDeleteConfirmId(null)
      fetchCoupons()
    } catch {
      toast.error('Failed to delete coupon')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Ticket className="w-6 h-6 text-cyan-400" />
            Coupons
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Manage discount codes for your customers
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Coupon
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="Search coupons..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-10 w-full"
        />
      </div>

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Ticket className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-white/60 font-medium">No coupons found</p>
            <p className="text-sm text-white/40 mt-1">
              {searchQuery
                ? 'Try a different search term'
                : 'Create your first coupon to get started'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Code
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Type
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Value
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Min Amount
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Usage
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Expires
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Status
                  </th>
                  <th className="text-right text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredCoupons.map((coupon) => {
                  const status = getCouponStatus(coupon)
                  return (
                    <tr
                      key={coupon.id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-white tracking-wide">
                          {coupon.code}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            coupon.type === 'PERCENTAGE'
                              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                              : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          }`}
                        >
                          {coupon.type === 'PERCENTAGE' ? 'Percent' : 'Fixed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white font-medium">
                        {coupon.type === 'PERCENTAGE'
                          ? `${coupon.value}%`
                          : formatCurrency(coupon.value)}
                      </td>
                      <td className="px-6 py-4 text-white/60">
                        {coupon.minAmount
                          ? formatCurrency(coupon.minAmount)
                          : '—'}
                      </td>
                      <td className="px-6 py-4 text-white/60">
                        {coupon.usedCount}
                        {coupon.maxUses ? ` / ${coupon.maxUses}` : ''}
                      </td>
                      <td className="px-6 py-4 text-white/60">
                        {coupon.expiresAt ? (
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-white/40" />
                            {formatDate(coupon.expiresAt)}
                          </span>
                        ) : (
                          'Never'
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${status.color}`}
                        >
                          {status.icon}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(coupon)}
                            className="p-2 rounded-lg text-white/40 hover:text-cyan-400 hover:bg-white/5 transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {deleteConfirmId === coupon.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(coupon.id)}
                                className="btn-danger btn-sm text-xs"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="btn-outline btn-sm text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(coupon.id)}
                              className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="glass-strong relative w-full max-w-md rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingCoupon ? 'Edit Coupon' : 'Create Coupon'}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">
                  Code
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. SUMMER20"
                  className="input-field w-full"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as 'PERCENTAGE' | 'FIXED',
                      })
                    }
                    className="input-field w-full"
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">
                    Value
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        value: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    placeholder={formData.type === 'PERCENTAGE' ? 'e.g. 20' : 'e.g. 5.00'}
                    className="input-field w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">
                    Min Amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.minAmount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minAmount: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    placeholder="Optional"
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">
                    Max Uses
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxUses}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxUses: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    placeholder="Unlimited"
                    className="input-field w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">
                  Expires At
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) =>
                    setFormData({ ...formData, expiresAt: e.target.value })
                  }
                  className="input-field w-full"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex items-center gap-2"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : editingCoupon ? (
                    'Update'
                  ) : (
                    'Create'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
