import { requireAdmin } from '@/lib/auth/requireAdmin';
import { SidebarNav } from '@/components/admin/SidebarNav';
import { SignOutButton } from '@/components/admin/SignOutButton';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-screen grid grid-cols-[220px_1fr]">
      <aside className="border-r border-slate-200 bg-white p-4 flex flex-col">
        <div className="mb-6">
          <h1 className="text-lg font-bold">KINTENSHAUTO</h1>
          <p className="text-xs text-slate-500">Admin Panel</p>
        </div>
        <SidebarNav />
        <div className="mt-auto pt-4 border-t border-slate-200 space-y-2">
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
          <SignOutButton />
        </div>
      </aside>
      <main className="p-8 bg-slate-50">{children}</main>
    </div>
  );
}
