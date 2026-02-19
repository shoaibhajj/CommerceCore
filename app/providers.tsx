'use client';

import { Provider as ReduxProvider } from 'react-redux';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from 'sonner';
import { store } from '@/store';

/**
 * Providers wraps all client-side context providers.
 *
 * It lives in a separate 'use client' file so the root layout.tsx
 * can remain a Server Component (better performance).
 *
 * Pattern: Keep layout.tsx as Server Component → wrap children in client providers.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider store={store}>
      {/* NuqsAdapter enables URL state management via nuqs hooks */}
      <NuqsAdapter>
        {children}

        {/* Global toast notifications */}
        <Toaster position="bottom-right" richColors />
      </NuqsAdapter>
    </ReduxProvider>
  );
}
