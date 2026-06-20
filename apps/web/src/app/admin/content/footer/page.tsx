'use client';

import { useEffect, useState } from 'react';
import { cmsAdminApi, FooterSection, FooterLink } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Save, ChevronDown, ChevronRight, Loader2 } from 'lucide-react';

export default function FooterPage() {
  const [sections, setSections] = useState<FooterSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const [showSectionModal, setShowSectionModal] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionOrder, setSectionOrder] = useState(0);

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkSectionId, setLinkSectionId] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkHref, setLinkHref] = useState('');

  const fetchData = async () => {
    try {
      setSections(await cmsAdminApi.getFooter());
    } catch {
      toast.error('Failed to load footer');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const toggleExpand = (id: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const openCreateSection = () => { setEditingSectionId(null); setSectionTitle(''); setSectionOrder(0); setShowSectionModal(true); };
  const openEditSection = (s: FooterSection) => { setEditingSectionId(s.id); setSectionTitle(s.title); setSectionOrder(s.sortOrder); setShowSectionModal(true); };

  const handleSaveSection = async () => {
    if (!sectionTitle) { toast.error('Title is required'); return; }
    try {
      if (editingSectionId) {
        await cmsAdminApi.updateFooterSection(editingSectionId, { title: sectionTitle, sortOrder: sectionOrder });
        toast.success('Section updated');
      } else {
        await cmsAdminApi.createFooterSection({ title: sectionTitle, sortOrder: sectionOrder });
        toast.success('Section created');
      }
      setShowSectionModal(false);
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleDeleteSection = async (id: string) => {
    if (!confirm('Delete this section and all its links?')) return;
    try {
      await cmsAdminApi.deleteFooterSection(id);
      toast.success('Section deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const openCreateLink = (sectionId: string) => { setEditingLinkId(null); setLinkSectionId(sectionId); setLinkLabel(''); setLinkHref(''); setShowLinkModal(true); };
  const openEditLink = (link: FooterLink, sectionId: string) => { setEditingLinkId(link.id); setLinkSectionId(sectionId); setLinkLabel(link.label); setLinkHref(link.href); setShowLinkModal(true); };

  const handleSaveLink = async () => {
    if (!linkLabel || !linkHref) { toast.error('Label and href are required'); return; }
    try {
      if (editingLinkId) {
        await cmsAdminApi.updateFooterLink(editingLinkId, { label: linkLabel, href: linkHref });
        toast.success('Link updated');
      } else {
        await cmsAdminApi.addFooterLink(linkSectionId, { label: linkLabel, href: linkHref });
        toast.success('Link added');
      }
      setShowLinkModal(false);
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Delete this link?')) return;
    try {
      await cmsAdminApi.deleteFooterLink(id);
      toast.success('Link deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Footer</h1>
          <p className="text-gray-500 dark:text-gray-400">{sections.length} sections</p>
        </div>
        <button onClick={openCreateSection} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Section
        </button>
      </div>

      <div className="space-y-3">
        {sections.map(s => (
          <div key={s.id} className="card">
            <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={() => toggleExpand(s.id)}>
              <div className="flex items-center gap-3">
                {expandedSections.has(s.id) ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                <span className="font-medium text-navy dark:text-white">{s.title}</span>
                <span className="text-xs text-gray-400">{s.links.length} links</span>
              </div>
              <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                <button onClick={() => openEditSection(s)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDeleteSection(s.id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>

            {expandedSections.has(s.id) && (
              <div className="border-t border-gray-100 dark:border-gray-800 px-4 py-3">
                {s.links.length === 0 ? (
                  <p className="text-sm text-gray-400 mb-2">No links yet.</p>
                ) : (
                  <div className="space-y-2 mb-3">
                    {s.links.map(link => (
                      <div key={link.id} className="flex items-center justify-between text-sm px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-4">
                          <span className="text-navy dark:text-white font-medium">{link.label}</span>
                          <span className="text-gray-400 font-mono text-xs">{link.href}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditLink(link, s.id)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-cyan"><Edit2 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteLink(link.id)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <button onClick={() => openCreateLink(s.id)} className="text-sm text-cyan hover:underline flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Link
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {sections.length === 0 && <p className="text-center text-gray-400 py-8">No footer sections yet.</p>}

      {showSectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowSectionModal(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-navy dark:text-white">{editingSectionId ? 'Edit Section' : 'Add Section'}</h3>
              <button onClick={() => setShowSectionModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm" value={sectionTitle} onChange={e => setSectionTitle(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sort Order</label>
                <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm" value={sectionOrder} onChange={e => setSectionOrder(Number(e.target.value))} />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowSectionModal(false)} className="btn-outline">Cancel</button>
              <button onClick={handleSaveSection} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
            </div>
          </div>
        </div>
      )}

      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowLinkModal(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-navy dark:text-white">{editingLinkId ? 'Edit Link' : 'Add Link'}</h3>
              <button onClick={() => setShowLinkModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Label</label>
                <input className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm" value={linkLabel} onChange={e => setLinkLabel(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Href</label>
                <input className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm" value={linkHref} onChange={e => setLinkHref(e.target.value)} placeholder="/about" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowLinkModal(false)} className="btn-outline">Cancel</button>
              <button onClick={handleSaveLink} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
