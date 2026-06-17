import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import {
  User, Mail, Phone, Shield, Edit2, Save, CheckCircle, MapPin, Calendar,
  Building2, Briefcase, Hash, BadgeCheck, Clock, FileText, Globe,
  Camera, X, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMe, updateProfile, updateAvatar } from '../redux/slices/authSlice';
import useAuth from '../hooks/useAuth';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const inputClass =
  'w-full rounded-xl border border-slate-200 px-4 py-2.5 text-md font-medium text-slate-900 outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20';

const readonlyClass =
  'flex min-h-[42px] items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-md font-medium text-slate-800';

function formatDate(value, withDay = false) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: withDay ? 'numeric' : undefined,
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function buildFormFromUser(user) {
  if (!user) {
    return {
      name: '',
      email: '',
      phone: '',
      altPhone: '',
      landline: '',
      gender: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      addressLine1: '',
      designation: '',
      department: '',
      companyName: '',
      bio: '',
    };
  }

  const address = user.address || {};

  return {
    name: user.name || '',
    email: user.email || '',
    phone: user.mobile || user.phone || '',
    altPhone: user.altPhone || user.alternateMobile || user.secondaryMobile || '',
    landline: user.landline || '',
    gender: user.gender || '',
    city: user.city || address.city || '',
    state: user.state || address.state || '',
    pincode: user.pincode || address.pincode || address.zip || '',
    country: user.country || address.country || 'India',
    addressLine1: user.addressLine1 || address.addressLine1 || address.fullAddress || address.line1 || '',
    designation: user.designation || user.jobTitle || '',
    department: user.department || '',
    companyName: user.companyName || user.businessName || '',
    bio: user.bio || user.about || '',
  };
}

function ProfileField({
  label,
  icon: Icon,
  name,
  value,
  editMode,
  onChange,
  type = 'text',
  readOnly = false,
  multiline = false,
  placeholder,
}) {
  const fieldId = `profile-${name}`;

  return (
    <div>
      <label className="mb-2 block text-md font-semibold text-slate-500" htmlFor={fieldId}>
        {label}
      </label>
      {editMode && !readOnly ? (
        multiline ? (
          <textarea
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            rows={3}
            placeholder={placeholder}
            className={`${inputClass} resize-none`}
          />
        ) : (
          <input
            id={fieldId}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={inputClass}
          />
        )
      ) : (
        <div className={readonlyClass}>
          {Icon && <Icon size={15} className="shrink-0 text-slate-400" strokeWidth={1.75} />}
          <span className="min-w-0 truncate">{value || '—'}</span>
        </div>
      )}
    </div>
  );
}

