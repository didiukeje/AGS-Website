import { Link } from 'react-router-dom';
import { Calendar, FolderOpen, Users, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';
import { events, projects, members, contactSubmissions, siteSettings } from '../../data/index.js';

const statCards = [
  {
    label: 'Total Events',
    value: events.length,
    sub: `${events.filter((e) => e.type === 'upcoming').length} upcoming`,
    icon: Calendar,
    color: 'bg-blue-50 text-[var(--color-ags-primary)]',
    to: '/admin/events',
  },
  {
    label: 'Total Projects',
    value: projects.length,
    sub: `${projects.filter((p) => p.status === 'active').length} active`,
    icon: FolderOpen,
    color: 'bg-emerald-50 text-emerald-600',
    to: '/admin/projects',
  },
  {
    label: 'Hub Members',
    value: members.length,
    sub: `${members.filter((m) => m.status === 'current').length} current`,
    icon: Users,
    color: 'bg-purple-50 text-purple-600',
    to: '/admin/members',
  },
  {
    label: 'Messages',
    value: contactSubmissions.length,
    sub: `${contactSubmissions.filter((c) => !c.is_read).length} unread`,
    icon: MessageSquare,
    color: 'bg-orange-50 text-orange-600',
    to: '/admin/contact',
  },
];

export default function Dashboard() {
  const unread = contactSubmissions.filter((c) => !c.is_read);
  const upcoming = events.filter((e) => e.type === 'upcoming').slice(0, 3);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back — here's what's happening with the hub.
        </p>
      </div>

      {/* Impact stats banner */}
      <div className="bg-gradient-to-r from-[var(--color-ags-navy)] to-[var(--color-ags-primary)] rounded-2xl p-6 mb-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-3">
          Hub Impact Overview
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {siteSettings.impact_stats.map(({ label, value }) => (
            <div key={label}>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-blue-200 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, sub, icon: Icon, color, to }) => (
          <Link
            key={label}
            to={to}
            className="card p-5 hover:no-underline group"
          >
            <div className={`inline-flex p-2.5 rounded-xl ${color} mb-3`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming events */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 text-sm">Upcoming Events</h2>
            <Link to="/admin/events" className="text-xs text-[var(--color-ags-primary)] hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <ul className="divide-y divide-gray-50">
            {upcoming.map((ev) => (
              <li key={ev.id} className="px-5 py-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--color-ags-pale)] flex items-center justify-center flex-shrink-0">
                  <Calendar size={15} className="text-[var(--color-ags-primary)]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{ev.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(ev.event_date).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })} · {ev.location}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Unread messages */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 text-sm">
              Unread Messages
              {unread.length > 0 && (
                <span className="ml-2 badge badge-orange text-[10px] px-1.5 py-0.5">
                  {unread.length}
                </span>
              )}
            </h2>
            <Link to="/admin/contact" className="text-xs text-[var(--color-ags-primary)] hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <ul className="divide-y divide-gray-50">
            {unread.slice(0, 3).map((msg) => (
              <li key={msg.id} className="px-5 py-3.5 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold flex-shrink-0">
                  {msg.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{msg.name}</p>
                  <p className="text-xs text-gray-500 truncate">{msg.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(msg.submitted_at).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short',
                    })}
                  </p>
                </div>
              </li>
            ))}
            {unread.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-gray-400">
                All messages have been read.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
