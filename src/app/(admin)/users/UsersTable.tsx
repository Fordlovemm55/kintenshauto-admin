'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { resetDevice, banUser, unbanUser, deleteUser } from './actions';

interface User {
  id: string;
  email: string;
  created_at: string;
  is_admin: boolean;
  banned_until: string | null;
  device_label: string | null;
  last_seen_at: string | null;
}

export function UsersTable({ users }: { users: User[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleAction(action: () => Promise<void>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Device</TableHead>
          <TableHead>Last seen</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map(u => (
          <TableRow key={u.id}>
            <TableCell className="font-medium">
              {u.email}
              {u.is_admin && <Badge className="ml-2" variant="secondary">admin</Badge>}
            </TableCell>
            <TableCell>
              {u.banned_until
                ? <Badge variant="destructive">Banned</Badge>
                : <Badge variant="outline">Active</Badge>}
            </TableCell>
            <TableCell className="text-sm text-slate-600">
              {u.device_label || <span className="text-slate-400">—</span>}
            </TableCell>
            <TableCell className="text-sm text-slate-600">
              {u.last_seen_at ? new Date(u.last_seen_at).toLocaleString() : '—'}
            </TableCell>
            <TableCell className="text-sm text-slate-600">
              {new Date(u.created_at).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="sm" disabled={pending}>•••</Button>}
                />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleAction(() => resetDevice(u.id))}>
                    Reset device
                  </DropdownMenuItem>
                  {u.banned_until
                    ? <DropdownMenuItem onClick={() => handleAction(() => unbanUser(u.id))}>
                        Unban
                      </DropdownMenuItem>
                    : <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => {
                          if (confirm(`Ban ${u.email}? They will be signed out immediately and unable to log in.`)) {
                            handleAction(() => banUser(u.id));
                          }
                        }}>
                        Ban
                      </DropdownMenuItem>}
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => {
                      if (confirm(`Delete ${u.email}? This cannot be undone.`)) {
                        handleAction(() => deleteUser(u.id));
                      }
                    }}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
        {users.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-slate-500 py-8">No users yet</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
