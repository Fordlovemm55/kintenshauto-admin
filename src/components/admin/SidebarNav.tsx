'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const items = [
  { href: '/users',    label: 'Users' },
  { href: '/sessions', label: 'Sessions' },
  { href: '/versions', label: 'Versions' },
  { href: '/audit',    label: 'Audit Log' },
];

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
            pathname.startsWith(item.href)
              ? 'bg-slate-100 text-slate-900'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
