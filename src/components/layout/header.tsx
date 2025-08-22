
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { BrainCircuit, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase/client';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';


export default function Header() {
  const { isMobile } = useSidebar();
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const loadProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
            setProfilePhoto(docSnap.data().photoURL || null);
        }
    }
  }, []);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
            loadProfile();
        } else {
            setProfilePhoto(null);
        }
    });

    window.addEventListener('profileUpdated', loadProfile);
    
    return () => {
      unsubscribe();
      window.removeEventListener('profileUpdated', loadProfile);
    };
  }, [loadProfile]);
  
  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  }
  
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-6">
      {!isMobile && <SidebarTrigger />}
      
      {isMobile && (
        <Link href="/dashboard" className="flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-primary" />
            <h1 className="text-lg font-bold">HabitAI</h1>
        </Link>
      )}

      <div className="flex items-center gap-4 ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src={profilePhoto ?? undefined} alt="User" />
                <AvatarFallback>
                  <User />
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href="/settings" passHref>
                <DropdownMenuItem disabled={pathname === '/settings'}>Settings</DropdownMenuItem>
            </Link>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
