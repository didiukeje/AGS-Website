import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Users, GripVertical, ExternalLink } from 'lucide-react';
import { members as initialMembers } from '../../data/index.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_FORM = {
  first_name: '', last_name: '', role: '', bio: '',
  profile_photo_url: '', linkedin_url: '', twitter_url: '',
  status: 'current', display_order: 99,
};

function MemberForm({ form, setForm }) {
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Photo preview */}
      <div className="sm:col-span-2 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 border-2 border-gray-200">
          {form.profile_photo_url ? (
            <img src={form.profile_photo_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <Users size={24} />
            </div>
          )}
        </div>
        <div className="flex-1">
          <label className="form-label">Profile Photo URL</label>
          <input className="form-input text-sm" value={form.profile_photo_url} onChange={(e) => update('profile_photo_url', e.target.value)} placeholder="https://... (Cloudinary or direct image URL)" />
        </div>
      </div>

      <div>
        <label className="form-label">First Name *</label>
        <input className="form-input" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} required placeholder="Chioma" />
      </div>
      <div>
        <label className="form-label">Last Name *</label>
        <input className="form-input" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} required placeholder="Okafor" />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Role / Title</label>
        <input className="form-input" value={form.role} onChange={(e) => update('role', e.target.value)} placeholder="e.g. Hub Curator, Impact Officer, Projects Lead" />
      </div>
      <div className="sm:col-span-2">
        <label className="form-label">Bio</label>
        <textarea className="form-input min-h-[100px] resize-y" value={form.bio} onChange={(e) => update('bio', e.target.value)} placeholder="Short professional bio..." />
      </div>
      <div>
        <label className="form-label">LinkedIn URL</label>
        <input className="form-input" value={form.linkedin_url ?? ''} onChange={(e) => update('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." />
      </div>
      <div>
        <label className="form-label">X / Twitter URL</label>
        <input className="form-input" value={form.twitter_url ?? ''} onChange={(e) => update('twitter_url', e.target.value)} placeholder="https://x.com/..." />
      </div>
      <div>
        <label className="form-label">Status</label>
        <select className="form-input" value={form.status} onChange={(e) => update('status', e.target.value)}>
          <option value="current">Current Member</option>
          <option value="alumni">Alumni</option>
        </select>
      </div>
      <div>
        <label className="form-label">Display Order <span className="text-gray-400 font-normal">(lower = first)</span></label>
        <input type="number" className="form-input" min={1} value={form.display_order} onChange={(e) => update('display_order', Number(e.target.value))} />
      </div>
    </div>
  );
}

export default function MembersManager() {
  const toast = useToast();
  const [members, setMembers] = useState(
    [...initialMembers].sort((a, b) => a.display_order - b.display_order)
  );
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = members.filter((m) => {
    const name = `${m.first_name} ${m.last_name}`.toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || m.role?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || m.status === filter;
    return matchSearch && matchFilter;
  });

  function openCreate() {
    setEditTarget(null);
    setForm({ ...EMPTY_FORM, display_order: members.length + 1 });
    setModalOpen(true);
  }

  function openEdit(m) {
    setEditTarget(m.id);
    setForm({ ...EMPTY_FORM, ...m });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.first_name.trim() || !form.last_name.trim()) {
      toast({ type: 'error', title: 'Name required', message: 'Please enter first and last name.' });
      return;
    }
    if (editTarget) {
      setMembers((prev) => prev.map((m) => m.id === editTarget ? { ...m, ...form } : m));
      toast({ type: 'success', title: 'Member updated', message: `${form.first_name} ${form.last_name} has been saved.` });
    } else {
      setMembers((prev) => [...prev, { ...form, id: `m${Date.now()}` }]);
      toast({ type: 'success', title: 'Member added', message: `${form.first_name} ${form.last_name} has been added to the hub.` });
    }
    setModalOpen(false);
  }

  function handleDelete(id) {
    const m = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    toast({ type: 'success', title: 'Member removed', message: `${m?.first_name} ${m?.last_name} has been removed.` });
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-sm text-gray-500 mt-0.5">{members.length} total · {members.filter(m=>m.status==='current').length} current</p>
        </div>
        <button onClick={openCreate} className="btn-primary gap-2 text-sm">
          <Plus size={16}/> Add Member
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9 text-sm" placeholder="Search by name or role…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['all','current','alumni'].map((f) => (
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
                <th className="w-8 px-4 py-3"></th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Member</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden md:table-cell">Role</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden lg:table-cell">Social</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No members found.</td></tr>
              )}
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-4 py-3 text-gray-300 cursor-grab">
                    <GripVertical size={15}/>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.profile_photo_url}
                        alt={m.first_name}
                        className="w-9 h-9 rounded-full object-cover flex-shrink-0 bg-gray-100"
                        onError={(e)=>{e.currentTarget.src=`https://ui-avatars.com/api/?name=${m.first_name}+${m.last_name}&background=C8E6F8&color=0D5CB6`;}}
                      />
                      <div>
                        <p className="font-medium text-gray-900">{m.first_name} {m.last_name}</p>
                        <p className="text-xs text-gray-400 md:hidden">{m.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{m.role}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-[11px] ${m.status==='current' ? 'badge-blue' : 'badge-gray'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex gap-2">
                      {m.linkedin_url && (
                        <a href={m.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[var(--color-ags-primary)] transition-colors" title="LinkedIn">
                          <ExternalLink size={14}/>
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(m)} className="p-1.5 text-gray-400 hover:text-[var(--color-ags-primary)] rounded-lg hover:bg-gray-100 transition-colors">
                        <Pencil size={15}/>
                      </button>
                      <button onClick={() => setDeleteTarget(m.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Member' : 'Add New Member'} size="lg"
        footer={<><button onClick={() => setModalOpen(false)} className="btn-ghost text-sm px-4 py-2">Cancel</button><button onClick={handleSave} className="btn-primary text-sm py-2 px-5">{editTarget ? 'Save Changes' : 'Add Member'}</button></>}>
        <MemberForm form={form} setForm={setForm} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)} title="Remove Member"
        message={`Are you sure you want to remove ${members.find(m=>m.id===deleteTarget)?.first_name}? This action cannot be undone.`}
      />
    </div>
  );
}
