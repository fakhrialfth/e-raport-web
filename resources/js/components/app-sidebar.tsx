import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type Auth } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid, PackageSearch, School, IdCard, PersonStanding, Presentation, ClipboardList, BookOpenCheck, FileText, Eye, Calendar, Users, Shield, MessageSquare, TrendingUp, GraduationCap } from 'lucide-react';
import AppLogo from './app-logo';

// All navigation items
const allNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Identitas Sekolah',
        href: '/school-profile',
        icon: School,
        roles: ['admin'], // Admin only
    },
    {
        title: 'Identitas Guru',
        href: '/teachers',
        icon: IdCard,
        roles: ['admin'], // Admin only
    },
    {
        title: 'Data Kelas',
        href: '/class-room',
        icon: Presentation,
        roles: ['admin'], // Admin only
    },
    {
        title: 'Identitas Siswa',
        href: '/students',
        icon: PersonStanding,
        roles: ['admin'], // Admin only
    },
    {
        title: 'Input CP',
        href: '/capaian-pembelajaran',
        icon: ClipboardList,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Input Nilai Siswa',
        href: '/nilai-siswa',
        icon: BookOpenCheck,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Catatan Siswa',
        href: '/catatan-siswa',
        icon: MessageSquare,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Data Kehadiran',
        href: '/attendance',
        icon: Calendar,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Cetak Rapor',
        href: '/raport',
        icon: FileText,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Kenaikan Kelas',
        href: '/kenaikan-kelas',
        icon: TrendingUp,
        roles: ['admin', 'guru'], // Both roles can access
    },
    {
        title: 'Daftar Alumni',
        href: '/alumni',
        icon: GraduationCap,
        roles: ['admin', 'guru'], // Both roles can access
    },
    // {
    //     title: 'Manajemen Akun',
    //     href: '/user-management',
    //     icon: Users,
    //     roles: ['admin'], // Admin only
    // },
    // {
    //     title: 'Products',
    //     href: '/products',
    //     icon: PackageSearch,
    //     roles: ['admin'], // Admin only
    // },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { auth } = usePage().props as { auth?: Auth };
    const userRole = auth?.user?.role || 'guru'; // Default to guru for safety

    // Filter navigation items based on user role
    const filteredNavItems = allNavItems.filter(item =>
        !item.roles || item.roles.includes(userRole)
    );

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className='hover:bg-transparent'>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
