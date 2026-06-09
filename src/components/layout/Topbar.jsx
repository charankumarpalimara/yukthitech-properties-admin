import { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell, Calendar, LogOut, ChevronDown, FileText, Check, Trash2, ExternalLink, Inbox,
  User, Shield, MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import Avatar from '../ui/Avatar';
import { logout } from '../../redux/slices/authSlice';
import { fetchProducts } from '../../redux/slices/productsSlice';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../../redux/slices/notificationSlice';
import { removeFcmToken } from '../../service/firebaseNotifications';

const routeLabels = {
  '/': 'Dashboard',
  '/subscriptions': 'Subscription Plans',
  '/subscribers': 'Subscribers',
  '/transactions': 'Transactions',
  '/categories': 'Categories',
  '/pages': 'Pages',
  '/blogs': 'Blogs',
  '/push-notifications': 'Push Notifications',
  '/properties': 'Properties',
  '/properties/list': 'Properties',
  '/properties/processing': 'Pending Properties',
  '/properties/verified': 'Verified Properties',
  '/properties/rejected': 'Rejected Properties',
  '/properties/draft': 'Draft Properties',
  '/cities': 'Cities',
  '/reports': 'Reports',
  '/profile': 'My Profile',
  '/sections': 'Sections',
  '/reviews': 'Testimonials',
  '/banners': 'Admin Banners',
  '/banners/admin': 'Admin Banners',
  '/banners/subscription-plan': 'Banner Plans',
  '/banners/order': 'Banner Orders',
  '/banners/approve': 'Banner Approvals',
  '/staff/roles': 'Staff Roles',
  '/staff/members': 'Staff Members',
  '/support/seller': 'Seller Support',
  '/support/buyer': 'Buyer Support',
};

const formatJoinedDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
};

const formatAccountType = (type) => {
  if (!type) return 'Admin';
  const label = String(type).replace(/_/g, ' ');
  return label.charAt(0).toUpperCase() + label.slice(1);
};

function resolvePageTitle(pathname) {
  if (routeLabels[pathname]) return routeLabels[pathname];
  if (pathname.startsWith('/customers/details')) return 'Customer Details';
  if (pathname.startsWith('/customers/')) return 'Customers';
  if (pathname.startsWith('/subscribers/')) return 'Subscriber Details';
  if (pathname.startsWith('/properties/details')) return 'Property Details';
  if (pathname.startsWith('/properties/')) return 'Properties';
  if (pathname.startsWith('/support/details')) return 'Ticket Details';
  if (pathname.startsWith('/support/')) return 'Support';
  return 'Admin Panel';
}

