import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Boxes, FolderGit2, LayoutGrid, LifeBuoy, Laptop, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const commonItems: NavItem[] = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { title: 'Tiket Helpdesk', href: '/tickets', icon: LifeBuoy },
];

const staffItems: NavItem[] = [{ title: 'Aset Saya', href: '/my-assets', icon: Laptop }];

const adminItems: NavItem[] = [
    { title: 'Inventaris Aset', href: '/assets', icon: Boxes },
    { title: 'Karyawan', href: '/employees', icon: Users },
];

const footerNavItems: NavItem[] = [
    { title: 'Source Code', href: 'https://github.com/VALENHILL/assetdesk', icon: FolderGit2 },
    { title: 'Dokumentasi', href: 'https://github.com/VALENHILL/assetdesk#readme', icon: BookOpen },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const isAdmin = auth.user?.is_admin ?? false;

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
                <NavMain label="Menu" items={isAdmin ? commonItems : [...commonItems, ...staffItems]} />
                {isAdmin && <NavMain label="Administrasi IT" items={adminItems} />}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
