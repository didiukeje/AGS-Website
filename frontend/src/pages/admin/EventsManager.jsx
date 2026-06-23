import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, CalendarDays, MapPin, ExternalLink, Star } from 'lucide-react';
import { events as initialEvents } from '../../data/index.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_FORM = {
  title: '', short_description: '', description: '',
  event_date: '', end_date: '', location: '',
  registration_url: '', banner_image_url: '',
  type: 'upcoming', is_featured: false,
  tags: '',
};

function EventForm({ form, setForm }) {
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="form-label">Event Title *</label>
        <input className="form-input" value={form.title} onChange={(e) => update('title', e.target.value)} required placeholder="e.g. Digital Innovation Summit 2026" />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Short Description</label>
        <input className="form-input" value={form.short_description} onChange={(e) => update('short_description', e.target.value)} placeholder="One-liner for cards (max 120 chars)" maxLength={120} />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Full Description</label>
        <textarea className="form-input min-h-[100px] resize-y" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Full event details..." />
      </div>
      <div>
        <label className="form-label">Start Date & Time *</label>
        <input type="datetime-local" className="form-input" value={form.event_date} onChange={(e) => update('event_date', e.target.value)} required />
      </div>
      <div>
        <label className="form-label">End Date & Time</label>
        <input type="datetime-local" className="form-input" value={form.end_date} onChange={(e) => update('end_date', e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Location</label>
        <input className="form-input" value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Venue name and address, or 'Virtual'" />
      </div>
      <div>
        <label className="form-label">Status</label>
        <select className="form-input" value={form.type} onChange={(e) => update('type', e.target.value)}>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>
      <div>
        <label className="form-label">Registration URL</label>
        <input className="form-input" value={form.registration_url} onChange={(e) => update('registration_url', e.target.value)} placeholder="https://forms.google.com/..." />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Banner Image URL</label>
        <input className="form-input" value={form.banner_image_url} onChange={(e) => update('banner_image_url', e.target.value)} placeholder="https://... (paste Cloudinary or Unsplash URL)" />
      </div>
      <div>
        <label className="form-label">Tags</label>
        <input className="form-input" value={form.tags} onChange={(e) => update('tags', e.target.value)} placeholder="e.g. Tech, Innovation, Summit (comma-separated)" />
      </div>
      <div className="flex items-center gap-3 pt-5">
        <input type="checkbox" id="featured-ev" checked={form.is_featured} onChange={(e) => update('is_featured', e.target.checked)} className="w-4 h-4 accent-[var(--color-ags-primary)] rounded" />
        <label htmlFor="featured-ev" className="text-sm font-medium text-gray-700 cursor-pointer">Feature on homepage</label>
      </div>
    </div>
  );
}

export default function EventsManager() {
  const toast = useToast();
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = events.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.location?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || e.type === filter;
    return matchSearch && matchFilter;
  });

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(ev) {
    setEditTarget(ev.id);
    setForm({
      ...EMPTY_FORM, ...ev,
      event_date: ev.event_date ? ev.event_date.slice(0, 16) : '',
      end_date: ev.end_date ? ev.end_date.slice(0, 16) : '',
      tags: (ev.tags ?? []).join(', '),
    });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.title.trim() || !form.event_date) {
      toast({ type: 'error', title: 'Missing fields', message: 'Title and start date are required.' });
      return;
    }
    const tags = form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    if (editTarget) {
      setEvents((prev) => prev.map((e) => e.id === editTarget ? { ...e, ...form, tags } : e));
      toast({ type: 'success', title: 'Event updated', message: `"${form.title}" has been saved.` });
    } else {
      const newEv = { ...form, tags, id: `e${Date.now()}` };
      setEvents((prev) => [newEv, ...prev]);
      toast({ type: 'success', title: 'Event created', message: `"${form.title}" has been added.` });
    }
    setModalOpen(false);
  }

  function handleDelete(id) {
    const ev = events.find((e) => e.id === id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast({ type: 'success', title: 'Event deleted', message: `"${ev?.title}" has been removed.` });
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-sm text-gray-500 mt-0.5">{events.length} total · {events.filter(e=>e.type==='upcoming').length} upcoming</p>
        </div>
        <button onClick={openCreate} className="btn-primary gap-2 text-sm">
          <Plus size={16} /> New Event
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9 text-sm" placeholder="Search events…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['all','upcoming','past'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter===f ? 'bg-[var(--color-ags-primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Event</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden lg:table-cell">Location</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400 text-sm">No events found.</td></tr>
              )}
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {ev.banner_image_url ? (
                        <img src={ev.banner_image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[var(--color-ags-pale)] flex items-center justify-center flex-shrink-0">
                          <CalendarDays size={16} className="text-[var(--color-ags-primary)]" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate max-w-[200px]">{ev.title}</p>
                        {ev.is_featured && <span className="inline-flex items-center gap-1 text-[10px] text-amber-600"><Star size={10} fill="currentColor"/>Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-500 hidden md:table-cell whitespace-nowrap">
                    {new Date(ev.event_date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
                  </td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <span className="flex items-center gap-1 text-gray-500 truncate max-w-[160px]">
                      <MapPin size={12} className="flex-shrink-0"/>{ev.location}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`badge text-[11px] ${ev.type==='upcoming' ? 'badge-blue' : 'badge-gray'}`}>
                      {ev.type}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {ev.registration_url && (
                        <a href={ev.registration_url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-[var(--color-ags-primary)] rounded-lg hover:bg-gray-100 transition-colors" title="Open registration link">
                          <ExternalLink size={15}/>
                        </a>
                      )}
                      <button onClick={() => openEdit(ev)} className="p-1.5 text-gray-400 hover:text-[var(--color-ags-primary)] rounded-lg hover:bg-gray-100 transition-colors">
                        <Pencil size={15}/>
                      </button>
                      <button onClick={() => setDeleteTarget(ev.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Event' : 'Create New Event'}
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-ghost text-sm px-4 py-2">Cancel</button>
            <button onClick={handleSave} className="btn-primary text-sm py-2 px-5">
              {editTarget ? 'Save Changes' : 'Create Event'}
            </button>
          </>
        }
      >
        <EventForm form={form} setForm={setForm} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)}
        title="Delete Event"
        message={`Are you sure you want to delete "${events.find(e=>e.id===deleteTarget)?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
