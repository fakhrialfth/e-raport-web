import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid, PackageSearch, School, IdCard, PersonStanding, Presentation, ClipboardList, BookOpenCheck, FileText, Eye, Calendar } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Identitas Sekolah',
        href: '/school-profile',
        icon: School,
    },
    {
        title: 'Identitas Guru',
        href: '/teachers',
        icon: IdCard,
    },
    {
        title: 'Data Kelas',
        href: '/class-room',
        icon: Presentation,
    },
    {
        title: 'Identitas siswa',
        href: '/students',
        icon: PersonStanding,
    },
    {
        title: 'Input CP',
        href: '/capaian-pembelajaran',
        icon: ClipboardList,
    },
    {
        title: 'Input Nilai Siswa',
        href: '/nilai-siswa',
        icon: BookOpenCheck,
    },
    {
        title: 'Data Kehadiran',
        href: '/attendance',
        icon: Calendar,
    },
    {
        title: 'Cetak Raport',
        href: '/raport',
        icon: FileText,
    },
    {
        title: 'Preview PDF',
        href: '/preview-pdf',
        icon: Eye,
    },
    // {
    //     title: 'Products',
    //     href: '/products',
    //     icon: PackageSearch,
    // },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
