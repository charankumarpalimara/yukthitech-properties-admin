import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './app/store';
import toast, { Toaster } from 'react-hot-toast';
import { requestNotificationPermission, firebaseOnMessage } from './service/firebaseNotifications';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import SubscriptionPlans from './pages/SubscriptionPlans';
import Users from './pages/Users';
import UserDetails from './pages/UserDetails';
import Subscribers from './pages/Subscribers';
import SubscriberDetails from './pages/SubscriberDetails';
import Properties from './pages/Properties';
import Processing from './pages/properties/Processing';
import Verified from './pages/properties/Verified';
import Rejected from './pages/properties/Rejected';
import Draft from './pages/properties/Draft';
// import ProductDetails from './pages/ProductDetails';
import PropertyDetails from './pages/PropertyDetails';
import Reports from './pages/Reports';
import AdminProfile from './pages/AdminProfile';
import Categories from './pages/Categories';
import Support from './pages/Support';
import SupportDetails from './pages/SupportDetails';
import Reviews from './pages/Reviews';
import StaffRoles from './pages/StaffRoles';
import StaffMembers from './pages/StaffMembers';
import Banners from './pages/Banners';
import BannerSubscriptionPlans from './pages/BannerSubscriptionPlans';
import BannerOrders from './pages/BannerOrders';
import BannerApprovals from './pages/BannerApprovals';
import Transactions from './pages/Transactions';
import Login from './pages/Login';
import Sections from './pages/Sections';
import Cities from './pages/Cities';
import Pages from './pages/Pages';
import Blogs from './pages/Blogs';
import PropertyDraft from './pages/properties/Draft';
import PropertyProcessing from './pages/properties/Processing';
import PropertyVerified from './pages/properties/Verified';
import PropertyRejected from './pages/properties/Rejected';
import PropertyInactive from './pages/properties/Inactive';
import NotificationCenter from './pages/NotificationCenter';
import FooterSettings from './pages/settings/FooterSettings';
import NewsletterSubscribers from './pages/settings/NewsletterSubscribers';
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAdminAuth') === 'true';
  const token = localStorage.getItem('adminToken');

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default function App() {
  useEffect(() => {
    // Request permission on mount if logged in
    const isAdminAuth = localStorage.getItem('isAdminAuth') === 'true';
    if (isAdminAuth) {
      requestNotificationPermission();
    }

    // Set up foreground message listener
    // const unsubscribe = firebaseOnMessage((payload) => {
    //   if (payload) {
    //     console.log("New foreground message:", payload);
    //     toast(
    //       (t) => (
    //         <div className="flex flex-col gap-1">
    //           <span className="font-semibold text-md text-slate-800">{payload.notification.title}</span>
    //           <span className="text-md font-medium text-slate-500">{payload.notification.body}</span>
    //         </div>
    //       ),
    //       {
    //         duration: 6000,
    //         icon: '🔔',
    //         style: {
    //           borderRadius: '12px',
    //           background: '#fff',
    //           color: '#333',
    //           border: '1px solid #e2e8f0',
    //           padding: '12px',
    //           boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
    //         },
    //       }
    //     );
    //   }
    // });

    // return () => unsubscribe();
  }, []);

  return (
    <Provider store={store}>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: { fontSize: '13px', fontWeight: 600, borderRadius: '10px' },
          success: { style: { background: '#f0fdf4', color: '#023526', border: '1px solid #a7f3d0' } },
          error: { style: { background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3' } },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Navigate to="/" replace />} />
            <Route path="subscriptions" element={<SubscriptionPlans />} />
            <Route path="customers/:role" element={<Users />} />
            <Route path="customers/details/:id" element={<UserDetails />} />
            <Route path="subscribers" element={<Subscribers />} />
            <Route path="subscribers/:id" element={<SubscriberDetails />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="categories" element={<Categories />} />
            <Route path="pages" element={<Pages />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="push-notifications" element={<Navigate to="/settings/push-notifications" replace />} />
            <Route path="settings/footer" element={<FooterSettings />} />
            <Route path="settings/newsletter" element={<NewsletterSubscribers />} />
            <Route path="settings/push-notifications" element={<NotificationCenter />} />

            <Route path="properties" element={<Properties />} />
            <Route path="properties/list" element={<Properties />} />
            <Route path="properties/processing" element={<PropertyProcessing />} />
            <Route path="properties/verified" element={<PropertyVerified />} />
            <Route path="properties/rejected" element={<PropertyRejected />} />
            <Route path="properties/draft" element={<PropertyDraft />} />
            <Route path="properties/inactive" element={<PropertyInactive />} />
            <Route path="properties/details/:id" element={<PropertyDetails />} />



            <Route path="cities" element={<Cities />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="support/:slug" element={<Support />} />
            <Route path="support/details/:id" element={<SupportDetails />} />
            <Route path="banners" element={<Navigate to="/banners/admin" replace />} />
            <Route path="banners/admin" element={<Banners />} />
            <Route path="banners/subscription-plan" element={<BannerSubscriptionPlans />} />
            <Route path="banners/order" element={<BannerOrders />} />
            <Route path="banners/approve" element={<BannerApprovals />} />
            <Route path="sections" element={<Sections />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="staff/roles" element={<StaffRoles />} />
            <Route path="staff/members" element={<StaffMembers />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
