import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setBillingCycle, setEditingPlan, updatePlanStatus, fetchPlans, fetchFeatures, addFeature, deleteFeature, addPlan, updatePlan } from '../redux/slices/subscriptionsSlice';
import { Check, X, Plus, Edit2, Star, ChevronDown, Activity, CreditCard, Sparkles, Zap, TrendingUp, Layers, Package, Search, Trash2, ListChecks } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import { TABLE_PRICE_EMPHASIS } from '../components/ui/tableBadges';
import Switch from '../components/ui/Switch';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const TIER_STYLES = {
  premium: {
    accent: 'from-[#C5A880] to-[#9C7F56]',
    chip: 'bg-[#F3EDE2] text-[#604B30] border-[#E7DBC5]',
    ring: 'ring-[#C5A880]/40',
    glow: 'shadow-[0_20px_50px_-12px_rgba(197,168,128,0.35)]',
  },
  standard: {
    accent: 'from-[#034432] to-[#023526]',
    chip: 'bg-[#F0F7F4] text-[#023526] border-[#B8DDD0]',
    ring: 'ring-primary/30',
    glow: 'shadow-[0_20px_50px_-12px_rgba(2,53,38,0.25)]',
  },
  basic: {
    accent: 'from-slate-600 to-slate-800',
    chip: 'bg-slate-100 text-slate-700 border-slate-200',
    ring: 'ring-slate-200',
    glow: 'shadow-lg',
  },
};

const getTierStyle = (plan) => {
  if (plan.name?.includes('Premium') || plan.popular || plan.highlightTag) return TIER_STYLES.premium;
  if (plan.name?.includes('Standard')) return TIER_STYLES.standard;
  return TIER_STYLES.basic;
};

const PLAN_LABEL = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400';
const PLAN_INPUT =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-sans text-md font-medium text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/20';

