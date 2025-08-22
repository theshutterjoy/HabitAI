
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { BrainCircuit, LayoutDashboard, Settings, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';


export default function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const isMobile = useIsMobile();

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/history', label: 'History', icon: History },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  if (isMobile) {
    return null;
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="py-4 px-2">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          {state === 'expanded' && <h1 className="text-xl font-bold">HabitAI</h1>}
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className={cn('w-full justify-start')}
                tooltip={state === 'collapsed' ? item.label : undefined}
              >
                <Link href={item.href}>
                  <item.icon className="w-4 h-4" />
                  {state === 'expanded' && <span>{item.label}</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarTrigger className={cn('hidden md:flex', state === 'expanded' ? 'ml-auto' : 'mx-auto')} />
      </SidebarFooter>
    </Sidebar>
  );
}
