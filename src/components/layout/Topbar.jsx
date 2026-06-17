import { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell, Calendar, LogOut, ChevronDown, ChevronRight, FileText, Check, Trash2, ExternalLink, Inbox,
  User, Shield, MapPin, Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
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
  '/banners': 'Banners',
  '/banners/admin': 'Banners',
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
            <div className="absolute right-0 top-[calc(100%+10px)] z-[60] w-[19.5rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />

              <div className="relative bg-gradient-to-br from-primary via-[#034432] to-[#012319] px-5 pb-5 pt-6 text-center">
                <div className="relative mx-auto mb-3 w-fit">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt=""
                      className="h-16 w-16 rounded-2xl border-2 border-[#C5A880]/50 object-cover shadow-lg"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#C5A880]/50 bg-white/10 text-xl font-bold text-white shadow-lg backdrop-blur-sm">
                      {userInitials}
                    </div>
                  )}
                  {user?.verified && (
                    <div
                      className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-emerald-500 shadow-sm"
                      title="Verified account"
                    >
                      <Check size={11} className="text-white" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <h3 className="text-md font-bold text-white">{user?.name || 'Admin'}</h3>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-md font-medium text-white/75">
                  <Mail size={13} className="shrink-0 opacity-80" />
                  <span className="truncate max-w-[14rem]">{user?.email || user?.mobile || '—'}</span>
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#F3EDE2] backdrop-blur-sm">
                  <Shield size={13} className="shrink-0 text-[#C5A880]" />
                  {user?.verified ? 'Verified admin' : accountTypeLabel}
                </span>
              </div>

              <div className="space-y-2 p-3">
                <Link
                  to="/profile"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-3 transition-all hover:border-primary/25 hover:bg-[#F0F7F4]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F7F4] text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <User size={16} strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 text-left">
                      <p className="text-md font-bold text-slate-800">My profile</p>
                      <p className="text-xs font-medium text-slate-500">Account & preferences</p>
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-slate-400 transition-colors group-hover:text-primary"
                  />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-md font-bold text-rose-700 transition-all hover:bg-rose-100 active:scale-[0.98]"
                >
                  <LogOut size={16} strokeWidth={1.75} />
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
