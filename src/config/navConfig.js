import {
  LayoutDashboard, CreditCard, Users, Star,
  Building2, BarChart3, MessageCircle, MessageSquareText,
  ShieldCheck, UserCog, Users2, Store, ShoppingCart, Image as ImageIcon,
  LayoutList, Layout, Clock, CheckCircle, Settings, Share2, FileText,
  XCircle, FileEdit, BellRing, Mail, BookOpen, EyeOff,
} from 'lucide-react';
import { STAFF_PERMISSIONS } from '../constants/permissions';

export const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/subscriptions', label: 'Subscription Plans', icon: CreditCard },
  {
    path: '/customers',
    label: 'Customers',
    icon: Users,
    children: [
      { path: '/customers/seller', label: 'Seller', icon: Store },
      { path: '/customers/buyer', label: 'Buyer', icon: ShoppingCart },
    ],
  },
  { path: '/sections', label: 'Sections', icon: LayoutList },
  { path: '/subscribers', label: 'Subscribers', icon: Star },
  { path: '/categories', label: 'Categories', icon: Users },
  {
    path: '/properties',
    label: 'Properties',
    icon: Building2,
    permission: STAFF_PERMISSIONS.PROPERTIES,
    children: [
      { path: '/properties/list', label: 'All Properties', icon: Building2 },
      { path: '/properties/processing', label: 'Pending', icon: Clock },
      { path: '/properties/verified', label: 'Verified', icon: CheckCircle },
      { path: '/properties/rejected', label: 'Rejected', icon: XCircle },
      { path: '/properties/draft', label: 'Draft', icon: FileEdit },
      { path: '/properties/inactive', label: 'Inactive', icon: EyeOff },
    ],
  },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  {
    path: '/support',
    label: 'Support',
    icon: MessageCircle,
    permission: STAFF_PERMISSIONS.SUPPORT_TICKETS,
    children: [
      { path: '/support/seller', label: 'Seller Tickets', icon: Store },
      { path: '/support/buyer', label: 'Buyer Tickets', icon: ShoppingCart },
    ],
  },
  { path: '/reviews', label: 'Testimonials', icon: MessageSquareText },
  {
    label: 'Banners',
    icon: ImageIcon,
    permission: STAFF_PERMISSIONS.BANNERS,
    children: [
      { path: '/banners/admin', label: 'Admin Banners', icon: Layout },
      { path: '/banners/subscription-plan', label: 'Subscription Plan', icon: CreditCard },
      { path: '/banners/order', label: 'Banner Order', icon: ShoppingCart },
    ],
  },
  { path: '/transactions', label: 'Transactions', icon: CreditCard },
  { path: '/pages', label: 'Pages', icon: FileText },
  { path: '/blogs', label: 'Blogs', icon: BookOpen },
  {
    label: 'Settings',
    icon: Settings,
    children: [
      { path: '/settings/footer', label: 'Footer & App Links', icon: Share2 },
      { path: '/settings/newsletter', label: 'Newsletter List', icon: Mail },
      { path: '/settings/push-notifications', label: 'Push Notifications', icon: BellRing },
    ],
  },
  {
    label: 'Staff',
    icon: Users2,
    adminOnly: true,
    children: [
      { path: '/staff/roles', label: 'Roles', icon: ShieldCheck },
      { path: '/staff/members', label: 'Members', icon: UserCog },
    ],
  },
];