function PlanModalSection({ eyebrow, title, icon: Icon, children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
        {Icon && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
            <Icon size={15} strokeWidth={1.75} />
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>}
          <p className="text-md font-bold text-slate-900">{title}</p>
        </div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

const PlanCard = ({ plan, billingCycle, dispatch, openEdit, isTopUp }) => {
  const tier = getTierStyle(plan);
  const price = (isTopUp || billingCycle === 'monthly') ? plan.monthlyPrice : plan.annualPrice;
  const isPopular = plan.popular || plan.highlightTag;
  const listingTypeLabel = plan.listingPlacement === 'featured_listing' ? 'Featured' : 'Premium';
  const includedFeatures = (plan.features || []).filter(f => f.isIncluded !== false);
  const excludedFeatures = (plan.features || []).filter(f => f.isIncluded === false);

  const postingLabel = isTopUp
    ? `${plan.propertyLimit} boost postings`
    : billingCycle === 'annual'
      ? (plan.annualPropertyLimit > 0 || plan.propertyLimit > 0
        ? `${plan.annualPropertyLimit || plan.propertyLimit} annual postings`
        : 'Annual unavailable')
      : (plan.monthlyPropertyLimit > 0 || plan.propertyLimit > 0
        ? `${plan.monthlyPropertyLimit || plan.propertyLimit} monthly postings`
        : 'Monthly unavailable');

  const savings = !isTopUp && billingCycle === 'annual'
    ? plan.monthlyPrice * 12 - plan.annualPrice
    : 0;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
        isPopular ? `border-[#C5A880]/50 ${tier.glow} scale-[1.02] z-10` : 'border-slate-200/80 hover:border-primary/25 hover:shadow-xl'
      } ${plan.status === 'inactive' ? 'opacity-55 saturate-50' : ''}`}
    >
      <div className={`h-1.5 w-full bg-gradient-to-r ${tier.accent}`} />

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {isPopular && (
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#F3EDE2] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#604B30]">
                <Sparkles size={11} />
                {plan.highlightTag || 'Most popular'}
              </span>
            )}
            <h3 className="truncate text-lg font-bold tracking-tight text-slate-900">{plan.name}</h3>
            <p className="mt-0.5 text-md font-medium text-slate-500">
              {isTopUp ? 'One-time boost pack' : 'Membership tier'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/80 px-2 py-1">
              <Switch
                checked={plan.status === 'active'}
                onChange={() => {
                  const newStatus = plan.status === 'active' ? 'inactive' : 'active';
                  toast.promise(
                    dispatch(updatePlanStatus({ id: plan.id || plan._id, status: newStatus })).unwrap(),
                    {
                      loading: 'Updating status...',
                      success: `Plan status changed to ${newStatus}`,
                      error: 'Failed to update plan status',
                    }
                  );
                }}
              />
              <span className={`text-xs font-bold ${plan.status === 'active' ? 'text-primary' : 'text-slate-400'}`}>
                {plan.status === 'active' ? 'Live' : 'Paused'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openEdit(plan)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
              aria-label={`Edit ${plan.name}`}
            >
              <Edit2 size={13} />
            </button>
          </div>
        </div>

        <div className={`mb-5 rounded-xl border p-4 ${tier.chip}`}>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-70">Price</p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-md font-bold opacity-60">₹</span>
                <span className="text-3xl font-bold tabular-nums leading-none">{price.toLocaleString()}</span>
                <span className="text-md font-semibold opacity-70">
                  / {isTopUp ? 'once' : billingCycle}
                </span>
              </div>
            </div>
            {!isTopUp && (
              <span className={`rounded-lg border px-2 py-1 text-xs font-bold ${tier.chip}`}>
                {listingTypeLabel}
              </span>
            )}
          </div>
          {savings > 0 && (
            <p className="mt-2 flex items-center gap-1 text-xs font-bold text-emerald-700">
              <TrendingUp size={12} />
              Save ₹{savings.toLocaleString()} vs monthly
            </p>
          )}
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
          <Zap size={14} className="shrink-0 text-primary" />
          <span className={`text-md font-semibold leading-snug ${postingLabel.includes('unavailable') ? 'text-rose-500' : 'text-slate-700'}`}>
            {postingLabel}
          </span>
        </div>

        <div className="flex-1 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Included</p>
          <div className="flex flex-wrap gap-1.5">
            {includedFeatures.length === 0 ? (
              <span className="text-md text-slate-400">No extra features</span>
            ) : (
              includedFeatures.map((f, i) => (
                <span
                  key={`inc-${i}`}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800"
                >
                  <Check size={10} strokeWidth={3} />
                  {f.name}
                </span>
              ))
            )}
          </div>
          {excludedFeatures.length > 0 && !isTopUp && (
            <>
              <p className="pt-2 text-xs font-bold uppercase tracking-widest text-slate-400">Not included</p>
              <div className="flex flex-wrap gap-1.5">
                {excludedFeatures.map((f, i) => (
                  <span
                    key={`exc-${i}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-400 decoration-slate-300"
                  >
                    <X size={10} />
                    {f.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default function SubscriptionPlans() {
  const dispatch = useDispatch();
  const { plans: allPlans = [], features = [], billingCycle } = useSelector(s => s.subscriptions);

  useEffect(() => {
    dispatch(fetchPlans());
    dispatch(fetchFeatures());
  }, [dispatch]);

  const safePlans = Array.isArray(allPlans) ? allPlans : [];

  const [activeTab] = useState('agent');
  const [planSection, setPlanSection] = useState('tiers');
  const [planModal, setPlanModal] = useState(false);
  const [featureModal, setFeatureModal] = useState(false);
  const [newFeatureName, setNewFeatureName] = useState('');
  const [featureSearch, setFeatureSearch] = useState('');
  const [editPlan, setEditPlan] = useState(null);
  const [planType, setPlanType] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    listingPlacement: 'premium_listing',
    monthlyPrice: 0,
    annualPrice: 0,
    monthlyPropertyLimit: 0,
    annualPropertyLimit: 0,
    propertyLimit: 0,
    highlightTag: '',
  });
  const [featureDropdownOpen, setFeatureDropdownOpen] = useState(false);
  const featureDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (featureDropdownRef.current && !featureDropdownRef.current.contains(event.target)) {
        setFeatureDropdownOpen(false);
      }
    };
    if (featureDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [featureDropdownOpen]);

  const handleFeatureState = (feature, type) => {
    setSelectedFeatures(prev => {
      const fId = feature._id?.toString();
      const existingIndex = prev.findIndex(item => {
        const itemId = (item.featureId?._id || item.featureId || item._id || item).toString();
        return itemId === fId;
      });

      const targetIsIncluded = type === 'included';

      if (existingIndex === -1) {
        return [...prev, { featureId: fId, name: feature.name, isIncluded: targetIsIncluded }];
      }
      const existing = prev[existingIndex];
      if (existing.isIncluded === targetIsIncluded) {
        return prev.filter((_, i) => i !== existingIndex);
      }
      const updated = [...prev];
      updated[existingIndex] = { ...existing, isIncluded: targetIsIncluded };
      return updated;
    });
  };

  const plans = safePlans;
  const regularPlans = plans.filter(p => p.planType === 'regular' || p.type === 'regular' || (!p.planType && p.type !== 'topup'));
  const topUpPlans = plans.filter(p => p.planType === 'topup' || p.type === 'topup');

  const monthlyYield = safePlans.reduce((a, p) => a + (p.monthlyRevenue || 0), 0);
  const annualYield = safePlans.reduce((a, p) => a + (p.annualRevenue || 0), 0);
  const totalPortfolio = safePlans.reduce((a, p) => a + (p.totalRevenue || 0), 0);
  const activePlans = safePlans.filter(p => p.status === 'active').length;

  const openEdit = (plan) => {
    setEditPlan(plan);
    setPlanType(plan.planType || plan.type || 'regular');
    setSelectedFeatures(plan.features?.map(f => ({
      featureId: f.featureId?._id || f.featureId || f._id || f,
      name: f.name,
      isIncluded: f.isIncluded !== false,
    })) || []);
    setFormData({
      name: plan.name || '',
      role: plan.role || activeTab,
      listingPlacement: plan.listingPlacement || 'premium_listing',
      monthlyPrice: plan.monthlyPrice || 0,
      annualPrice: plan.annualPrice || 0,
      monthlyPropertyLimit: plan.monthlyPropertyLimit || 0,
      annualPropertyLimit: plan.annualPropertyLimit || 0,
      propertyLimit: plan.propertyLimit || 0,
      highlightTag: plan.highlightTag || '',
    });
    setFeatureDropdownOpen(false);
    setPlanModal(true);
  };

  const openAdd = () => {
    setEditPlan(null);
    setPlanType('');
    setSelectedFeatures([]);
    setFormData({
      name: '',
      role: activeTab,
      listingPlacement: 'premium_listing',
      monthlyPrice: 0,
      annualPrice: 0,
      monthlyPropertyLimit: 0,
      annualPropertyLimit: 0,
      propertyLimit: 0,
      highlightTag: '',
    });
    setFeatureDropdownOpen(false);
    setPlanModal(true);
  };

  const handleSave = () => {
    const data = {
      ...formData,
      propertyLimit: planType === 'topup' ? formData.propertyLimit : formData.monthlyPropertyLimit,
      monthlyPropertyLimit: planType === 'topup' ? 0 : formData.monthlyPropertyLimit,
      annualPropertyLimit: planType === 'topup' ? 0 : formData.annualPropertyLimit,
      planType,
      features: selectedFeatures,
      status: editPlan?.status || 'active',
    };

    if (editPlan) {
      toast.promise(
        dispatch(updatePlan({ id: editPlan._id, planData: data })).unwrap(),
        {
          loading: 'Updating plan...',
          success: 'Plan updated successfully!',
          error: (err) => err || 'Failed to update plan',
        }
      ).then(() => setPlanModal(false));
    } else {
      toast.promise(
        dispatch(addPlan(data)).unwrap(),
        {
          loading: 'Adding plan...',
          success: 'Plan added successfully!',
          error: (err) => err || 'Failed to add plan',
        }
      ).then(() => setPlanModal(false));
    }
  };

  const filteredFeatures = features.filter((f) =>
    f.name.toLowerCase().includes(featureSearch.toLowerCase())
  );

  const handleAddFeature = () => {
    const name = newFeatureName.trim();
    if (!name) return;
    toast.promise(dispatch(addFeature(name)).unwrap(), {
      loading: 'Adding feature…',
      success: 'Feature added',
      error: (err) => err || 'Failed to add feature',
    });
    setNewFeatureName('');
  };

  const handleDeleteFeature = (id) => {
    toast.promise(dispatch(deleteFeature(id)).unwrap(), {
      loading: 'Removing feature…',
      success: 'Feature removed',
      error: (err) => err || 'Failed to delete feature',
    });
  };

  const closeFeatureModal = () => {
    setFeatureModal(false);
    setNewFeatureName('');
    setFeatureSearch('');
  };

  const closePlanModal = () => {
    setPlanModal(false);
    setFeatureDropdownOpen(false);
  };

  const displayedPlans = planSection === 'tiers' ? regularPlans : topUpPlans;
  const maxRevenue = Math.max(...plans.map(p => p.totalRevenue || 0), 1);

  return (
    <div className="space-y-8 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#034432]/30 bg-gradient-to-br from-[#012319] via-[#023526] to-[#034432] text-white">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C5A880]/10 blur-3xl" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-white/5 blur-2xl" />

        <div className="relative px-6 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C5A880]/30 bg-[#C5A880]/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#F3EDE2]">
                <Layers size={12} className="text-[#C5A880]" />
                Pricing studio
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Subscription Plans</h1>
              <p className="mt-2 text-md font-medium text-white/70">
                Shape membership tiers, boost packs, and revenue — all in one place.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-sm">
                  {['monthly', 'annual'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => dispatch(setBillingCycle(c))}
                      className={`rounded-lg px-4 py-2 text-md font-bold capitalize transition-all ${
                        billingCycle === c
                          ? 'bg-[#C5A880] text-[#012319]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <span className="text-md font-medium text-white/50">
                  {regularPlans.length} tiers · {topUpPlans.length} add-ons · {activePlans} live
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => setFeatureModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C5A880]/40 bg-[#C5A880]/15 px-4 py-2.5 text-md font-bold text-[#F3EDE2] transition-all hover:bg-[#C5A880]/25 active:scale-[0.98]"
              >
                <Star size={16} className="text-[#C5A880]" />
                Features
              </button>
              <button type="button" onClick={openAdd} className={`${apBtnAction} rounded-xl !bg-[#C5A880] !text-[#012319] hover:!bg-[#DBC9A7]`}>
                <Plus size={16} />
                New plan
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: 'Monthly yield', value: `₹${monthlyYield.toLocaleString()}`, icon: Activity },
              { label: 'Annual yield', value: `₹${annualYield.toLocaleString()}`, icon: TrendingUp },
              { label: 'Total portfolio', value: `₹${totalPortfolio.toLocaleString()}`, icon: CreditCard },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C5A880]/20 text-[#C5A880]">
                  <stat.icon size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/50">{stat.label}</p>
                  <p className="text-xl font-bold tabular-nums">{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section switcher + plans */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-fit rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5 shadow-inner">
            <button
              type="button"
              onClick={() => setPlanSection('tiers')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-md font-bold transition-all ${
                planSection === 'tiers'
                  ? 'bg-white text-primary shadow-md'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Layers size={16} />
              Membership tiers
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums">{regularPlans.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setPlanSection('addons')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-md font-bold transition-all ${
                planSection === 'addons'
                  ? 'bg-white text-primary shadow-md'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Package size={16} />
              Boost add-ons
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums">{topUpPlans.length}</span>
            </button>
          </div>

          <p className="text-md font-medium text-slate-500">
            Viewing <span className="font-bold text-slate-800">{billingCycle}</span> pricing
            {planSection === 'tiers' ? ' for membership tiers' : ' for one-time boost packs'}
          </p>
        </div>

        {displayedPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {planSection === 'tiers' ? <Layers size={24} /> : <Package size={24} />}
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              No {planSection === 'tiers' ? 'membership tiers' : 'add-on packs'} yet
            </h3>
            <p className="mt-1 max-w-sm text-md text-slate-500">
              Create your first plan to start offering subscriptions on the platform.
            </p>
            <button type="button" onClick={openAdd} className={`${apBtnAction} mt-6`}>
              <Plus size={16} />
              Create plan
            </button>
          </div>
        ) : (
          <div className={`grid gap-5 ${
            planSection === 'tiers'
              ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}>
            {displayedPlans.map(plan => (
              <PlanCard
                key={plan._id || plan.id}
                plan={plan}
                billingCycle={billingCycle}
                dispatch={dispatch}
                openEdit={openEdit}
                isTopUp={planSection === 'addons'}
              />
            ))}
          </div>
        )}
      </section>

      {/* Revenue insights */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Revenue insights</h2>
              <p className="text-md font-medium text-slate-500">Performance snapshot across all plans</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {plans.map(plan => {
            const isTopUp = plan.planType === 'topup' || plan.type === 'topup';
            const hasMonthly = plan.monthlyPropertyLimit > 0 || plan.propertyLimit > 0;
            const hasAnnual = plan.annualPropertyLimit > 0 || plan.propertyLimit > 0;
            const revenue = plan.totalRevenue || 0;
            const pct = Math.round((revenue / maxRevenue) * 100);
            const displayPrice = isTopUp
              ? plan.monthlyPrice
              : billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;

            return (
              <div
                key={plan._id || plan.id}
                className="group flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-slate-50/60 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1 lg:w-[28%]">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-bold text-slate-900">{plan.name}</h3>
                    {(plan.highlightTag || plan.popular) && (
                      <span className="shrink-0 rounded-md bg-[#F3EDE2] px-1.5 py-0.5 text-xs font-bold text-[#604B30]">
                        {plan.highlightTag || 'Popular'}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-md text-slate-500">
                    {isTopUp ? 'Add-on' : 'Tier'} · {(plan.subscribers || 0).toLocaleString()} subscribers
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 text-md lg:w-[22%]">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Price</p>
                    <TablePrice>₹{displayPrice?.toLocaleString()}</TablePrice>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Billing</p>
                    <div className="flex flex-col gap-0.5 font-semibold">
                      <span className={hasMonthly ? 'text-slate-700' : 'text-slate-300'}>Monthly</span>
                      {!isTopUp && (
                        <span className={hasAnnual ? 'text-slate-700' : 'text-slate-300'}>Annual</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 lg:min-w-[200px]">
                  <div className="mb-1.5 flex items-center justify-between text-md">
                    <span className="font-semibold text-slate-600">Revenue share</span>
                    <span className={TABLE_PRICE_EMPHASIS}>₹{revenue.toLocaleString()}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-[#C5A880] transition-all duration-700 group-hover:opacity-90"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {(plan.monthlyRevenue > 0 || plan.annualRevenue > 0) && (
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      {plan.monthlyRevenue > 0 && `M ₹${plan.monthlyRevenue.toLocaleString()}`}
                      {plan.monthlyRevenue > 0 && plan.annualRevenue > 0 && ' · '}
                      {plan.annualRevenue > 0 && `A ₹${plan.annualRevenue.toLocaleString()}`}
                    </p>
                  )}
                </div>

                <div className="shrink-0 lg:w-[100px] lg:text-right">
                  <TableBadge variant="status">{plan.status || 'active'}</TableBadge>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit/Add Plan Modal */}
      <Modal
        isOpen={planModal}
        onClose={closePlanModal}
        title={editPlan ? 'Edit plan' : 'New plan'}
        size="lg"
      >
        <div className="space-y-5 font-sans">
          {/* Hero */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
            <div className="flex flex-col gap-4 bg-gradient-to-br from-primary via-[#034432] to-[#012319] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#F3EDE2]">
                  <Package size={20} strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Pricing studio</p>
                  <h3 className="text-md font-bold text-white">
                    {editPlan ? `Editing ${editPlan.name || 'plan'}` : 'Create subscription plan'}
                  </h3>
                  <p className="mt-1 max-w-md text-md font-medium text-white/70">
                    {planType === 'topup'
                      ? 'One-time boost pack for extra property postings.'
                      : planType === 'regular'
                        ? 'Recurring membership tier with monthly and annual billing.'
                        : 'Choose a plan type to configure pricing and benefits.'}
                  </p>
                </div>
              </div>
              {planType && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#F3EDE2]">
                  {planType === 'topup' ? <Zap size={12} /> : <Layers size={12} />}
                  {planType === 'topup' ? 'Top-up pack' : 'Membership tier'}
                </span>
              )}
            </div>
          </div>

          {/* Plan type */}
          <PlanModalSection eyebrow="Step 1" title="Plan type" icon={Layers}>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'regular', label: 'Regular tier', desc: 'Monthly & annual', icon: CreditCard },
                { value: 'topup', label: 'Top-up pack', desc: 'One-time boost', icon: Zap },
              ].map((type) => {
                const active = planType === type.value;
                const TypeIcon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setPlanType(type.value)}
                    className={`flex min-w-[140px] flex-1 flex-col items-start rounded-xl border px-4 py-3 text-left transition-all sm:max-w-[220px] ${
                      active
                        ? 'border-primary/30 bg-[#F0F7F4] shadow-sm ring-1 ring-primary/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${active ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <TypeIcon size={15} />
                    </span>
                    <span className={`text-md font-bold ${active ? 'text-primary' : 'text-slate-800'}`}>{type.label}</span>
                    <span className="mt-0.5 text-md font-medium text-slate-500">{type.desc}</span>
                  </button>
                );
              })}
            </div>
          </PlanModalSection>

          {planType && (
            <>
              <PlanModalSection eyebrow="Step 2" title="Plan details" icon={Sparkles}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={PLAN_LABEL} htmlFor="plan-name">Plan name</label>
                    <input
                      id="plan-name"
                      className={PLAN_INPUT}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Pro Business"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={PLAN_LABEL} htmlFor="plan-property-highlight">Highlight tag</label>
                    <input
                      id="plan-property-highlight"
                      className={PLAN_INPUT}
                      type="text"
                      value={formData.highlightTag}
                      onChange={(e) => setFormData({ ...formData, highlightTag: e.target.value })}
                      placeholder="e.g. Best value · Most popular"
                    />
                  </div>
                </div>
              </PlanModalSection>

              <PlanModalSection eyebrow="Step 3" title="Pricing" icon={CreditCard}>
                {planType === 'topup' ? (
                  <div className="max-w-xs">
                    <label className={PLAN_LABEL} htmlFor="plan-monthly-price">Price (₹)</label>
                    <input
                      id="plan-monthly-price"
                      className={PLAN_INPUT}
                      type="number"
                      value={formData.monthlyPrice}
                      onChange={(e) => setFormData({ ...formData, monthlyPrice: Number(e.target.value) })}
                      placeholder="2499"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={PLAN_LABEL} htmlFor="plan-monthly-price-reg">Monthly price (₹)</label>
                      <input
                        id="plan-monthly-price-reg"
                        className={PLAN_INPUT}
                        type="number"
                        value={formData.monthlyPrice}
                        onChange={(e) => setFormData({ ...formData, monthlyPrice: Number(e.target.value) })}
                        placeholder="2499"
                      />
                    </div>
                    <div>
                      <label className={PLAN_LABEL} htmlFor="plan-annual-price">Annual price (₹)</label>
                      <input
                        id="plan-annual-price"
                        className={PLAN_INPUT}
                        type="number"
                        value={formData.annualPrice}
                        onChange={(e) => setFormData({ ...formData, annualPrice: Number(e.target.value) })}
                        placeholder="24999"
                      />
                    </div>
                  </div>
                )}
              </PlanModalSection>

              <PlanModalSection eyebrow="Step 4" title="Posting limits" icon={Activity}>
                {planType === 'topup' ? (
                  <div className="max-w-xs">
                    <label className={PLAN_LABEL} htmlFor="plan-topup-limit">Boost postings</label>
                    <input
                      id="plan-topup-limit"
                      className={PLAN_INPUT}
                      type="number"
                      value={formData.propertyLimit}
                      onChange={(e) => setFormData({ ...formData, propertyLimit: Number(e.target.value) })}
                      placeholder="e.g. 10"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={PLAN_LABEL} htmlFor="plan-monthly-limit">Monthly limit</label>
                      <input
                        id="plan-monthly-limit"
                        className={PLAN_INPUT}
                        type="number"
                        value={formData.monthlyPropertyLimit}
                        onChange={(e) => setFormData({ ...formData, monthlyPropertyLimit: Number(e.target.value) })}
                        placeholder="e.g. 10"
                      />
                    </div>
                    <div>
                      <label className={PLAN_LABEL} htmlFor="plan-annual-limit">Annual limit</label>
                      <input
                        id="plan-annual-limit"
                        className={PLAN_INPUT}
                        type="number"
                        value={formData.annualPropertyLimit}
                        onChange={(e) => setFormData({ ...formData, annualPropertyLimit: Number(e.target.value) })}
                        placeholder="e.g. 150"
                      />
                    </div>
                  </div>
                )}
              </PlanModalSection>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" ref={featureDropdownRef}>
                <button
                  type="button"
                  onClick={() => setFeatureDropdownOpen(!featureDropdownOpen)}
                  className="flex w-full items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
                      <ListChecks size={15} strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Step 5</p>
                      <p className="text-md font-bold text-slate-900">Plan features</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedFeatures.length > 0 && (
                      <span className="rounded-lg border border-primary/15 bg-[#F0F7F4] px-2.5 py-1 text-xs font-bold text-primary">
                        {selectedFeatures.length} selected
                      </span>
                    )}
                    <ChevronDown size={16} className={`text-slate-400 transition-transform ${featureDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {featureDropdownOpen && (
                  <div className="max-h-56 overflow-y-auto border-b border-slate-100 custom-scrollbar">
                    {features.length === 0 ? (
                      <div className="px-4 py-8 text-center">
                        <p className="text-md font-bold text-slate-700">No features in catalog</p>
                        <button
                          type="button"
                          onClick={() => { closePlanModal(); setFeatureModal(true); }}
                          className="mt-2 text-md font-bold text-primary hover:underline"
                        >
                          Open feature library
                        </button>
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {features.map((f) => {
                          const fId = f._id?.toString();
                          const sf = selectedFeatures.find((item) => {
                            const itemId = (item.featureId?._id || item.featureId || item._id || item).toString();
                            return itemId === fId;
                          });
                          const isIncluded = sf && sf.isIncluded !== false;
                          const isExcluded = sf && !isIncluded;

                          return (
                            <li key={f._id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50/80">
                              <span className={`min-w-0 flex-1 truncate text-sm font-bold ${sf ? 'text-slate-900' : 'text-slate-500'}`}>
                                {f.name}
                              </span>
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleFeatureState(f, 'included')}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all ${
                                    isIncluded
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border-slate-200 bg-white text-slate-400 hover:border-emerald-200 hover:text-emerald-600'
                                  }`}
                                >
                                  <Check size={12} strokeWidth={3} />
                                  Included
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFeatureState(f, 'excluded')}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all ${
                                    isExcluded
                                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                                      : 'border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:text-rose-600'
                                  }`}
                                >
                                  <X size={12} strokeWidth={3} />
                                  Excluded
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

                {selectedFeatures.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-4">
                    {selectedFeatures.map((sf) => {
                      const isIncluded = sf && sf.isIncluded !== false;
                      const featureId = sf.featureId?._id || sf.featureId || sf._id || sf;
                      const masterFeature = features.find((f) => f._id === featureId);
                      const displayName = masterFeature?.name || sf.name || 'Unknown feature';

                      return (
                        <span
                          key={featureId}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-md font-bold ${
                            isIncluded
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-rose-200 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {isIncluded ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
                          {displayName}
                          <button
                            type="button"
                            onClick={() => {
                              if (masterFeature) {
                                handleFeatureState(masterFeature, isIncluded ? 'included' : 'excluded');
                              } else {
                                setSelectedFeatures((prev) =>
                                  prev.filter((p) => (p.featureId?._id || p.featureId || p) !== featureId)
                                );
                              }
                            }}
                            className="rounded-full p-0.5 opacity-60 transition-opacity hover:opacity-100"
                          >
                            <X size={13} strokeWidth={3} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={closePlanModal} className={apBtnSecondary}>
                  Cancel
                </button>
                <button type="button" onClick={handleSave} className={`${apBtnAction} px-6`}>
                  {editPlan ? 'Update plan' : 'Create plan'}
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Manage Features Modal */}
      <Modal
        isOpen={featureModal}
        onClose={closeFeatureModal}
        title="Feature library"
        size="lg"
      >
        <div className="space-y-5 font-sans">
          {/* Hero */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
            <div className="flex flex-col gap-4 bg-gradient-to-br from-primary via-[#034432] to-[#012319] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#F3EDE2]">
                  <ListChecks size={20} strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Plan benefits</p>
                  <h3 className="text-md font-bold text-white">Global feature catalog</h3>
                  <p className="mt-1 max-w-md text-md font-medium text-white/70">
                    Reusable perks you can attach to any subscription tier as included or excluded.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:w-[220px]">
                <div className="rounded-xl border border-white/10 bg-white/10 px-3 py-2.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">Total</p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-white">{features.length}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 px-3 py-2.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">Showing</p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-white">{filteredFeatures.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Add feature */}
          <div className="rounded-xl border border-slate-200 bg-[#F0F7F4]/40 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">New feature</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Plus size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" />
                <input
                  type="text"
                  value={newFeatureName}
                  onChange={(e) => setNewFeatureName(e.target.value)}
                  placeholder="e.g. 24/7 priority support"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-md font-medium text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/20"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddFeature();
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleAddFeature}
                disabled={!newFeatureName.trim()}
                className={`${apBtnAction} shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <Plus size={15} />
                Add feature
              </button>
            </div>
          </div>

          {/* Search + list */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-md font-bold text-slate-900">Available features</p>
                <p className="text-md font-medium text-slate-500">Search or remove entries from the catalog</p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={featureSearch}
                  onChange={(e) => setFeatureSearch(e.target.value)}
                  placeholder="Search features…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-9 pr-4 text-md font-medium text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
              {features.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
                    <Star size={22} strokeWidth={1.75} />
                  </div>
                  <p className="text-md font-bold text-slate-800">No features yet</p>
                  <p className="mt-1 max-w-xs text-md font-medium text-slate-500">
                    Add your first benefit above — it will appear in plan editors instantly.
                  </p>
                </div>
              ) : filteredFeatures.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-md font-bold text-slate-700">No matches for &quot;{featureSearch}&quot;</p>
                  {newFeatureName.trim() && (
                    <p className="mt-2 text-md font-medium text-slate-500">
                      Use <span className="font-bold text-primary">Add feature</span> to create it.
                    </p>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {filteredFeatures.map((f, index) => (
                    <li
                      key={f._id}
                      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50/80"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F7F4] text-xs font-bold tabular-nums text-primary ring-1 ring-primary/10">
                        {index + 1}
                      </span>
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                        <Check size={14} strokeWidth={2.5} />
                      </div>
                      <p className="min-w-0 flex-1 truncate text-md font-bold text-slate-800">{f.name}</p>
                      <button
                        type="button"
                        onClick={() => handleDeleteFeature(f._id)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-slate-400 opacity-0 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        title="Remove feature"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={closeFeatureModal} className={apBtnSecondary}>
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
