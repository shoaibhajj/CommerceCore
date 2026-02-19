'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Tag, Settings, Users, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';

// Navigation config array - easy to extend with new routes
const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Products',
    href: '/dashboard/products',
    icon: Package,
  },
  {
    label: 'Categories',
    href: '/dashboard/categories',
    icon: Tag,
  },
  {
    label: 'Analytics',
    href: '/dashboard/analytics',
    icon: BarChart3,
  },
  {
    label: 'Users',
    href: '/dashboard/users',
    icon: Users,
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen);

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ width: 280 }}
        animate={{ width: isSidebarOpen ? 280 : 0 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="flex h-full flex-col overflow-hidden border-r bg-background"
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center border-b px-6">
          <span className="text-lg font-semibold">CommerceCore</span>
          <span className="ml-2 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
            Admin
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>

                    {/* Active indicator dot */}
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-foreground"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t p-4">
          <p className="text-xs text-muted-foreground">CommerceCore v1.0.0</p>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
