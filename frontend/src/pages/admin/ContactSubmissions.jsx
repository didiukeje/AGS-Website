import { useState } from 'react';
import { Search, Trash2, Mail, MailOpen, Clock, Reply, Circle } from 'lucide-react';
import { contactSubmissions as initialSubs } from '../../data/index.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function ContactSubmissions() {
  const toast = useToast();
  const [subs, setSubs] = useState(initialSubs);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = subs.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.subject?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ||
      (filter === 'unread' && !s.is_read) ||
      (filter === 'read' && s.is_read);
    return matchSearch && matchFilter;
  });

  const unreadCount = subs.filter((s) => !s.is_read).length;

  function markRead(id, read = true) {
    setSubs((prev) => prev.map((s) => s.id === id ? { ...s, is_read: read } : s));
  }

  function openMessage(sub) {
    setSelected(sub);
    if (!sub.is_read) markRead(sub.id, true);
  }

  function handleDelete(id) {
    const sub = subs.find((s) => s.id === id);
    setSubs((prev) => prev.filter((s) => s.id !== id));
    setSelected(null);
    toast({ type: 'success', title: 'Message deleted', message: `Message from ${sub?.name} has been removed.` });
  }

  function markAllRead() {
    setSubs((prev) => prev.map((s) => ({ ...s, is_read: true })));
    toast({ type: 'success', title: 'Done', message: 'All messages marked as read.' });
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {subs.length} total
            {unreadCount > 0 && <span className="ml-2 badge badge-orange text-[11px]">{unreadCount} unread</span>}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-outline text-sm py-2 px-4">
            Mark all as read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9 text-sm" placeholder="Search by name, email or subject…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {[{k:'all',l:'All'},{k:'unread',l:'Unread'},{k:'read',l:'Read'}].map(({k,l}) => (
            <button key={k} onClick={() => setFilter(k)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter===k ? 'bg-[var(--color-ags-primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Messages list */}
      <div className="card overflow-hidden divide-y divide-gray-50">
        {filtered.length === 0 && (
          <div className="py-16 text-center text-gray-400 text-sm">No messages found.</div>
        )}
        {filtered.map((sub) => (
          <div
            key={sub.id}
            onClick={() => openMessage(sub)}
            className={`flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors ${sub.is_read ? 'hover:bg-gray-50' : 'bg-blue-50/40 hover:bg-blue-50/70'}`}
          >
            {/* Avatar */}
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${sub.is_read ? 'bg-gray-200 text-gray-500' : 'bg-[var(--color-ags-primary)] text-white'}`}>
              {sub.name.charAt(0)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold truncate ${sub.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
                    {sub.name}
                  </span>
                  {!sub.is_read && <Circle size={7} fill="var(--color-ags-primary)" className="text-[var(--color-ags-primary)] flex-shrink-0" />}
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 flex items-center gap-1">
                  <Clock size={11} />{formatDate(sub.submitted_at)}
                </span>
              </div>
              <p className={`text-sm truncate mt-0.5 ${sub.is_read ? 'text-gray-500' : 'text-gray-700 font-medium'}`}>{sub.subject}</p>
              <p className="text-xs text-gray-400 truncate mt-0.5">{sub.message}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => markRead(sub.id, !sub.is_read)}
                className="p-1.5 text-gray-400 hover:text-[var(--color-ags-primary)] rounded-lg hover:bg-gray-100 transition-colors"
                title={sub.is_read ? 'Mark as unread' : 'Mark as read'}
              >
                {sub.is_read ? <Mail size={15}/> : <MailOpen size={15}/>}
              </button>
              <button
                onClick={() => setDeleteTarget(sub.id)}
                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete"
              >
                <Trash2 size={15}/>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Message detail modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Message"
        size="md"
        footer={
          <>
            <button
              onClick={() => { markRead(selected.id, !selected.is_read); setSelected(s=>({...s,is_read:!s.is_read})); }}
              className="btn-ghost text-sm px-4 py-2"
            >
              {selected?.is_read ? 'Mark Unread' : 'Mark Read'}
            </button>
            <a
              href={`mailto:${selected?.email}?subject=Re: ${encodeURIComponent(selected?.subject ?? '')}`}
              className="btn-primary text-sm py-2 px-5 flex items-center gap-2"
            >
              <Reply size={15}/> Reply by Email
            </a>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            {/* Sender info */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-[var(--color-ags-primary)] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {selected.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{selected.name}</p>
                <a href={`mailto:${selected.email}`} className="text-xs text-[var(--color-ags-primary)] hover:underline">{selected.email}</a>
              </div>
              <div className="ml-auto text-xs text-gray-400 text-right">
                {formatDate(selected.submitted_at)}
              </div>
            </div>

            {/* Subject */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Subject</p>
              <p className="text-sm font-semibold text-gray-900">{selected.subject || '(no subject)'}</p>
            </div>

            {/* Message body */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Message</p>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100">
                {selected.message}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)} title="Delete Message"
        message={`Are you sure you want to permanently delete this message from "${subs.find(s=>s.id===deleteTarget)?.name}"?`}
      />
    </div>
  );
}
