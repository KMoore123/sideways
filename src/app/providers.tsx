'use client';

import { usePathname } from 'next/navigation';
import { ToastProvider } from '@/components/ui';
import { MobileNav } from '@/components/layout';

const AUTH_PAGES = ['/login', '/signup'];

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PAGES.some((p) => pathname?.startsWith(p));

  return (
    <ToastProvider>
      {children}
      {!isAuthPage && <MobileNav />}
      {/* Bottom padding for mobile nav */}
      {!isAuthPage && <div className="h-16 md:hidden" />}
    </ToastProvider>
  );
}
