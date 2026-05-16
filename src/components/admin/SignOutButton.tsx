'use client';

import { Button } from '@/components/ui/button';
import { signOut } from '@/app/login/actions';

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button variant="outline" size="sm" type="submit">Sign out</Button>
    </form>
  );
}
