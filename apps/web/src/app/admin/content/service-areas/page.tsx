'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Search,
  X,
  CheckCircle,
  XCircle,
  Zap,
} from 'lucide-react'

interface ServiceArea {
  id: string
  name: string
  coordinates: string
  surgeMultiplier: number
  isActive: boolean
  createdAt: string
}

interface ServiceAreaFormData {
  name: string
  coordinates: string
  surgeMultiplier: number | ''
  isActive: boolean
}

const initialFormData: ServiceAreaFormData = {
  name: '',
  coordinates: '',
  surgeMultiplier: 1.0,
  isActive: true,
}

export default function ServiceAreasPage() {
  const [areas, setAreas] = useState<ServiceArea[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null)
  const [formData, setFormData] = useState<ServiceAreaFormData>(initialFormData)
  const [submitting, setSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [geoError, setGeoError] = useState('')

  const fetchAreas = async () => {
    try {
      setLoading(true)
      const res = await api.get('/service-areas/all')
      setAreas(res.data)
    } catch {
      toast.error('Failed to load service areas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAreas()
  }, [])

  const filteredAreas = areas.filter(
    (a) =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const openCreateModal = () => {
    setEditingArea(null)
    setFormData(initialFormData)
    setGeoError('')
    setShowModal(true)
  }

  const openEditModal = (area: ServiceArea) => {
    setEditingArea(area)
    setFormData({
      name: area.name,
      coordinates: area.coordinates,
      surgeMultiplier: area.surgeMultiplier,
      isActive: area.isActive,
    })
    setGeoError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingArea(null)
    setFormData(initialFormData)
    setGeoError('')
  }

  const validateGeoJSON = (str: string): boolean => {
    if (!str.trim()) {
      setGeoError('Coordinates are required')
      return false
    }
    try {
      const parsed = JSON.parse(str)
      if (
        parsed.type === 'Polygon' &&
        Array.isArray(parsed.coordinates) &&
        parsed.coordinates.length > 0
      ) {
        setGeoError('')
        return true
      }
      setGeoError('Must be a valid GeoJSON Polygon with coordinates array')
      return false
    } catch {
      setGeoError('Invalid JSON format')
      return false
    }
  }

  const handleCoordinatesChange = (value: string) => {
    setFormData({ ...formData, coordinates: value })
    if (geoError) {
      setGeoError('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return toast.error('Name is required')
    if (!validateGeoJSON(formData.coordinates)) return
    if (formData.surgeMultiplier === '' || formData.surgeMultiplier < 1)
      return toast.error('Surge multiplier must be at least 1.0')

    setSubmitting(true)
    try {
      const payload = {
        name: formData.name.trim(),
        coordinates: formData.coordinates,
        surgeMultiplier: Number(formData.surgeMultiplier),
        isActive: formData.isActive,
      }

      if (editingArea) {
        await api.patch(`/service-areas/${editingArea.id}`, payload)
        toast.success('Service area updated')
      } else {
        await api.post('/service-areas', payload)
        toast.success('Service area created')
      }

      closeModal()
      fetchAreas()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/service-areas/${id}`)
      toast.success('Service area deleted')
      setDeleteConfirmId(null)
      fetchAreas()
    } catch {
      toast.error('Failed to delete service area')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-6 h-6 text-cyan-400" />
            Service Areas
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Manage service zones and surge pricing
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Service Area
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="Search service areas..."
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
        ) : filteredAreas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <MapPin className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-white/60 font-medium">No service areas found</p>
            <p className="text-sm text-white/40 mt-1">
              {searchQuery
                ? 'Try a different search term'
                : 'Create your first service area to get started'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Name
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Surge Multiplier
                  </th>
                  <th className="text-left text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Created
                  </th>
                  <th className="text-right text-xs font-medium text-white/50 uppercase tracking-wider px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAreas.map((area) => (
                  <tr
                    key={area.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4 text-cyan-400" />
                        </div>
                        <span className="font-medium text-white">{area.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          area.isActive
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                            : 'text-red-400 bg-red-500/10 border-red-500/20'
                        }`}
                      >
                        {area.isActive ? (
                          <CheckCircle className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {area.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-white font-medium">
                        <Zap className="w-3.5 h-3.5 text-yellow-400" />
                        {area.surgeMultiplier}x
                      </span>
                      <span className="text-xs text-white/40">
                        {area.surgeMultiplier === 1
                          ? 'No surge'
                          : `${Math.round((area.surgeMultiplier - 1) * 100)}% more`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white/60">
                      {formatDate(area.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(area)}
                          className="p-2 rounded-lg text-white/40 hover:text-cyan-400 hover:bg-white/5 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {deleteConfirmId === area.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(area.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30 transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-3 py-1.5 rounded-lg bg-white/5 text-white/60 text-xs font-medium hover:bg-white/10 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(area.id)}
                            className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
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
          <div className="glass-strong relative w-full max-w-lg rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingArea ? 'Edit Service Area' : 'Create Service Area'}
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
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g. Downtown Core"
                  className="input-field w-full"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">
                  Surge Multiplier
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={formData.surgeMultiplier}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      surgeMultiplier:
                        e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="1.0"
                  className="input-field w-full"
                />
                <p className="text-xs text-white/40 mt-1">
                  1.0 = no surge, 1.5 = 50% more, 2.0 = double price
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">
                  GeoJSON Polygon Coordinates
                </label>
                <textarea
                  value={formData.coordinates}
                  onChange={(e) => handleCoordinatesChange(e.target.value)}
                  placeholder={`{\n  "type": "Polygon",\n  "coordinates": [\n    [\n      [77.1025, 28.7041],\n      [77.2025, 28.7041],\n      [77.2025, 28.8041],\n      [77.1025, 28.8041],\n      [77.1025, 28.7041]\n    ]\n  ]\n}`}
                  className="input-field w-full font-mono text-xs resize-y"
                  rows={8}
                />
                {geoError && (
                  <p className="text-xs text-red-400 mt-1">{geoError}</p>
                )}
                <p className="text-xs text-white/40 mt-1">
                  Paste a valid GeoJSON Polygon object
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-white/70">
                  Active
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, isActive: !formData.isActive })
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.isActive ? 'bg-cyan-500' : 'bg-white/10'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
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
                  ) : editingArea ? (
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
