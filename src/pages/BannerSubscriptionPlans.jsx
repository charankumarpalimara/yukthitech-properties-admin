import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Check, Star, TrendingUp, Users, Eye, Clock, Plus, X, DollarSign, User, Layout, Monitor, Smartphone, Globe, Loader2, Pencil } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import {
  fetchBannerSubscriptionPlans,
  createBannerSubscriptionPlan,
  updateBannerSubscriptionPlan,
  clearError,
  clearSuccessMessage
} from '../redux/slices/bannerSubscriptionSlice';

export default function BannerSubscriptionPlans() {
  const dispatch = useDispatch();
  const { plans, isLoading, error, successMessage, pagination } = useSelector((state) => state.bannerSubscription);
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.type === 'admin' || user?.role === 'admin';

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    userLimit: '',
    pricePerWeek: '',
    pageType: 'home',
    position: 'homepage_bottom',
    priority: 'Medium',
    maxImpressions: '',
    duration: '7',
    description: '',
    features: [''],
    platforms: ['both'],
    bannerSize: '1200x400',
    isActive: true
  });

  const positionOptions = {
    home: [
      // { value: 'homepage_top', label: 'Homepage Top (Hero)' },
      // { value: 'homepage_middle', label: 'Homepage Middle' },
      { value: 'homepage_bottom', label: 'Homepage Bottom' },
      // { value: 'homepage_sidebar', label: 'Homepage Sidebar' }
    ],
    properties: [
      { value: 'property_listings_top', label: 'Listings Page Top' },
      { value: 'property_listings_sidebar', label: 'Listings Sidebar' },
      { value: 'property_detail_top', label: 'Property Detail Top' },
      { value: 'search_results', label: 'Search Results Page' }
    ]
  };

  // Fetch plans on mount
  useEffect(() => {
    dispatch(fetchBannerSubscriptionPlans({ page: pagination.page, limit: pagination.limit }));
  }, [dispatch, pagination.page, pagination.limit]);

  // Handle success/error messages
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch(clearSuccessMessage());
      setIsModalOpen(false);
      resetForm();
    }
  }, [error, successMessage, dispatch]);

  const handleAddFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ''] });
  };

  const handleRemoveFeature = (index) => {
    const newFeatures = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: newFeatures });
  };

  const handleFeatureChange = (index, value) => {
    const newFeatures = formData.features.map((f, i) => i === index ? value : f);
    setFormData({ ...formData, features: newFeatures });
  };

  const handlePlatformSelect = (platform) => {
    setFormData({ ...formData, platforms: [platform] });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      userLimit: '',
      pricePerWeek: '',
      pageType: 'home',
      position: 'homepage_top',
      priority: 'Medium',
      maxImpressions: '',
      duration: '7',
      description: '',
      features: [''],
      platforms: ['both'],
      bannerSize: '1200x400',
      isActive: true
    });
    setIsEditMode(false);
    setEditingPlanId(null);
  };

  const handleEdit = (plan) => {
    setIsEditMode(true);
    setEditingPlanId(plan._id || plan.id);
    setFormData({
      name: plan.name || '',
      userLimit: plan.userLimit?.toString() || '',
      pricePerWeek: plan.pricePerWeek?.toString() || (plan.price ? (plan.price / (plan.duration?.includes('7') ? 1 : plan.duration?.includes('15') ? 2 : plan.duration?.includes('30') ? 4 : 8)).toString() : ''),
      pageType: plan.pageType || 'home',
      position: plan.position || 'homepage_top',
      priority: plan.priority || 'Medium',
      maxImpressions: plan.maxImpressions?.toString() || '',
      duration: plan.duration || '7',
      description: plan.description || '',
      features: plan.features?.length ? plan.features : [''],
      platforms: plan.platforms || ['both'],
      bannerSize: plan.bannerSize || '1200x400',
      isActive: plan.isActive !== undefined ? plan.isActive : true
    });
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const planData = {
      name: formData.name,
      userLimit: parseInt(formData.userLimit),
      pricePerWeek: parseInt(formData.pricePerWeek),
      duration: formData.duration,
      pageType: formData.pageType,
      position: formData.position,
      bannerSize: formData.bannerSize,
      platforms: formData.platforms,
      maxImpressions: parseInt(formData.maxImpressions) || 10000,
      priority: formData.priority,
      features: formData.features.filter(f => f.trim()),
      description: formData.description,
      isActive: formData.isActive
    };

    try {
      if (isEditMode && editingPlanId) {
        await dispatch(updateBannerSubscriptionPlan({ id: editingPlanId, updates: planData })).unwrap();
      } else {
        await dispatch(createBannerSubscriptionPlan(planData)).unwrap();
      }
      setIsSubmitting(false);
    } catch (err) {
      setIsSubmitting(false);
      toast.error(err.message || `Failed to ${isEditMode ? 'update' : 'create'} plan`);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Banner Subscription Plans</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Pricing tiers for banner advertising placements</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="blue" className="px-3 py-1">
            {isLoading ? '...' : pagination.total || plans.length} Active Plans
          </Badge>
          {(plans.length === 0) && (
            <button
              onClick={handleOpenCreate}
              disabled={isLoading}
              className="btn-page-action font-bold uppercase tracking-wider disabled:opacity-50"
            >
              <Plus size={16} /> Add Plan
            </button>
          )}

        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <div
            key={plan._id || plan.id}
            className={`bg-white rounded-lg border shadow-sm overflow-hidden transition-all hover:shadow-md ${selectedPlan === (plan._id || plan.id) ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200'
              }`}
            onClick={() => setSelectedPlan(plan._id || plan.id)}
          >
            {/* Plan Header */}
            <div className={`px-6 py-4 border-b ${plan.priority === 'Highest' ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-100' :
                plan.priority === 'High' ? 'bg-gradient-to-r from-violet-50 to-purple-50 border-violet-100' :
                  plan.priority === 'Medium' ? 'bg-gradient-to-r from-blue-50 to-sky-50 border-blue-100' :
                    'bg-slate-50 border-slate-100'
              }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-md font-bold uppercase tracking-wider px-2 py-0.5 rounded ${plan.priority === 'Highest' ? 'bg-amber-100 text-amber-700' :
                    plan.priority === 'High' ? 'bg-violet-100 text-violet-700' :
                      plan.priority === 'Medium' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-200 text-slate-600'
                  }`}>
                  {plan.priority} Priority
                </span>
                <div className="flex items-center gap-2">
                  {plan.isActive && <Badge variant="green">Active</Badge>}

                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
              <p className="text-md text-slate-500 mt-1">{plan.description}</p>
            </div>

            {/* Pricing */}
            <div className="px-6 py-4 border-b border-slate-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">₹{plan.price?.toLocaleString()}</span>
                <span className="text-md text-slate-400">/ {plan.duration}</span>
              </div>
              {/* <div className="flex items-center gap-4 mt-3 text-md text-slate-500">
                <span className="flex items-center gap-1">
                  <Eye size={12} /> {plan.maxImpressions?.toLocaleString()} impressions
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {plan.duration}
                </span>
              </div> */}
            </div>

            {/* Features */}
            <div className="px-6 py-4">
              <p className="text-md font-semibold text-slate-500 mb-3">Features Included</p>
              <ul className="space-y-2">
                {plan.features?.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-md text-slate-600">
                    <Check size={14} className="text-primary flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Footer */}
            <div className="px-6 pb-6 pt-2 border-t border-slate-100">
              {isAdmin ? (
                <div className="flex items-center justify-between">
                  <span className="text-md text-slate-400 font-medium">Admin View Only</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(plan);
                    }}
                    className="btn-page-action font-bold uppercase tracking-wider"
                    title="Edit Plan"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                </div>
              ) : (
                <button className="btn-page-action w-full font-bold uppercase tracking-wider">
                  Select Plan
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Stats Summary */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Star size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-md text-slate-500">Premium Plans</p>
              <p className="text-lg font-bold text-slate-900">2</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp size={16} className="text-blue-600" />
            </div>
            <div>
              <p className="text-md text-slate-500">Avg. CTR</p>
              <p className="text-lg font-bold text-slate-900">3.8%</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-50 rounded-lg">
              <Users size={16} className="text-violet-600" />
            </div>
            <div>
              <p className="text-md text-slate-500">Active Advertisers</p>
              <p className="text-lg font-bold text-slate-900">24</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <CreditCard size={16} className="text-amber-600" />
            </div>
            <div>
              <p className="text-md text-slate-500">Monthly Revenue</p>
              <p className="text-lg font-bold text-slate-900">₹1.2L</p>
            </div>
          </div>
        </div>
      </div> */}

      {/* Add Plan Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Edit Banner Subscription Plan' : 'Create Banner Subscription Plan'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Plan Name & User Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Plan Name *</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Gold Banner Plan"
              />
            </div>
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">User Limit *</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full pl-10 pr-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
                  value={formData.userLimit}
                  onChange={(e) => setFormData({ ...formData, userLimit: e.target.value })}
                  placeholder="Max advertisers"
                />
              </div>
            </div>
          </div>

          {/* Price/Week & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Price per Week (₹) *</label>
              <div className="relative">
                <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full pl-10 pr-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
                  value={formData.pricePerWeek}
                  onChange={(e) => setFormData({ ...formData, pricePerWeek: e.target.value })}
                  placeholder="e.g., 5000"
                />
              </div>
            </div>
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Duration</label>
              <select
                className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all bg-white"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              >
                <option value="7">7 Days (1 Week)</option>
                {/* <option value="15 days">15 Days (2 Weeks)</option>
                <option value="30 days">30 Days (1 Month)</option>
                <option value="60 days">60 Days (2 Months)</option> */}
              </select>
            </div>
          </div>

          {/* Page Type & Position */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Page Type *</label>
              <select
                required
                className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all bg-white"
                value={formData.pageType}
                onChange={(e) => {
                  const newPageType = e.target.value;
                  const defaultPosition = positionOptions[newPageType][0].value;
                  setFormData({ ...formData, pageType: newPageType, position: defaultPosition });
                }}
              >
                <option value="home">Home Page</option>
                {/* <option value="properties">Properties Page</option> */}
              </select>
            </div>
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Banner Position *</label>
              <div className="relative">
                <Layout size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all bg-white"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                >
                  {positionOptions[formData.pageType].map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Banner Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Banner Size</label>
              <select
                className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all bg-white"
                value={formData.bannerSize}
                onChange={(e) => setFormData({ ...formData, bannerSize: e.target.value })}
              >
                <option value="728x90">728x90 (Standard Banner)</option>
                <option value="1200x400">1200x400 (Hero Banner)</option>
                <option value="300x250">300x250 (Medium Rectangle)</option>
                <option value="160x600">160x600 (Wide Skyscraper)</option>
                <option value="320x50">320x50 (Mobile Banner)</option>
                <option value="responsive">Responsive (Auto-fit)</option>
              </select>
            </div>

            {/* Max Impressions */}
            {/* <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Max Impressions</label>
              <div className="relative">
                <Eye size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  min="1000"
                  className="w-full pl-10 pr-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
                  value={formData.maxImpressions}
                  onChange={(e) => setFormData({ ...formData, maxImpressions: e.target.value })}
                  placeholder="e.g., 50000"
                />
              </div>
            </div> */}
          </div>

          {/* Platforms */}
          {/* <div>
            <label className="text-md font-semibold text-slate-500 mb-2 block">Platforms</label>
            <div className="flex gap-3">
              {[
                { id: 'website', label: 'Website', icon: Monitor },
                { id: 'mobile', label: 'Mobile App', icon: Smartphone },
                { id: 'both', label: 'Both', icon: Globe }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePlatformSelect(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-md font-medium transition-all ${formData.platforms.includes(id)
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          </div> */}

          {/* Description */}
          <div>
            <label className="text-md font-semibold text-slate-500 mb-2 block">Description</label>
            <textarea
              rows="2"
              className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the plan..."
            />
          </div>

          {/* Features */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-md font-semibold text-slate-500">Plan Features</label>
              <button
                type="button"
                onClick={handleAddFeature}
                className="text-md text-primary hover:underline font-medium"
              >
                + Add Feature
              </button>
            </div>
            <div className="space-y-2">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    placeholder={`Feature ${index + 1}`}
                  />
                  {formData.features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(index)}
                      className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            />
            <label htmlFor="isActive" className="text-md font-medium text-slate-700">
              Activate plan immediately
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 bg-white rounded-md text-md font-bold text-slate-500 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-page-action font-bold uppercase tracking-wider disabled:opacity-50 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  {isEditMode ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                isEditMode ? 'Update Plan' : 'Create Plan'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
