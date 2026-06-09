import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import { UserPlus, Mail, Edit2, Trash2, Shield, Calendar, Activity, Phone, CheckCircle, XCircle, Clock, Search } from 'lucide-react';
import { 
  fetchStaffMembers, 
  addStaffMember, 
  updateStaffMember, 
  deleteStaffMember, 
  sendOTP, 
  verifyOTP,
  clearError,
  clearOTPError,
  resetOTPState,
  setLocalOTPState,
  decrementOTPTimer,
  setLoading,
  setError 
} from '../redux/slices/staffSlice';
import { fetchRoles } from '../redux/slices/roleSlice';
// import { useSelector } from 'react-redux';

export default function StaffMembers() {
  const dispatch = useDispatch();
  const { 
    members, 
    loading, 
    error, 
    otpLoading, 
    otpError, 
    lastOTPResponse,
    localOTPSent,
    localOTPTimer,
    localStoredOTP,
    pagination
  } = useSelector((state) => state.staff);
  const roles = useSelector((state) => state.roles.roles);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [formData, setFormData] = useState({ id: null, name: '', role: 'Moderator', email: '', phone: '', phoneVerified: false, otp: '', otpSent: false, otpTimer: 0, status: 'Active', avatar: '' });
  const [formErrors, setFormErrors] = useState({});

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Fetch staff members and roles on component mount and when pagination/filter changes
  useEffect(() => {
    dispatch(fetchStaffMembers({
      page: currentPage,
      limit: itemsPerPage,
      search: searchTerm,
      status: statusFilter,
      role: roleFilter
    }));
    // Also fetch roles if not already loaded
    if (roles.length === 0) {
      dispatch(fetchRoles());
    }
  }, [dispatch, currentPage, itemsPerPage, searchTerm, statusFilter, roleFilter, roles.length]);

  // Handle OTP timer countdown using Redux
  useEffect(() => {
    const interval = setInterval(() => {
      if (localOTPTimer > 0) {
        dispatch(decrementOTPTimer());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [dispatch, localOTPTimer]);

  // Handle OTP response from Redux
  useEffect(() => {
    if (lastOTPResponse && lastOTPResponse.success) {
      // OTP state is already managed in Redux slice
      console.log('Redux OTP Response:', lastOTPResponse);
    }
  }, [lastOTPResponse]);

  // Define columns for DataTable
  const columns = [
    {
      header: 'Staff Member',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
            <div className="w-full h-full bg-primary text-white flex items-center justify-center text-md font-bold">
              {row.name?.substring(0, 1) || 'N'}
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-800 leading-none text-md truncate group-hover:text-primary transition-colors">{row.name || 'Unknown'}</p>
            <p className="text-md text-slate-400 mt-1.5 font-medium flex items-center gap-1.5">
              <span className="text-primary font-bold">#{(row._id || row.id)?.toString().slice(-4).toUpperCase()}</span>
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Role',
      className: 'hidden md:table-cell',
      cell: (row) => (
        <TableBadge variant="neutral">{row.roleId?.name || row.role || 'N/A'}</TableBadge>
      )
    },
    {
      header: 'Contact',
      className: 'hidden lg:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-slate-500">
          <Mail size={12} className="text-slate-300" />
          <span className="text-md font-bold text-slate-500">{row.email || 'N/A'}</span>
        </div>
      )
    },
    {
      header: 'Status',
      className: 'text-center',
      cell: (row) => (
        <TableBadge variant="status">
          {row.isActive !== undefined ? (row.isActive ? 'Active' : 'Inactive') : (row.status || 'N/A')}
        </TableBadge>
      )
    },
    {
      header: 'Phone Verified',
      className: 'hidden sm:table-cell',
      cell: (row) => (
        <TableBadge
          variant="status"
          tone={row.phoneVerified ? 'text-emerald-700 bg-emerald-50' : 'text-gold-700 bg-gold-50'}
        >
          {row.phoneVerified ? 'Verified' : 'Not verified'}
        </TableBadge>
      )
    },
    {
      header: 'Operations',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => handleEditMember(row)}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => handleDeleteMember(row)}
            className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  const handleAddMember = () => {
    setModalMode('add');
    setFormData({ id: null, name: '', role: 'Moderator', email: '', phone: '', phoneVerified: false, otp: '', otpSent: false, otpTimer: 0, status: 'Active', avatar: '' });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEditMember = (member) => {
    setModalMode('edit');
    setFormData({ 
      ...member,
      phone: member.mobile || member.phone, // Map mobile to phone for form
      role: member.roleId?.name || member.role, // Map roleId to role name
      roleId: member.roleId?._id || member.roleId, // Preserve original roleId
      status: member.isActive !== undefined ? (member.isActive ? 'Active' : 'Inactive') : member.status
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteMember = (member) => {
    setMemberToDelete(member);
    setIsDeleteModalOpen(true);
  };

  const handleSendOTP = () => {
    if (formData.phone && formData.phone.length === 10) {
      dispatch(sendOTP(formData.phone));
    }
  };

  const validatePhone = (phone) => {
    // Remove all non-numeric characters
    const cleanPhone = phone.replace(/\D/g, '');
    // Check if exactly 10 digits
    return cleanPhone.length === 10;
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // Only allow numeric characters
    const numericValue = value.replace(/\D/g, '');
    // Limit to 10 digits
    const truncatedValue = numericValue.slice(0, 10);
    
    setFormData({ 
      ...formData, 
      phone: truncatedValue, 
      phoneVerified: false, 
      otpSent: false, 
      otpTimer: 0 
    });
    // Clear phone error when user starts typing
    setFormErrors(prev => ({ ...prev, phone: undefined }));
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    // Clear error for this field when user starts typing
    setFormErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validateForm = () => {
    const errors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    
    // Role validation
    if (!formData.role) {
      errors.role = 'Role is required';
    }
    
    // Status validation
    if (!formData.status) {
      errors.status = 'Status is required';
    }
    
    // Email validation
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Phone validation
    if (!formData.phone) {
      errors.phone = 'Phone number is required';
    } else if (formData.phone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits';
    } else if (!formData.phoneVerified) {
      errors.phone = 'Phone number must be verified';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleVerifyOTP = () => {
    if (formData.enteredOTP && formData.enteredOTP.length === 6) {
      dispatch(verifyOTP({ mobile: formData.phone, otp: formData.enteredOTP }))
        .unwrap()
        .then((result) => {
          if (result.success && result.verified) {
            setFormData({ 
              ...formData, 
              phoneVerified: true, 
              otpSent: false, 
              otp: '',
              enteredOTP: '',
              otpTimer: 0
            });
            // Clear phone error when verified
            setFormErrors(prev => ({ ...prev, phone: undefined }));
            dispatch(clearOTPError());
          }
        })
        .catch((error) => {
          alert('Invalid OTP. Please try again.');
        });
    }
  };
  const confirmDeleteMember = () => {
    if (memberToDelete) {
      dispatch(deleteStaffMember(memberToDelete._id || memberToDelete.id));
      setIsDeleteModalOpen(false);
      setMemberToDelete(null);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    
    // Debug: log form data
    console.log('Form Data:', formData);
    console.log('Available Roles:', roles);
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    // Find the role ID from the role name or use existing roleId
    let selectedRole;
    let roleId;
    
    console.log('Form role value:', formData.role);
    console.log('Available roles:', roles);
    console.log('Form roleId:', formData.roleId);
    console.log('Modal mode:', modalMode);
    
    // In edit mode, use the existing roleId if available
    if (modalMode === 'edit' && formData.roleId) {
      roleId = formData.roleId;
      console.log('Using existing roleId from edit mode:', roleId);
    } else if (roles.length > 0) {
      // Use actual roles from database for new staff or if roleId not available
      selectedRole = roles.find(r => r.name === formData.role);
      roleId = selectedRole?._id || selectedRole?.id;
      console.log('Found role in database:', selectedRole);
      
      if (!roleId) {
        console.error('Role ID not found for role:', formData.role);
        // Use the first available role as fallback
        roleId = roles[0]._id || roles[0].id;
        console.warn('Using first available role as fallback:', roleId);
      }
    } else {
      // No roles available - this is an error condition
      console.error('No roles available in database. Cannot create staff member.');
      alert('No roles are available. Please create a role first before adding staff members.');
      return;
    }
    
    console.log('Selected Role:', selectedRole);
    console.log('Role ID:', roleId);
    
    const staffData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      roleId: roleId,
      status: formData.status,
      phoneVerified: formData.phoneVerified
    };
    
    console.log('Staff Data to Send:', staffData);
    
    if (modalMode === 'add') {
      dispatch(addStaffMember(staffData));
    } else {
      dispatch(updateStaffMember({ id: formData._id || formData.id, staffData }));
    }
    setIsModalOpen(false);
    // Clear form errors on successful save
    setFormErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Access Directory</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Manage administrative personnel and access levels</p>
        </div>
        <button onClick={handleAddMember} className="btn-page-action gap-2 font-bold active:scale-95">
          <UserPlus size={16} />Authorize Staff
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="flex flex-wrap justify-center gap-6">
        {[
          { label: 'Active Staff', value: members.filter(m => m.isActive).length, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Inactive Staff', value: members.filter(m => !m.isActive).length, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50' },
          { label: 'Verified', value: members.filter(m => m.phoneVerified).length, icon: Shield, color: 'text-primary', bg: 'bg-primary/5' },
          { label: 'Not Verified', value: members.filter(m => !m.phoneVerified).length, icon: Clock, color: 'text-gold-700', bg: 'bg-gold-50' },
        ].map(s => (
          <div key={s.label} className="flex-1 min-w-[200px] bg-white rounded-lg p-5 border border-slate-200 shadow-sm hover:border-primary/30 transition-all cursor-pointer flex items-center gap-4 group">
            <div className={`w-12 h-12 rounded-xl ${s.bg} border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div>
              <p className="text-md font-semibold text-slate-500 mb-1">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums leading-none">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table Area */}
      <div className="bg-white rounded-md border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex justify-between flex-wrap gap-6 items-end">
          <div className="flex-1 max-w-[400px]">
            <label className="text-md font-semibold text-slate-500 mb-2.5 block ml-1">Search Staff</label>
            <div className="relative group">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
              <input
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-md font-medium text-slate-700 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all duration-300 placeholder:text-slate-400 shadow-sm"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-40">
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { label: 'All Status', value: '' },
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' }
                ]}
                placeholder={null}
                className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer"
                labelClassName="!font-semibold !text-slate-500 !ml-1"
              />
            </div>
            <div className="w-40">
              <Select
                label="Role"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { label: 'All Roles', value: '' },
                  ...roles.map(role => ({ label: role.name, value: role.name }))
                ]}
                placeholder={null}
                className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer"
                labelClassName="!font-semibold !text-slate-500 !ml-1"
              />
            </div>
          </div>
        </div>

        <DataTable 
          columns={columns} 
          data={members}
          loading={loading}
          error={error}
          emptyIcon={UserPlus}
          emptyMessage="No staff members found"
          onRetry={() => dispatch(fetchStaffMembers({
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm,
            status: statusFilter,
            role: roleFilter
          }))}
        />

        {/* Pagination Area */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>


      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === 'add' ? 'Add Staff Member' : 'Edit Staff Member'} size="md">
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="text-md font-semibold text-slate-600 mb-2 block">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => handleInputChange('name', e.target.value)}
              className={`admin-form-input ${
                formErrors.name ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20' : ''
              }`}
              placeholder="Enter full name"
            />
            {formErrors.name && (
              <p className="text-md text-rose-500 mt-1 flex items-center gap-1">
                <XCircle size={10} /> {formErrors.name}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Role *"
              value={formData.role}
              onChange={e => handleInputChange('role', e.target.value)}
              options={roles.length > 0 ? roles.map(r => ({ value: r.name, label: r.name })) : []}
              placeholder={roles.length === 0 ? 'No roles available — create a role first' : 'Select a role'}
              error={formErrors.role || (roles.length === 0 ? 'No roles available' : null)}
            />
            <Select
              label="Status *"
              value={formData.status}
              onChange={e => handleInputChange('status', e.target.value)}
              options={['Active', 'Inactive']}
              placeholder={null}
              error={formErrors.status}
            />
          </div>
          <div>
            <label className="text-md font-semibold text-slate-600 mb-2 block">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={e => handleInputChange('email', e.target.value)}
              className={`admin-form-input ${
                formErrors.email ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20' : ''
              }`}
              placeholder="email@example.com"
            />
            {formErrors.email && (
              <p className="text-md text-rose-500 mt-1 flex items-center gap-1">
                <XCircle size={10} /> {formErrors.email}
              </p>
            )}
          </div>
          <div>
            <label className="text-md font-semibold text-slate-600 mb-2 block">Phone Number *</label>
            <div className="flex gap-2">
              <input
                type="tel"
                value={formData.phone}
                onChange={handlePhoneChange}
                className={`admin-form-input flex-1 ${
                  formErrors.phone || (formData.phone && formData.phone.length !== 10)
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : ''
                }`}
                placeholder="Enter 10-digit phone number"
                maxLength={10}
              />
              <button
                type="button"
                onClick={handleSendOTP}
                disabled={!formData.phone || formData.phone.length !== 10 || localOTPTimer > 0 || otpLoading || formData.phoneVerified}
                className={`px-4 py-2.5 rounded-md border text-md font-bold transition-all flex items-center gap-2 ${
                  localOTPTimer > 0 || !formData.phone || formData.phone.length !== 10 || otpLoading || formData.phoneVerified
                    ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                    : 'bg-primary text-white border-primary hover:bg-primary-dark'
                }`}
              >
                {otpLoading ? (
                  <><div className="animate-spin rounded-full h-3 w-3 border-b border-white"></div> Sending...</>
                ) : localOTPTimer > 0 ? (
                  <><Clock size={14} /> {localOTPTimer}s</>
                ) : formData.phoneVerified ? (
                  <><CheckCircle size={14} /> Verified</>
                ) : (
                  'Send OTP'
                )}
              </button>
            </div>
            
            {localOTPSent && (
              <div className="mt-3 p-3 bg-slate-50 rounded-md border border-slate-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.enteredOTP || ''}
                    onChange={e => setFormData({ ...formData, enteredOTP: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-md border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none text-md font-medium"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOTP}
                    disabled={!formData.enteredOTP || formData.enteredOTP.length !== 6 || otpLoading}
                    className={`px-4 py-2 rounded-md border text-md font-bold transition-all flex items-center gap-2 ${
                      !formData.enteredOTP || formData.enteredOTP.length !== 6 || otpLoading
                        ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                        : 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600'
                    }`}
                  >
                    {otpLoading ? (
                      <><div className="animate-spin rounded-full h-3 w-3 border-b border-white"></div> Verifying...</>
                    ) : (
                      'Verify'
                    )}
                  </button>
                </div>
                <p className="text-md text-slate-400 mt-2">
                  OTP sent to {formData.phone}. Check your messages.
                </p>
              </div>
            )}
            
            {formErrors.phone && (
              <p className="text-md text-rose-500 mt-1 flex items-center gap-1">
                <XCircle size={10} /> {formErrors.phone}
              </p>
            )}
            
            {formData.phone && !localOTPSent && !formData.phoneVerified && (
              <p className="text-md mt-1.5">
                {formData.phone.length === 10 ? (
                  <span className="text-slate-400">
                    Click "Send OTP" to verify phone number
                  </span>
                ) : (
                  <span className="text-rose-500 flex items-center gap-1">
                    <XCircle size={12} /> Enter exactly 10 digits
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-200 bg-white rounded-md text-md font-bold text-slate-500 hover:bg-slate-50 transition-all">Cancel</button>
            <button type="submit" className="btn-page-action font-bold active:scale-95">
              {modalMode === 'add' ? 'Add Member' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteMember}
        itemType="staff member"
        itemName={memberToDelete?.name}
      />
    </div>
  );
}
