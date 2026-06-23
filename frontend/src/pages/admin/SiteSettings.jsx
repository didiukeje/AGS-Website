import { useState } from 'react';
import { Save, Globe, Mail, Phone, MapPin, Info } from 'lucide-react';
import { siteSettings as initial } from '../../data/index.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function SiteSettings() {
  const toast = useToast();
  const [settings, setSettings] = useState({ ...initial });
  const [saving, setSaving] = useState(false);

  const update = (k, v) => setSettings((p) => ({ ...p, [k]: v }));

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast({ type: 'success', title: 'Settings saved', message: 'Your changes have been saved. Connect backend to persist.' });
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage global site information and social links.</p>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6 text-sm text-blue-700">
        <Info size={16} className="flex-shrink-0 mt-0.5" />
        <p>These settings are currently stored locally. Once the backend is connected, changes here will update the live site without any code changes.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hub Info */}
        <section className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Hub Information</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="form-label">Hub Name</label>
              <input className="form-input" value={settings.hub_name} onChange={(e) => update('hub_name', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Tagline</label>
              <input className="form-input" value={settings.tagline} onChange={(e) => update('tagline', e.target.value)} placeholder="Short, punchy mission statement" />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Description <span className="text-gray-400 font-normal">(used in footer + meta)</span></label>
              <textarea className="form-input min-h-[80px] resize-y" value={settings.description} onChange={(e) => update('description', e.target.value)} />
            </div>
            <div>
              <label className="form-label">Founded Year</label>
              <input type="number" className="form-input" value={settings.founded_year} onChange={(e) => update('founded_year', e.target.value)} />
            </div>
            <div>
              <label className="form-label">WEF Hub Profile URL</label>
              <input className="form-input" value={settings.wef_url} onChange={(e) => update('wef_url', e.target.value)} />
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Contact Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label flex items-center gap-1.5"><Mail size={13}/>Email</label>
              <input type="email" className="form-input" value={settings.email} onChange={(e) => update('email', e.target.value)} />
            </div>
            <div>
              <label className="form-label flex items-center gap-1.5"><Phone size={13}/>Phone</label>
              <input className="form-input" value={settings.phone} onChange={(e) => update('phone', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label flex items-center gap-1.5"><MapPin size={13}/>Address</label>
              <input className="form-input" value={settings.address} onChange={(e) => update('address', e.target.value)} />
            </div>
          </div>
        </section>

        {/* Social links */}
        <section className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Social Media Links</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { key: 'twitter_url',   label: 'X / Twitter'  },
              { key: 'instagram_url', label: 'Instagram'     },
              { key: 'linkedin_url',  label: 'LinkedIn'      },
              { key: 'facebook_url',  label: 'Facebook'      },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="form-label flex items-center gap-1.5"><Globe size={13}/>{label}</label>
                <input className="form-input" value={settings[key] ?? ''} onChange={(e) => update(key, e.target.value)} placeholder="https://..." />
              </div>
            ))}
          </div>
        </section>

        {/* Impact stats */}
        <section className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Impact Statistics</h2>
          <p className="text-xs text-gray-400 mb-4">Displayed on the homepage hero and admin dashboard.</p>
          <div className="grid grid-cols-2 gap-3">
            {settings.impact_stats.map((stat, i) => (
              <div key={i} className="flex gap-2">
                <div className="flex-1">
                  <label className="form-label text-xs">Value</label>
                  <input
                    className="form-input text-sm"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...settings.impact_stats];
                      next[i] = { ...next[i], value: e.target.value };
                      update('impact_stats', next);
                    }}
                  />
                </div>
                <div className="flex-1">
                  <label className="form-label text-xs">Label</label>
                  <input
                    className="form-input text-sm"
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...settings.impact_stats];
                      next[i] = { ...next[i], label: e.target.value };
                      update('impact_stats', next);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Save button */}
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6 gap-2 disabled:opacity-60">
            <Save size={15}/>
            {saving ? 'Saving…' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