function SectionCard({ eyebrow, title, children, action }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
          )}
          <h2 className="text-md font-bold text-slate-900">{title}</h2>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function MetaTile({ icon: Icon, label, value, theme = 'green' }) {
  const themes = {
    green: 'bg-[#F0F7F4] text-primary ring-primary/10',
    gold: 'bg-[#F3EDE2] text-[#604B30] ring-[#E7DBC5]',
    blue: 'bg-blue-50 text-blue-600 ring-blue-100',
    slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${themes[theme]}`}>
        <Icon size={15} strokeWidth={1.75} />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-md font-bold text-slate-800">{value}</p>
    </div>
  );
}

export default function AdminProfile() {
  const dispatch = useDispatch();
  const { user, isLoading, error } = useAuth();
  const fileInputRef = useRef(null);

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(buildFormFromUser(null));
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) setFormData(buildFormFromUser(user));
  }, [user]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(f => ({ ...f, [name]: value }));
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleImageUpload = async e => {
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
        altPhone: formData.altPhone,
        landline: formData.landline,
        gender: formData.gender,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        country: formData.country,
        addressLine1: formData.addressLine1,
        designation: formData.designation,
        department: formData.department,
        companyName: formData.companyName,
        bio: formData.bio,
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
    if (user) setFormData(buildFormFromUser(user));
    setEditMode(false);
  };

  if (isLoading && !user) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-md font-medium text-slate-500">Loading profile…</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3">
        <AlertCircle className="text-rose-500" size={24} />
        <p className="text-md font-medium text-rose-600">{error}</p>
        <button type="button" className={apBtnSecondary} onClick={() => dispatch(fetchMe())}>
          Retry
        </button>
      </div>
    );
  }

  if (!user) return null;

  const userId = user._id || user.id || '—';
  const roleLabel = user.role || (user.accountType === 'admin' ? 'Administrator' : 'Staff');
  const accountType = user.accountType || user.type || 'admin';
  const statusLabel = user.status || (user.verified ? 'Active' : 'Pending');
  const initials = formData.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A';

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Account</p>
            <h1 className="text-xl font-bold text-slate-900">My profile</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Manage your personal, contact, and professional details
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {saved && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-md font-semibold text-emerald-700">
                <CheckCircle size={15} />
                Saved
              </span>
            )}
            {!editMode ? (
              <button type="button" className={apBtnAction} onClick={() => setEditMode(true)}>
                <Edit2 size={15} />
                Edit profile
              </button>
            ) : (
              <>
                <button type="button" className={apBtnSecondary} onClick={handleCancel}>
                  <X size={15} />
                  Cancel
                </button>
                <button type="button" className={apBtnAction} disabled={isLoading} onClick={handleSave}>
                  <Save size={15} />
                  Save changes
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-br from-primary via-[#034432] to-[#012319] px-5 pb-5 pt-6 text-center">
              <button
                type="button"
                onClick={handleAvatarClick}
                className="group relative mx-auto mb-4 block"
              >
                {user.avatar ? (
                  <img
                    src={`${user.avatar}?t=${Date.now()}`}
                    alt=""
                    className="h-20 w-20 rounded-2xl border-2 border-[#C5A880]/50 object-cover shadow-lg"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#C5A880]/50 bg-white/10 text-2xl font-bold text-white shadow-lg">
                    {initials}
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-900/50 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {uploading ? 'Uploading…' : (
                    <span className="flex items-center gap-1">
                      <Camera size={14} />
                      Change
                    </span>
                  )}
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

              <h2 className="text-md font-bold text-white">{formData.name || 'Admin'}</h2>
              <p className="mt-1 truncate text-md font-medium text-white/75">{formData.email || '—'}</p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-xs font-bold uppercase tracking-wide text-[#F3EDE2]">
                  <Shield size={12} className="text-[#C5A880]" />
                  {roleLabel}
                </span>
                {user.verified && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/30 bg-emerald-500/20 px-2 py-1 text-xs font-bold text-emerald-100">
                    <BadgeCheck size={12} />
                    Verified
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3">
              <MetaTile icon={Calendar} label="Joined" value={formatDate(user.createdAt)} theme="gold" />
              <MetaTile icon={Clock} label="Updated" value={formatDate(user.updatedAt)} theme="slate" />
              <MetaTile icon={Globe} label="Status" value={statusLabel} theme="blue" />
            </div>
          </div>

          {/* Account meta — read only */}
          <SectionCard eyebrow="System" title="Account identifiers">
            <div className="space-y-3">
              <ProfileField label="User ID" icon={Hash} name="userId" value={String(userId)} readOnly />
              <ProfileField label="Account type" icon={Shield} name="accountType" value={accountType} readOnly />
              <ProfileField label="Role" icon={Briefcase} name="role" value={roleLabel} readOnly />
              <ProfileField
                label="Member since"
                icon={Calendar}
                name="createdAt"
                value={formatDate(user.createdAt, true)}
                readOnly
              />
            </div>
          </SectionCard>
        </div>

        {/* Main form */}
        <div className="space-y-6 lg:col-span-8">
          <SectionCard eyebrow="Personal" title="Personal information">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField label="Full name" icon={User} name="name" value={formData.name} editMode={editMode} onChange={handleChange} />
              <ProfileField label="Gender" icon={User} name="gender" value={formData.gender} editMode={editMode} onChange={handleChange} placeholder="e.g. Male, Female, Other" />
              <ProfileField label="Email address" icon={Mail} name="email" type="email" value={formData.email} editMode={editMode} onChange={handleChange} />
              <ProfileField label="Mobile number" icon={Phone} name="phone" type="tel" value={formData.phone} editMode={editMode} onChange={handleChange} />
              <ProfileField label="Alternate mobile" icon={Phone} name="altPhone" type="tel" value={formData.altPhone} editMode={editMode} onChange={handleChange} />
              <ProfileField label="Landline" icon={Phone} name="landline" type="tel" value={formData.landline} editMode={editMode} onChange={handleChange} />
            </div>
          </SectionCard>

          <SectionCard eyebrow="Location" title="Address & location">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <ProfileField
                  label="Street address"
                  icon={MapPin}
                  name="addressLine1"
                  value={formData.addressLine1}
                  editMode={editMode}
                  onChange={handleChange}
                  placeholder="Building, street, area"
                />
              </div>
              <ProfileField label="City" icon={MapPin} name="city" value={formData.city} editMode={editMode} onChange={handleChange} />
              <ProfileField label="State" icon={MapPin} name="state" value={formData.state} editMode={editMode} onChange={handleChange} />
              <ProfileField label="PIN code" icon={Hash} name="pincode" value={formData.pincode} editMode={editMode} onChange={handleChange} />
              <ProfileField label="Country" icon={Globe} name="country" value={formData.country} editMode={editMode} onChange={handleChange} />
            </div>
          </SectionCard>

          <SectionCard eyebrow="Professional" title="Work & organization">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField label="Designation" icon={Briefcase} name="designation" value={formData.designation} editMode={editMode} onChange={handleChange} placeholder="e.g. Operations Manager" />
              <ProfileField label="Department" icon={Building2} name="department" value={formData.department} editMode={editMode} onChange={handleChange} placeholder="e.g. Admin, Sales" />
              <div className="sm:col-span-2">
                <ProfileField label="Company / organization" icon={Building2} name="companyName" value={formData.companyName} editMode={editMode} onChange={handleChange} />
              </div>
              <div className="sm:col-span-2">
                <ProfileField
                  label="Bio / notes"
                  icon={FileText}
                  name="bio"
                  value={formData.bio}
                  editMode={editMode}
                  onChange={handleChange}
                  multiline
                  placeholder="Short description about your role or responsibilities"
                />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
