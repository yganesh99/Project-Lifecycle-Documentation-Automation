'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileText,
  Users,
  Layers,
  LayoutTemplate,
  Bell,
  Eye,
  LogOut,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  {
    href: '/dashboard/projects',
    label: 'Projects',
    icon: BarChart3
  },
  {
    href: '/dashboard/roles',
    label: 'Roles',
    icon: Users
  },
  {
    href: '/dashboard/stages',
    label: 'Stages',
    icon: Layers
  },
  {
    href: '/dashboard/templates',
    label: 'Templates',
    icon: LayoutTemplate
  },
  {
    href: '/dashboard/reminders',
    label: 'Reminders',
    icon: Bell
  },
  {
    href: '/dashboard/observability',
    label: 'Observability',
    icon: Eye
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="border-b border-sidebar-border px-6 py-6">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-sidebar-primary" />
            <h1 className="text-lg font-bold">DocFlow</h1>
          </div>
          <p className="mt-1 text-xs text-sidebar-foreground/60">
            Document Management System
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-6">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border px-3 py-4">
          <button
            onClick={() => (window.location.href = '/login')}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
