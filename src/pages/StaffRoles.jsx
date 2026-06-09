import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Shield, Plus, Edit2, Trash2, CheckSquare } from 'lucide-react';
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import TableBadge from '../components/ui/TableBadge';
import { fetchRoles, createRole, updateRole, deleteRole } from '../redux/slices/roleSlice';

/** Only these admin modules can be granted via staff roles. */
const AVAILABLE_PERMISSIONS = ['Properties', 'Banners', 'Support Tickets'];

const sanitizePermissions = (permissions = []) =>
  (Array.isArray(permissions) ? permissions : []).filter((p) =>
    AVAILABLE_PERMISSIONS.includes(p)
  );

export default function StaffRoles() {
  const dispatch = useDispatch();
  const { roles, loading, error } = useSelector((state) => state.roles);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [formData, setFormData] = useState({ name: '', permissions: [], userId: null });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchRoles());
  }, [dispatch]);

  const handleAddRole = () => {
    setModalMode('add');
    setFormData({ name: '', permissions: [], userId: null });
    setIsModalOpen(true);
  };

  const handleEditRole = (role) => {
    setModalMode('edit');
    setFormData({
      _id: role._id,
      name: role.name,
      permissions: sanitizePermissions(role.permissions),
      userId: role.userId
    });
    setIsModalOpen(true);
  };

  const handleDeleteRole = (role) => {
    setRoleToDelete(role);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteRole = () => {
    if (roleToDelete) {
      dispatch(deleteRole(roleToDelete._id));
      setIsDeleteModalOpen(false);
      setRoleToDelete(null);
    }
  };

  const handleTogglePermission = (perm) => {
    setFormData(prev => {
      const isSelected = prev.permissions.includes(perm);
      if (isSelected) {
        return { ...prev, permissions: prev.permissions.filter(p => p !== perm) };
      }
      return { ...prev, permissions: [...prev.permissions, perm] };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      permissions: sanitizePermissions(formData.permissions),
    };
    if (modalMode === 'add') {
      dispatch(createRole(payload));
    } else {
      dispatch(updateRole(payload));
    }
    setIsModalOpen(false);
  };

  if (loading && roles.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center bg-white rounded-lg border border-slate-200 shadow-sm px-8 py-6">
          <p className="text-md font-medium text-rose-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => dispatch(fetchRoles())}
            className="btn-page-action font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Staff Roles</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Define access permissions and administrative hierarchies</p>
        </div>
        <button
          type="button"
          onClick={handleAddRole}
          className="btn-page-action font-semibold gap-2 active:scale-95"
        >
          <Plus size={16} />
          Add new role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.length === 0 ? (
          <div className="col-span-full bg-white rounded-lg border border-slate-200 shadow-sm p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <Shield size={22} className="text-slate-400" />
              </div>
              <div>
                <h3 className="text-md font-semibold text-slate-900 mb-2">No staff roles found</h3>
                <p className="text-md text-slate-500 mb-6 font-medium">
                  {loading ? 'Loading roles…' : 'Create your first staff role to manage team access.'}
                </p>
                {!loading && (
                  <button
                    type="button"
                    onClick={handleAddRole}
                    className="btn-page-action font-semibold gap-2 active:scale-95"
                  >
                    <Plus size={16} />
                    Create first role
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          roles.map((role) => {
            const activePermissions = sanitizePermissions(role.permissions);
            const displayPermissions = activePermissions.slice(0, 6);
            const hiddenCount = activePermissions.length - displayPermissions.length;

            return (
              <div
                key={role._id}
                className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-primary/30 transition-all"
              >
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <Shield size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-md font-semibold text-slate-900 truncate">{role.name}</h3>
                      <div className="mt-1">
                        <TableBadge variant="neutral">{role.type || 'Custom'}</TableBadge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditRole(role)}
                      className="p-2 rounded-md bg-white border border-slate-200 hover:bg-primary/10 hover:text-primary text-slate-500 transition-all"
                      title="Edit role"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRole(role)}
                      className="p-2 rounded-md bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-500 transition-all"
                      title="Delete role"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="px-6 py-4 flex-1">
                  <p className="text-md font-medium text-slate-500 mb-3">
                    Permissions
                    <span className="text-slate-400 font-normal ml-1">({activePermissions.length})</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {displayPermissions.length > 0 ? (
                      displayPermissions.map((perm, i) => (
                        <TableBadge key={i} variant="neutral" dot={false}>
                          {perm}
                        </TableBadge>
                      ))
                    ) : (
                      <span className="text-md font-medium text-slate-400">No permissions assigned</span>
                    )}
                    {hiddenCount > 0 && (
                      <TableBadge variant="neutral" tone="text-primary bg-primary/10" dot={false}>
                        +{hiddenCount} more
                      </TableBadge>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Add role' : 'Edit role'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-5 pt-1">
          <div>
            <label className="text-md font-semibold text-slate-600 mb-2 block">Role name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="admin-form-input w-full"
              placeholder="e.g. Moderator"
            />
          </div>

          <div>
            <label className="text-md font-semibold text-slate-600 mb-2 block">Module access</label>
            <p className="text-sm text-slate-500 font-medium mb-2">
              Restrict this role to Properties, Banners, and Support Tickets only.
            </p>
            <div className="grid grid-cols-1 gap-2 p-3 bg-slate-50/80 rounded-lg border border-slate-100">
              {AVAILABLE_PERMISSIONS.map(perm => {
                const isSelected = formData.permissions.includes(perm);
                return (
                  <label
                    key={perm}
                    className={`flex items-center gap-2.5 p-2.5 rounded-md border transition-all cursor-pointer ${
                      isSelected ? 'bg-white border-primary/30' : 'border-transparent hover:bg-white/80'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={isSelected}
                      onChange={() => handleTogglePermission(perm)}
                    />
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all ${
                        isSelected ? 'bg-primary text-white' : 'bg-white border border-slate-200'
                      }`}
                    >
                      {isSelected && <CheckSquare size={12} />}
                    </div>
                    <span className={`text-md font-medium leading-snug ${isSelected ? 'text-slate-800' : 'text-slate-500'}`}>
                      {perm}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 bg-white rounded-md text-md font-medium text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-page-action font-semibold active:scale-95"
            >
              {modalMode === 'add' ? 'Save role' : 'Update role'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteRole}
        itemType="role"
        itemName={roleToDelete?.name}
      />
    </div>
  );
}
