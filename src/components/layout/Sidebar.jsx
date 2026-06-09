import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar } from '../../redux/slices/uiSlice';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { navItems } from '../../config/navConfig';
import { filterNavItems } from '../../utils/authPermissions';
import useAuth from '../../hooks/useAuth';
import { getDefaultHomePath } from '../../utils/authPermissions';
import LogoIcon from '../brand/LogoIcon';

const SidebarItem = ({ item, collapsed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const Icon = item.icon;
  const hasChildren = !!item.children;
  const isChildrenActive = hasChildren && item.children.some((child) => location.pathname.startsWith(child.path));

  useEffect(() => {
    if (isChildrenActive && !collapsed) {
      setIsOpen(true);
    }
  }, [isChildrenActive, collapsed]);

  if (!hasChildren) {
    return (
      <NavLink
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) =>
          `sidebar-nav-item ${isActive ? 'sidebar-nav-item--active' : 'sidebar-nav-item--inactive'} ${
            collapsed ? 'justify-center px-0' : ''
          }`
        }
        title={collapsed ? item.label : ''}
      >
        <Icon size={18} className="flex-shrink-0" />
        {!collapsed && <span>{item.label}</span>}
      </NavLink>
    );
  }

  return (
    <div className="flex w-full flex-col gap-1">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`sidebar-nav-item ${isChildrenActive ? 'sidebar-nav-parent--active' : 'sidebar-nav-item--inactive'} ${
          collapsed ? 'justify-center px-0' : ''
        }`}
        title={collapsed ? item.label : ''}
      >
        <Icon size={18} className="flex-shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            <ChevronRight
              size={14}
              className={`transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}
            />
          </>
        )}
      </button>

      {!collapsed && (
        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out ${
            isOpen ? 'mt-1 max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1 pl-4 pr-1">
            {item.children.map((child) => {
              const ChildIcon = child.icon;
              return (
                <NavLink
                  key={child.path}
                  to={child.path}
                  className={({ isActive }) =>
                    `sidebar-nav-child ${isActive ? 'sidebar-nav-child--active' : 'sidebar-nav-child--inactive'}`
                  }
                >
                  <ChildIcon size={15} className="flex-shrink-0" />
                  <span>{child.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function SidebarBrand({ collapsed }) {
  const iconBox = collapsed ? 'h-11 w-11 rounded-2xl mx-auto' : 'h-11 w-11 rounded-2xl';

  if (collapsed) {
    return (
      <span className={`sidebar-brand-icon ${iconBox} border border-[rgb(197,168,128,0.35)]`}>
        <LogoIcon className="h-6 w-6" />
      </span>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className={`sidebar-brand-icon ${iconBox}`}>
        <LogoIcon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-md font-bold leading-tight text-slate-900">
          Yukthi <span className="sidebar-brand-word">Properties</span>
        </p>
        <p className="mt-0.5 text-2xs font-semibold uppercase tracking-wider text-slate-500">
          Administration
        </p>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const dispatch = useDispatch();
  const collapsed = useSelector((s) => s.ui.sidebarCollapsed);
  const { user, homePath } = useAuth();
  const visibleNavItems = filterNavItems(navItems, user);
  const logoPath = homePath || getDefaultHomePath(user);

  return (
    <aside
      className={`sidebar-shell fixed left-0 top-0 z-30 flex h-full flex-col transition-all duration-500 ease-in-out ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <NavLink
        to={logoPath}
        end
        title="Home"
        className={({ isActive }) =>
          `sidebar-logo flex h-20 w-full items-center transition-colors ${
            collapsed ? 'justify-center px-0' : 'px-6'
          } ${isActive ? 'sidebar-logo--active' : ''}`
        }
      >
        <SidebarBrand collapsed={collapsed} />
      </NavLink>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-4">
        {!collapsed && (
          <p className="mb-2 px-2 text-2xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>
        )}
        {visibleNavItems.map((item, index) => (
          <SidebarItem key={item.path || item.label || index} item={item} collapsed={collapsed} />
        ))}
      </nav>

      <div className="px-2 pb-4">
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-500 transition-all duration-150 hover:bg-[#f0f7f4] hover:text-[#023526]"
        >
          {collapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /><span>Collapse</span></>}
        </button>
      </div>
    </aside>
  );
}
