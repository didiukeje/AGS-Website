import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, FolderOpen, Star, CheckCircle, Clock } from 'lucide-react';
import { projects as initialProjects, members } from '../../data/index.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_FORM = {
  title: '', short_description: '', full_description: '',
  cover_image_url: '', status: 'active',
  start_date: '', end_date: '',
  is_featured: false, member_ids: [],
};

function ProjectForm({ form, setForm }) {
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  function toggleMember(id) {
    setForm((p) => ({
      ...p,
      member_ids: p.member_ids.includes(id)
        ? p.member_ids.filter((m) => m !== id)
        : [...p.member_ids, id],
    }));
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="form-label">Project Title *</label>
        <input className="form-input" value={form.title} onChange={(e) => update('title', e.target.value)} required placeholder="e.g. Digital Literacy for All" />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Short Description <span className="text-gray-400 font-normal">(used on project cards)</span></label>
        <input className="form-input" value={form.short_description} maxLength={200} onChange={(e) => update('short_description', e.target.value)} placeholder="One paragraph summary..." />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Full Description</label>
        <textarea className="form-input min-h-[120px] resize-y" value={form.full_description} onChange={(e) => update('full_description', e.target.value)} placeholder="Detailed project description, background, and outcomes..." />
      </div>
      <div>
        <label className="form-label">Status</label>
        <select className="form-input" value={form.status} onChange={(e) => update('status', e.target.value)}>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      <div>
        <label className="form-label">Cover Image URL</label>
        <input className="form-input" value={form.cover_image_url} onChange={(e) => update('cover_image_url', e.target.value)} placeholder="https://... paste Cloudinary URL" />
      </div>
      <div>
        <label className="form-label">Start Date</label>
        <input type="date" className="form-input" value={form.start_date} onChange={(e) => update('start_date', e.target.value)} />
      </div>
      <div>
        <label className="form-label">End Date <span className="text-gray-400 font-normal">(leave blank if ongoing)</span></label>
        <input type="date" className="form-input" value={form.end_date} onChange={(e) => update('end_date', e.target.value)} />
      </div>

      {/* Team members */}
      <div className="sm:col-span-2">
        <label className="form-label">Assigned Members</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
          {members.filter(m => m.status === 'current').map((m) => {
            const checked = form.member_ids.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleMember(m.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                  checked
                    ? 'border-[var(--color-ags-primary)] bg-[var(--color-ags-pale)] text-[var(--color-ags-primary)]'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <img src={m.profile_photo_url} alt="" className="w-6 h-6 rounded-full object-cover" />
                <span className="truncate">{m.first_name}</span>
                {checked && <CheckCircle size={13} className="ml-auto flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input type="checkbox" id="feat-proj" checked={form.is_featured} onChange={(e) => update('is_featured', e.target.checked)} className="w-4 h-4 accent-[var(--color-ags-primary)]" />
        <label htmlFor="feat-proj" className="text-sm font-medium text-gray-700 cursor-pointer">Feature on homepage</label>
      </div>
    </div>
  );
}

export default function ProjectsManager() {
  const toast = useToast();
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = projects.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.status === filter;
    return matchSearch && matchFilter;
  });

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(proj) {
    setEditTarget(proj.id);
    setForm({ ...EMPTY_FORM, ...proj });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.title.trim()) {
      toast({ type: 'error', title: 'Title required', message: 'Please enter a project title.' });
      return;
    }
    if (editTarget) {
      setProjects((prev) => prev.map((p) => p.id === editTarget ? { ...p, ...form } : p));
      toast({ type: 'success', title: 'Project updated', message: `"${form.title}" has been saved.` });
    } else {
      setProjects((prev) => [{ ...form, id: `p${Date.now()}`, impact_stats: [], sdgs: [] }, ...prev]);
      toast({ type: 'success', title: 'Project created', message: `"${form.title}" has been added.` });
    }
    setModalOpen(false);
  }

  function handleDelete(id) {
    const proj = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    toast({ type: 'success', title: 'Deleted', message: `"${proj?.title}" has been removed.` });
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">{projects.length} total · {projects.filter(p=>p.status==='active').length} active</p>
        </div>
        <button onClick={openCreate} className="btn-primary gap-2 text-sm">
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9 text-sm" placeholder="Search projects…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['all','active','completed'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter===f ? 'bg-[var(--color-ags-primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 && (
          <p className="col-span-3 text-center py-16 text-gray-400 text-sm">No projects found.</p>
        )}
        {filtered.map((proj) => (
          <div key={proj.id} className="card group flex flex-col">
            <div className="relative h-40 bg-gray-100 overflow-hidden">
              {proj.cover_image_url ? (
                <img src={proj.cover_image_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FolderOpen size={32} className="text-gray-300" />
                </div>
              )}
              <div className="absolute top-2 left-2 flex gap-1.5">
                <span className={`badge text-[11px] ${proj.status === 'active' ? 'badge-blue' : 'badge-gray'}`}>
                  {proj.status}
                </span>
                {proj.is_featured && (
                  <span className="badge badge-orange text-[11px]">
                    <Star size={9} className="mr-1" fill="currentColor"/>Featured
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 flex flex-col flex-1">
              <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1">{proj.title}</h3>
              <p className="text-xs text-gray-500 leading-relaxed flex-1 line-clamp-2">{proj.short_description}</p>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={11} />
                  {proj.start_date ? new Date(proj.start_date).toLocaleDateString('en-GB',{month:'short',year:'numeric'}) : 'TBD'}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(proj)} className="p-1.5 text-gray-400 hover:text-[var(--color-ags-primary)] rounded-lg hover:bg-gray-100 transition-colors">
                    <Pencil size={14}/>
                  </button>
                  <button onClick={() => setDeleteTarget(proj.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 size={14}/>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Project' : 'Create New Project'} size="lg"
        footer={<><button onClick={() => setModalOpen(false)} className="btn-ghost text-sm px-4 py-2">Cancel</button><button onClick={handleSave} className="btn-primary text-sm py-2 px-5">{editTarget ? 'Save Changes' : 'Create Project'}</button></>}>
        <ProjectForm form={form} setForm={setForm} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)} title="Delete Project"
        message={`Are you sure you want to delete "${projects.find(p=>p.id===deleteTarget)?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
