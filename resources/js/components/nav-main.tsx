import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const currentPath = page.url.split('?')[0];

    return (
        <SidebarGroup className="px-1 py-0">
            <SidebarGroupLabel className="sr-only">Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={item.url === currentPath}
                            className="h-[48px] flex-col justify-center gap-1 rounded-md px-1 text-[9px] text-white/75 data-[active=true]:bg-[#1769bd] data-[active=true]:text-white hover:bg-white/10 hover:text-white"
                        >
                            <Link href={item.url} prefetch className="items-center">
                                {item.icon && <item.icon className="size-[18px]" />}
                                <span className="truncate">{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
