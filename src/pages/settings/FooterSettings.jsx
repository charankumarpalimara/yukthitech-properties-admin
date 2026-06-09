import { useEffect, useState } from 'react';
import { Settings, Smartphone, Share2, Mail, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../../service/api';

const FORM_LABEL = 'text-md font-semibold text-slate-600 block mb-2';
const FORM_INPUT =
  'w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-md font-medium text-slate-800 placeholder:text-slate-400';

const DEFAULT_SOCIAL = [
  { id: 'facebook', label: 'Facebook', href: '', isActive: true },
  { id: 'instagram', label: 'Instagram', href: '', isActive: true },
  { id: 'linkedin', label: 'LinkedIn', href: '', isActive: true },
  { id: 'youtube', label: 'YouTube', href: '', isActive: true },
  { id: 'twitter', label: 'X (Twitter)', href: '', isActive: true },
];

export default function FooterSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    appLinks: { playStore: '', appStore: '' },
    socialLinks: DEFAULT_SOCIAL,
    contact: { phone: '', email: '' },
    newsletterEnabled: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/footer/settings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to load');
        const d = json.data;
        setForm({
          appLinks: {
            playStore: d.appLinks?.playStore || '',
            appStore: d.appLinks?.appStore || '',
          },
          socialLinks: d.socialLinks?.length ? d.socialLinks : DEFAULT_SOCIAL,
          contact: {
            phone: d.contact?.phone || '',
            email: d.contact?.email || '',
          },
          newsletterEnabled: d.newsletterEnabled !== false,
        });
      } catch (err) {
        toast.error(err.message || 'Failed to load footer settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const updateSocial = (index, field, value) => {
    setForm((prev) => {
      const socialLinks = [...prev.socialLinks];
      socialLinks[index] = { ...socialLinks[index], [field]: value };
      return { ...prev, socialLinks };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/footer/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Save failed');
      toast.success('Footer settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save footer settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[320px] text-slate-500 gap-2">
        <Loader2 size={20} className="animate-spin text-primary" />
        <span className="text-md font-semibold">Loading footer settings…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white px-6 py-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Settings size={24} className="text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Footer &amp; App Links</h2>
          <p className="text-md text-slate-500 font-medium mt-1">
            Manage website footer: app store links, social profiles, and contact details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Smartphone size={18} className="text-primary" />
            <h3 className="font-bold text-slate-800 text-md">Mobile app links</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={FORM_LABEL}>Google Play URL</label>
              <input
                type="url"
                className={FORM_INPUT}
                placeholder="https://play.google.com/store/apps/details?id=..."
                value={form.appLinks.playStore}
                onChange={(e) =>
                  setForm((p) => ({ ...p, appLinks: { ...p.appLinks, playStore: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={FORM_LABEL}>Apple App Store URL</label>
              <input
                type="url"
                className={FORM_INPUT}
                placeholder="https://apps.apple.com/app/..."
                value={form.appLinks.appStore}
                onChange={(e) =>
                  setForm((p) => ({ ...p, appLinks: { ...p.appLinks, appStore: e.target.value } }))
                }
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Share2 size={18} className="text-primary" />
            <h3 className="font-bold text-slate-800 text-md">Social media links</h3>
          </div>
          <div className="p-6 space-y-4">
            {form.socialLinks.map((social, index) => (
              <div
                key={social.id}
                className="grid grid-cols-1 md:grid-cols-[140px_1fr_auto] gap-3 items-end border border-slate-100 rounded-lg p-4"
              >
                <div>
                  <label className={FORM_LABEL}>Network</label>
                  <p className="text-md font-bold text-slate-800 m-0">{social.label}</p>
                </div>
                <div>
                  <label className={FORM_LABEL}>Profile URL</label>
                  <input
                    type="url"
                    className={FORM_INPUT}
                    placeholder={`https://${social.id}.com/...`}
                    value={social.href}
                    onChange={(e) => updateSocial(index, 'href', e.target.value)}
                  />
                </div>
                <label className="flex items-center gap-2 text-md font-semibold text-slate-600 pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={social.isActive !== false}
                    onChange={(e) => updateSocial(index, 'isActive', e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  Visible
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Mail size={18} className="text-primary" />
            <h3 className="font-bold text-slate-800 text-md">Contact &amp; newsletter</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={FORM_LABEL}>Phone</label>
              <input
                type="text"
                className={FORM_INPUT}
                value={form.contact.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, contact: { ...p.contact, phone: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={FORM_LABEL}>Email</label>
              <input
                type="email"
                className={FORM_INPUT}
                value={form.contact.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-md font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.newsletterEnabled}
                  onChange={(e) => setForm((p) => ({ ...p, newsletterEnabled: e.target.checked }))}
                  className="rounded border-slate-300 text-primary focus:ring-primary"
                />
                Enable footer newsletter signup
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-page-action font-bold disabled:opacity-60"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
