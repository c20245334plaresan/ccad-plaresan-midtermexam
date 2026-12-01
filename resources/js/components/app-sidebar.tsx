import { NavMain } from '@/components/nav-main';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BarChart3, CalendarDays, CircleDollarSign, House, LogOut, Settings, Ship } from 'lucide-react';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        url: '/dashboard',
        icon: House,
    },
    {
        title: 'Vessels',
        url: '/vessel-dockings',
        icon: Ship,
    },
    {
        title: 'Dockings',
        url: '/vessel-dockings',
        icon: CalendarDays,
    },
    {
        title: 'Berth Slots',
        url: '/berth-slots',
        icon: Ship,
    },
    {
        title: 'Payments',
        url: '/payments',
        icon: CircleDollarSign,
    },
    {
        title: 'Reports',
        url: '/dashboard',
        icon: BarChart3,
    },
    {
        title: 'Settings',
        url: '/settings/profile',
        icon: Settings,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="none" variant="sidebar" className="border-r-0 bg-[#10243b] text-white">
            <SidebarHeader className="h-[58px] justify-center border-b border-white/10 px-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="h-auto justify-center p-0 hover:bg-transparent">
                            <Link href="/dashboard" prefetch className="flex flex-col items-center gap-0">
                                <span className="text-[12px] font-bold leading-tight text-white">Port Authority</span>
                                <span className="text-[8px] text-white/65">Docking System</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-0 py-2">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="border-t border-white/10 p-1.5">
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex h-10 w-full flex-col items-center justify-center gap-0.5 rounded-md text-[9px] text-white/80 hover:bg-white/10"
                >
                    <LogOut className="size-4" />
                    Logout
                </Link>
            </SidebarFooter>
        </Sidebar>
    );
}
