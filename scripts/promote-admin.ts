// Usage: npx tsx scripts/promote-admin.ts <user_email>
// Promotes a Supabase user to admin by setting app_metadata.is_admin = true.
// Requires SUPABASE_SERVICE_ROLE_KEY in env.

import { createAdminClient } from '../src/lib/supabase/admin';

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: npx tsx scripts/promote-admin.ts <user_email>');
    process.exit(1);
  }

  const admin = createAdminClient();
  const { data: list, error: listErr } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listErr) { console.error('listUsers failed:', listErr.message); process.exit(1); }

  const user = list.users.find(u => u.email === email);
  if (!user) {
    console.error(`No user found with email: ${email}`);
    console.error('Existing emails:');
    list.users.forEach(u => console.error(`  - ${u.email}`));
    process.exit(1);
  }

  const { data: updated, error: updateErr } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { ...user.app_metadata, is_admin: true },
  });
  if (updateErr) { console.error('update failed:', updateErr.message); process.exit(1); }

  console.log(`OK Promoted ${email} to admin.`);
  console.log(`  user_id: ${updated.user.id}`);
  console.log(`  app_metadata: ${JSON.stringify(updated.user.app_metadata)}`);
}

main().catch(e => { console.error(e); process.exit(1); });