export default function Topbar() {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const collapsed = useSelector(s => s.ui.sidebarCollapsed);
  const { list: notificationList, unreadCount } = useSelector(state => state.notifications);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [draftCount, setDraftCount] = useState(0);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  const pageTitle = resolvePageTitle(location.pathname);
  const userInitials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A';
  const joinedLabel = formatJoinedDate(user?.createdAt);
  const locationLabel = [user?.city, user?.state].filter(Boolean).join(', ') || '—';
  const accountTypeLabel = formatAccountType(user?.type || user?.role);

  useEffect(() => {
    const fetchDraftCount = async () => {
      try {
        const result = await dispatch(fetchProducts({ status: 'draft', limit: 1 }));
        if (result.meta.requestStatus === 'fulfilled') {
          setDraftCount(result.payload.pagination?.total || 0);
        }
      } catch (error) {
        console.error('Failed to fetch draft count:', error);
      }
    };

    fetchDraftCount();
    dispatch(fetchNotifications());
    const interval = setInterval(() => dispatch(fetchNotifications()), 60000);
    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileModalOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };
    if (isProfileModalOpen || isNotificationOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileModalOpen, isNotificationOpen]);

  const markAsRead = (id) => {
    dispatch(markNotificationRead(id));
  };

  const markAllAsRead = () => {
    dispatch(markAllNotificationsRead());
    toast.success('All notifications marked as read');
  };

  const handleDeleteNotification = (id, e) => {
    e.stopPropagation();
    dispatch(deleteNotification(id));
  };

  const handleLogout = async () => {
    await removeFcmToken();
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header
      className={`fixed top-0 right-0 z-30 bg-white border-b border-slate-200 flex items-center justify-between h-20 px-8 transition-all duration-500 ease-in-out ${collapsed ? 'left-20' : 'left-64'}`}
    >
      {/* Left — page context (vendor-style) */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="min-w-0">
          <h1 className="text-md font-semibold text-slate-900 leading-none truncate">{pageTitle}</h1>
          <p className="text-md font-medium text-slate-500 mt-1">Yukthi Properties · Admin panel</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Draft listings — matches vendor topbar */}
        <button
          type="button"
          onClick={() => navigate('/properties/draft')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gold-50 border border-gold-100 hover:bg-gold-100 transition-all group shadow-sm active:scale-95"
          title="Resume draft listings"
        >
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gold-200 text-primary group-hover:rotate-6 transition-transform">
              <FileText className="h-5 w-5" />
            </div>
            {draftCount > 0 && (
              <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-primary border-2 border-white flex items-center justify-center animate-pulse shadow-sm">
                <span className="w-1.5 h-1.5 bg-white rounded-full" />
              </span>
            )}
          </div>
          <div className="hidden md:flex flex-col items-start leading-none gap-0.5">
            <span className="text-md font-semibold text-primary tabular-nums">
              {draftCount} <span className="text-gold-700 font-medium">drafts</span>
            </span>
            <span className="text-md font-medium text-slate-500">Incomplete</span>
          </div>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotificationOpen(!isNotificationOpen);
              if (!isNotificationOpen) dispatch(fetchNotifications());
            }}
            className={`relative p-2 rounded-lg transition-all duration-200 active:scale-90 ${isNotificationOpen ? 'bg-primary/10 text-primary shadow-sm' : 'hover:bg-slate-50 text-slate-500 hover:text-slate-700'}`}
          >
            <Bell size={16} className={unreadCount > 0 ? 'animate-bounce' : ''} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary animate-pulse border border-white" />
            )}
          </button>

          {isNotificationOpen && (
            <div className="absolute top-[calc(100%+8px)] right-0 w-[22rem] bg-white rounded-2xl shadow-xl border border-slate-200 z-[60] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <h3 className="text-md font-semibold text-slate-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="bg-primary-50 text-primary text-md font-semibold px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-md font-semibold text-primary hover:text-primary/80 transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[22rem] overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                {notificationList.length > 0 ? (
                  notificationList.map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => markAsRead(notif._id)}
                      className={`p-3.5 hover:bg-slate-50 transition-colors group cursor-pointer relative ${!notif.isRead ? 'bg-primary-50/40' : ''}`}
                    >
                      {!notif.isRead && (
                        <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-primary" />
                      )}
                      <div className="flex gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            notif.type === 'property_verification'
                              ? 'bg-emerald-50 text-emerald-500'
                              : notif.type === 'property_submission'
                                ? 'bg-blue-50 text-blue-500'
                                : 'bg-slate-50 text-slate-500'
                          }`}
                        >
                          {notif.type === 'property_verification' ? (
                            <Check size={14} />
                          ) : notif.type === 'property_submission' ? (
                            <FileText size={14} />
                          ) : (
                            <Bell size={14} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5 gap-2">
                            <p className={`text-md font-semibold truncate ${!notif.isRead ? 'text-slate-900' : 'text-slate-600'}`}>
                              {notif.title}
                            </p>
                            <span className="text-md font-medium text-slate-400 shrink-0">
                              {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-md text-slate-500 leading-normal line-clamp-2">{notif.message}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {notif.data?.propertyId && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/properties/details/${notif.data.propertyId}`);
                                  setIsNotificationOpen(false);
                                }}
                                className="text-md font-semibold text-primary hover:underline flex items-center gap-1"
                              >
                                View details <ExternalLink size={12} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteNotification(notif._id, e)}
                              className="text-md font-medium text-slate-400 hover:text-rose-500 ml-auto opacity-0 group-hover:opacity-100 transition-all"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center text-center px-6">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 border border-slate-100">
                      <Inbox className="w-6 h-6 text-slate-200" />
                    </div>
                    <p className="text-md font-medium text-slate-400">Inbox clear</p>
                  </div>
                )}
              </div>

              <div className="p-2 border-t border-slate-100 bg-slate-50/30">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/');
                    setIsNotificationOpen(false);
                  }}
                  className="flex items-center justify-center w-full py-2 rounded-lg text-md font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-all"
                >
                  View activity on dashboard
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-5 bg-slate-200 mx-1" />

        {/* Profile — vendor-style dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(!isProfileModalOpen)}
            className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
          >
            <div className="w-8 h-8 rounded-full bg-primary border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-white text-md font-semibold">{userInitials}</span>
              )}
            </div>
            <div className="hidden md:block text-left min-w-0">
              <p className="text-md font-semibold text-slate-800 leading-tight truncate">{user?.name || 'Admin'}</p>
              <p className="text-md font-medium text-slate-500 leading-tight">Admin account</p>
            </div>
            <ChevronDown
              size={12}
              className={`text-slate-400 hidden md:block transition-transform duration-200 ${isProfileModalOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {isProfileModalOpen && (
            <div className="absolute top-[calc(100%+8px)] right-0 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-[60] overflow-hidden">
              <div className="p-4 space-y-4">
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 flex flex-col items-center text-center">
                  <div className="relative mb-3">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt=""
                        className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                      />
                    ) : (
                      <Avatar initials={userInitials} size="xl" />
                    )}
                    {user?.verified && (
                      <div
                        className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center"
                        title="Verified account"
                      >
                        <Check size={10} className="text-white" strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  <h3 className="text-md font-semibold text-slate-900">{user?.name || 'Admin'}</h3>
                  <p className="text-md font-medium text-slate-500 mt-0.5 truncate max-w-full">
                    {user?.email || user?.mobile || '—'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2.5 bg-primary/10 text-primary px-2.5 py-1 rounded-md border border-primary/20">
                    <Shield size={14} className="shrink-0" />
                    <span className="text-md font-semibold capitalize">
                      {user?.verified ? 'Verified admin' : accountTypeLabel}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 mb-1">
                      <MapPin size={14} className="text-slate-400 shrink-0" />
                      <span className="text-md font-semibold text-slate-500">Location</span>
                    </div>
                    <p className="text-md font-semibold text-slate-800 truncate" title={locationLabel}>
                      {locationLabel}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Calendar size={14} className="text-slate-400 shrink-0" />
                      <span className="text-md font-semibold text-slate-500">Joined</span>
                    </div>
                    <p className="text-md font-semibold text-slate-800">{joinedLabel}</p>
                  </div>
                </div>

                <Link
                  to="/profile"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-slate-50 transition-colors group border border-slate-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-primary group-hover:bg-primary/10 transition-colors shrink-0">
                      <User size={16} />
                    </div>
                    <span className="text-md font-semibold text-slate-700 group-hover:text-slate-900">My profile</span>
                  </div>
                  <ChevronDown size={14} className="text-slate-400 -rotate-90 group-hover:text-primary transition-colors shrink-0" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-rose-50 text-rose-700 text-md font-semibold hover:bg-rose-100 transition-all border border-rose-200 active:scale-[0.98]"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
