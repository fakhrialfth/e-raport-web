import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel></SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => {
                    const isActive = item.href === page.url;
                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: item.title }}
                                className={cn(
                                    // Text color
                                    isActive
                                        ? "text-white font-semibold"
                                        : "text-[#253074] hover:text-[#2d3a8c]",
                                    // Background
                                    isActive
                                        ? "bg-[var(--erapor-primary)] shadow-sm"
                                        : "hover:bg-[#f0f1f3]",
                                    // Icon styling
                                    "[&>svg]:size-5",
                                    "data-[active=true]:bg-[#2d3a8c] data-[active=true]:text-white data-[active=true]:shadow-sm",
                                )}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    className={cn(
                                        "flex items-center gap-3 w-full",
                                        isActive && "font-semibold"
                                    )}
                                >
                                    {item.icon && <item.icon />}
                                    <span className="truncate">{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
