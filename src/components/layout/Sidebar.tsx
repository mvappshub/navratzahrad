/**
 * Sidebar Component
 * Ported from app2/src/components/layout/Sidebar.tsx
 * Updated navigation per P-01 terminology (Projekty, Zákazníci, etc.)
 * Removed "Mobilní foťák" link - photo upload now in ProjectDetail (P-04)
 */

import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  UserCircle,
  Calendar,
  Settings,
  Leaf,
  Shield,
  LogOut,
  Camera,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRole } from '@/hooks/useRole';
import { Button } from '@/components/ui/button';
import { useLogout } from '@/hooks/useLogout';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  {
    to: '/',
    icon: LayoutDashboard,
    label: 'Dashboard',
  },
  {
    to: '/projects',
    icon: Briefcase,
    label: 'Projekty',
  },
  {
    to: '/customers',
    icon: Users,
    label: 'Zákazníci',
  },
  {
    to: '/employees',
    icon: UserCircle,
    label: 'Zaměstnanci',
  },
  {
    to: '/calendar',
    icon: Calendar,
    label: 'Kalendář',
  },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { role } = useRole();
  const isAdmin = role === 'admin';
  const isEmployee = role === 'employee';
  const { logout, loading: logoutLoading } = useLogout();

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/30 z-30 transition-opacity md:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 h-screen w-56 bg-sidebar border-r border-border flex flex-col transition-transform duration-200',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'md:translate-x-0 md:static md:block'
        )}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">GreenKeep</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 md:space-y-1">
          {isEmployee ? (
            <NavLink
              to="/photo-upload"
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 md:px-3 md:py-2 rounded-lg text-base md:text-sm font-medium transition-colors min-h-touch',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <Camera className="h-5 w-5" />
              Nahrát fotky
            </NavLink>
          ) : (
            <>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-3 md:px-3 md:py-2 rounded-lg text-base md:text-sm font-medium transition-colors min-h-touch',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )
                  }
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-3 md:px-3 md:py-2 rounded-lg text-base md:text-sm font-medium transition-colors min-h-touch',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )
                  }
                >
                  <Shield className="h-5 w-5" />
                  Admin
                </NavLink>
              )}
            </>
          )}
        </nav>

        {/* Settings Link (bottom) */}
        <div className="p-4 border-t border-border space-y-2">
          {!isEmployee && (
            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 md:px-3 md:py-2 rounded-lg text-base md:text-sm font-medium transition-colors min-h-touch',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <Settings className="h-5 w-5" />
              Nastavení
            </NavLink>
          )}

          <Button
            variant="ghost"
            className="w-full justify-start gap-3 px-4 py-3 md:px-3 md:py-2 h-auto text-base md:text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            onClick={logout}
            disabled={logoutLoading}
          >
            <LogOut className="h-5 w-5" />
            {logoutLoading ? "Odhlašování..." : "Odhlásit se"}
          </Button>
        </div>
      </aside>
    </>
  );
}
