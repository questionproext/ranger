'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Collection Type is now moved into Step 1 (Basic Details).
// Keep this route as a forward-compatible redirect for old links.
export default function CreateProjectCollectionTypePage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/projects/create/agents');
  }, [router]);
  return null;
}
