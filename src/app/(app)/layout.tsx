
'use client';

import type React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/app-sidebar';
import Header from '@/components/layout/header';
// import { createClient } from '@/lib/supabase/client';
// import { useRouter } from 'next/navigation';
// import { useEffect } from 'react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // const supabase = createClient();
  // const router = useRouter();

  // useEffect(() => {
  //   const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
  //     if (event === 'SIGNED_IN') {
  //       // Using router.refresh() is important to re-fetch server-side props
  //       // and ensure the new session is recognized by the server middleware.
  //       router.refresh();
  //     }
  //   });

  //   return () => {
  //     subscription.unsubscribe();
  //   };
  // }, [supabase, router]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <Header />
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
