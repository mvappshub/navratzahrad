import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  UserCircle,
  Calendar,
  Settings,
  Leaf,
  Camera,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Zakázky', href: '/projects', icon: FolderKanban },
  { name: 'Odběratelé', href: '/customers', icon: Users },
  { name: 'Zaměstnanci', href: '/employees', icon: UserCircle },
  { name: 'Plán směn', href: '/schedule', icon: Calendar },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-56 bg-sidebar border-r border-sidebar-border">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-12 items-center gap-2 border-b border-sidebar-border px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-sidebar-primary">
            <Leaf className="h-4 w-4 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-sidebar-foreground">GreenKeep</h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 px-2 py-3">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || 
              (item.href !== '/' && location.pathname.startsWith(item.href));
            
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded text-sm text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors',
                  isActive && 'bg-sidebar-accent text-sidebar-foreground font-medium'
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Uploader Link */}
        <div className="border-t border-sidebar-border p-2">
          <NavLink
            to="/mobile"
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm bg-sidebar-primary/10 text-sidebar-primary hover:bg-sidebar-primary/20 transition-colors"
          >
            <Camera className="h-4 w-4" />
            <span className="font-medium">Mobilní foťák</span>
          </NavLink>
        </div>

        {/* Settings */}
        <div className="border-t border-sidebar-border p-2">
          <NavLink
            to="/settings"
            className={cn(
              'flex items-center gap-2.5 px-3 py-2 rounded text-sm text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors',
              location.pathname === '/settings' && 'bg-sidebar-accent text-sidebar-foreground font-medium'
            )}
          >
            <Settings className="h-4 w-4" />
            <span>Nastavení</span>
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
