import { configureStore } from '@reduxjs/toolkit';
import dashboardReducer from '../redux/slices/dashboardSlice';
import usersReducer from '../redux/slices/usersSlice';
import subscriptionsReducer from '../redux/slices/subscriptionsSlice';
import productsReducer from '../redux/slices/productsSlice';
import reportsReducer from '../redux/slices/reportsSlice';
import uiReducer from '../redux/slices/uiSlice';
import categoryReducer from '../redux/slices/categorySlice';
import supportReducer from '../redux/slices/supportSlice';
import testimonialReducer from '../redux/slices/testimonialSlice';
import sectionsReducer from '../redux/slices/sectionSlice';
import bannerReducer from '../redux/slices/bannerSlice';
import cityReducer from '../redux/slices/citySlice';
import authReducer from '../redux/slices/authSlice';
import pagesReducer from '../redux/slices/pagesSlice';
import notificationsReducer from '../redux/slices/notificationSlice';
import blogsReducer from '../redux/slices/blogsSlice';

const isDev = import.meta.env.DEV;

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    users: usersReducer,
    subscriptions: subscriptionsReducer,
    products: productsReducer,
    reports: reportsReducer,
    ui: uiReducer,
    categories: categoryReducer,
    tickets: supportReducer,
    testimonial: testimonialReducer,
    sections: sectionsReducer,
    banners: bannerReducer,
    cities: cityReducer,
    pages: pagesReducer,
    blogs: blogsReducer,
    notifications: notificationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
  devTools: isDev,
});

export default store;
