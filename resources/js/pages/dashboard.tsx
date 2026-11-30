import { Head, Link, usePage } from '@inertiajs/react';
import { AlertTriangle, Boxes, CheckCircle2, Clock, Laptop, LifeBuoy, Plus, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageBody, PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, timeAgo } from '@/lib/format';
import type { Asset, Ticket } from '@/types';

type AdminProps = {
    isAdmin: true;
    stats: {
        total_assets: number;
        assets_assigned: number;
        assets_available: number;
        assets_maintenance: number;
        tickets_open: number;
        tickets_in_progress: number;
        tickets_resolved_this_month: number;
        avg_resolution_hours: number | null;
    };
    assetsByCategory: { label: string; total: number }[];
    activeTicketsByPriority: { value: string; label: string; total: number }[];
    warrantyExpiring: Asset[];
    recentTickets: Ticket[];
};

type StaffProps = {
    isAdmin: false;
    stats: {
        my_assets: number;
        my_active_tickets: number;
        my_resolved_tickets: number;
    };
    recentTickets: Ticket[];
};

type Props = AdminProps | StaffProps;

export default function Dashboard(props: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Dashboard" />
            <PageBody>
                <PageHeader
                    title={`Halo, ${auth.user.name.split(' ')[0]} 👋`}
                    description={
                        props.isAdmin
                            ? 'Ringkasan inventaris aset dan antrean helpdesk hari ini.'
                            : 'Ringkasan aset yang Anda pegang dan tiket bantuan Anda.'
                    }
                    actions={
                        <Button asChild>
                            <Link href="/tickets/create">
                                <Plus /> Buat Tiket
                            </Link>
                        </Button>
                    }
                />

                {props.isAdmin ? <AdminDashboard {...props} /> : <StaffDashboard {...props} />}

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Tiket Terbaru</CardTitle>
                        <Link href="/tickets" className="text-sm text-muted-foreground hover:underline">
                            Lihat semua
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <TicketList tickets={props.recentTickets} />
                    </CardContent>
                </Card>
            </PageBody>
        </>
    );
}

function AdminDashboard({ stats, assetsByCategory, activeTicketsByPriority, warrantyExpiring }: AdminProps) {
    const utilisation = stats.total_assets
        ? Math.round((stats.assets_assigned / stats.total_assets) * 100)
        : 0;
    const maxCategory = Math.max(1, ...assetsByCategory.map((c) => c.total));

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Boxes} label="Total Aset" value={stats.total_assets} hint={`${utilisation}% sedang dipakai`} />
                <StatCard icon={CheckCircle2} label="Aset Tersedia" value={stats.assets_available} hint={`${stats.assets_maintenance} dalam perbaikan`} />
                <StatCard icon={LifeBuoy} label="Tiket Aktif" value={stats.tickets_open + stats.tickets_in_progress} hint={`${stats.tickets_open} baru · ${stats.tickets_in_progress} dikerjakan`} />
                <StatCard
                    icon={Clock}
                    label="Rata-rata Penyelesaian"
                    value={stats.avg_resolution_hours === null ? '-' : `${stats.avg_resolution_hours} jam`}
                    hint={`${stats.tickets_resolved_this_month} tiket selesai bulan ini`}
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Aset per Kategori</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {assetsByCategory.map((category) => (
                            <div key={category.label} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-3 text-sm">
                                <span className="truncate text-muted-foreground">{category.label}</span>
                                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full rounded-full bg-primary"
                                        style={{ width: `${(category.total / maxCategory) * 100}%` }}
                                    />
                                </div>
                                <span className="text-right font-medium tabular-nums">{category.total}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Tiket Aktif per Prioritas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {activeTicketsByPriority.map((priority) => (
                            <Link
                                key={priority.value}
                                href={`/tickets?priority=${priority.value}`}
                                className="flex items-center justify-between rounded-md px-1 py-1 hover:bg-accent"
                            >
                                <StatusBadge option={priority} />
                                <span className="font-medium tabular-nums">{priority.total}</span>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {warrantyExpiring.length > 0 && (
                <Card className="border-amber-300 dark:border-amber-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="size-4 text-amber-600" />
                            Garansi Segera Berakhir (60 hari)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="divide-y">
                        {warrantyExpiring.map((asset) => (
                            <Link
                                key={asset.id}
                                href={`/assets/${asset.id}`}
                                className="flex items-center justify-between py-2 text-sm hover:underline"
                            >
                                <span>
                                    <span className="font-mono text-muted-foreground">{asset.asset_tag}</span> · {asset.name}
                                </span>
                                <span className="text-muted-foreground">{formatDate(asset.warranty_until)}</span>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
            )}
        </>
    );
}

function StaffDashboard({ stats }: StaffProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={Laptop} label="Aset yang Saya Pegang" value={stats.my_assets} hint="Lihat di menu Aset Saya" />
            <StatCard icon={Wrench} label="Tiket Aktif" value={stats.my_active_tickets} hint="Sedang ditangani tim IT" />
            <StatCard icon={CheckCircle2} label="Tiket Selesai" value={stats.my_resolved_tickets} hint="Sepanjang waktu" />
        </div>
    );
}

function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: number | string; hint: string }) {
    return (
        <Card className="gap-2">
            <CardHeader className="flex flex-row items-center justify-between pb-0">
                <span className="text-sm text-muted-foreground">{label}</span>
                <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-semibold tabular-nums">{value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            </CardContent>
        </Card>
    );
}

function TicketList({ tickets }: { tickets: Ticket[] }) {
    if (tickets.length === 0) {
        return <p className="py-6 text-center text-sm text-muted-foreground">Belum ada tiket.</p>;
    }

    return (
        <div className="divide-y">
            {tickets.map((ticket) => (
                <Link
                    key={ticket.id}
                    href={`/tickets/${ticket.id}`}
                    className="flex flex-col gap-1 py-3 hover:bg-accent/40 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                >
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                            <span className="font-mono text-muted-foreground">{ticket.code}</span> · {ticket.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {ticket.requester?.name} · {timeAgo(ticket.created_at)}
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <StatusBadge option={ticket.priority} />
                        <StatusBadge option={ticket.status} />
                    </div>
                </Link>
            ))}
        </div>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
