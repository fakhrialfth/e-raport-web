import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();

    // Check if the current page belongs to a navigation item
    const isItemActive = (item: NavItem): boolean => {
        const currentUrl = page.url;
        const itemHref = item.href;

        // Exact match
        if (currentUrl === itemHref) {
            return true;
        }

        // Check if current URL starts with item href (for subpages)
        if (currentUrl.startsWith(itemHref + '/')) {
            return true;
        }

        // Special handling for students with query parameters
        if (itemHref === '/students' && currentUrl.startsWith('/students')) {
            return true;
        }

        // Special handling for capaian-pembelajaran with query parameters
        if (itemHref === '/capaian-pembelajaran' && currentUrl.startsWith('/capaian-pembelajaran')) {
            return true;
        }

        // Special handling for nilai-siswa with query parameters
        if (itemHref === '/nilai-siswa' && currentUrl.startsWith('/nilai-siswa')) {
            return true;
        }

        // Special handling for attendance with query parameters
        if (itemHref === '/attendance' && currentUrl.startsWith('/attendance')) {
            return true;
        }

        // Special handling for raport with query parameters
        if (itemHref === '/raport' && currentUrl.startsWith('/raport')) {
            return true;
        }

        // Special handling for catatan-siswa with query parameters
        if (itemHref === '/catatan-siswa' && currentUrl.startsWith('/catatan-siswa')) {
            return true;
        }

        return false;
    };

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel></SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => {
                    const isActive = isItemActive(item);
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
