import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Avatar from '../components/ui/Avatar';
import { fetchMe, updateProfile, updateAvatar } from '../redux/slices/authSlice';
import useAuth from '../hooks/useAuth';
import { User, Mail, Phone, Shield, Edit2, Save, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  apPage,
  apCard,
  apCardPad,
  apTitle,
  apSubtitle,
  apSectionTitle,
  apLabel,
  apInput,
  apReadonly,
  apBtnPrimary,
  apBtnSecondary,
} from '../adminPanelTw';

export default function AdminProfile() {
  const dispatch = useDispatch();
  const { user, isLoading, error, isStaff } = useAuth();
  const fileInputRef = useRef(null);

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.mobile || user.phone || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setUploading(true);
    try {
      await dispatch(updateAvatar(file)).unwrap();
      toast.success('Photo updated');
      dispatch(fetchMe());
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    const result = await dispatch(
      updateProfile({
        name: formData.name,
        email: formData.email,
        mobile: formData.phone,
      })
    );
    if (updateProfile.fulfilled.match(result)) {
      setEditMode(false);
      setSaved(true);
      toast.success('Profile saved');
      setTimeout(() => setSaved(false), 2500);
    } else {
      toast.error(result.payload || 'Could not save profile');
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.mobile || user.phone || '',
      });
    }
    setEditMode(false);
  };

  if (isLoading && !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-md font-medium text-slate-500">Loading profile…</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-md font-medium text-red-600">{error}</p>
        <button type="button" className={apBtnSecondary} onClick={() => dispatch(fetchMe())}>
          Retry
        </button>
      </div>
    );
  }

  if (!user) return null;

  const roleLabel =
    user.role || (user.accountType === 'admin' ? 'Administrator' : 'Staff');
  const permissionLabels = Array.isArray(user.permissions) ? user.permissions : [];
  const joined = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : '—';

  return (
    <div className={apPage}>
      <div className={`${apCard} ${apCardPad}`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className={apTitle}>My profile</h1>
            <p className={apSubtitle}>Update your admin account details</p>
          </div>
          {saved && (
            <div className="flex items-center gap-2 text-md font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-md">
              <CheckCircle size={16} />
              Saved
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-200">
          {!isStaff ? (
            <>
              <button
                type="button"
                onClick={handleAvatarClick}
                className="relative shrink-0 rounded-full overflow-hidden border-2 border-slate-200 hover:ring-2 hover:ring-primary/30 transition-all"
              >
                <Avatar
                  src={user.avatar ? `${user.avatar}?t=${Date.now()}` : undefined}
                  initials={formData.name?.charAt(0)?.toUpperCase() || 'A'}
                  size="xl"
                />
                <span className="absolute inset-0 bg-slate-900/50 text-white text-md font-medium flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  {uploading ? '…' : 'Change'}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </>
          ) : (
            <Avatar
              initials={formData.name?.charAt(0)?.toUpperCase() || 'A'}
              size="xl"
            />
          )}
          <div className="min-w-0">
            <p className="text-base font-semibold text-slate-900 truncate">{formData.name}</p>
            <p className="text-md text-slate-500 truncate">{formData.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-md font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                <Shield size={12} />
                {roleLabel}
              </span>
              {isStaff && permissionLabels.length > 0 && (
                <span className="text-md text-slate-500">
                  Access: {permissionLabels.join(', ')}
                </span>
              )}
              {joined !== '—' && (
                <span className="text-md font-medium text-slate-500">Joined {joined}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={`${apCard} ${apCardPad}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className={apSectionTitle}>Account details</p>
          {!editMode ? (
            <button type="button" className={apBtnSecondary} onClick={() => setEditMode(true)}>
              <Edit2 size={14} />
              Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button type="button" className={apBtnSecondary} onClick={handleCancel}>
                Cancel
              </button>
              <button type="button" className={apBtnPrimary} disabled={isLoading} onClick={handleSave}>
                <Save size={14} />
                Save
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
          <div>
            <label className={apLabel} htmlFor="admin-name">
              Full name
            </label>
            {editMode ? (
              <input
                id="admin-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={apInput}
              />
            ) : (
              <div className={apReadonly}>
                <User size={14} className="text-slate-400 shrink-0" />
                {formData.name || '—'}
              </div>
            )}
          </div>

          <div>
            <label className={apLabel}>Role</label>
            <div className={apReadonly}>
              <Shield size={14} className="text-slate-400 shrink-0" />
              {roleLabel}
            </div>
          </div>

          <div>
            <label className={apLabel} htmlFor="admin-email">
              Email
            </label>
            {editMode ? (
              <input
                id="admin-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={apInput}
              />
            ) : (
              <div className={apReadonly}>
                <Mail size={14} className="text-slate-400 shrink-0" />
                {formData.email || '—'}
              </div>
            )}
          </div>

          <div>
            <label className={apLabel} htmlFor="admin-phone">
              Mobile
            </label>
            {editMode ? (
              <input
                id="admin-phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={apInput}
              />
            ) : (
              <div className={apReadonly}>
                <Phone size={14} className="text-slate-400 shrink-0" />
                {formData.phone || '—'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
