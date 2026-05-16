'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { publishVersion } from '../actions';

export default function NewVersionPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    const result = await publishVersion(formData);
    if (result?.error) {
      setError(result.error);
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Publish New Version</h1>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Version details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="version">Version (semver)</Label>
              <Input id="version" name="version" placeholder="1.2.0" required
                pattern="^\d+\.\d+\.\d+(-\w+(\.\d+)?)?$" />
              <p className="text-xs text-slate-500">Match the package.json version of the corresponding desktop build.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="download_url">Download URL (optional)</Label>
              <Input id="download_url" name="download_url" type="url"
                placeholder="https://github.com/.../releases/.../KINTENSHAUTO-Setup-1.2.0.exe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="release_notes_md">Release notes (markdown)</Label>
              <textarea
                id="release_notes_md" name="release_notes_md" rows={6}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-mono"
                placeholder="- Fixed FB page-switch&#10;- Faster cover generation"
              />
            </div>
            <div className="flex items-center gap-2">
              <input id="min_required" name="min_required" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="min_required" className="font-normal cursor-pointer">
                Force all users on older versions to update immediately
              </Label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                {pending ? 'Publishing…' : 'Publish'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
