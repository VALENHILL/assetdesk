import { Head, Link, usePage } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { EmptyRow, Table, Td, Th } from '@/components/data-table';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFilters } from '@/hooks/use-filters';
import { timeAgo } from '@/lib/format';
import type { Option, Paginated, Ticket } from '@/types';

type Props = {
    tickets: Paginated<Ticket>;
    filters: { search: string; status: string; priority: string };
    statusOptions: Option[];
    priorityOptions: Option[];
};

export default function TicketIndex({ tickets, filters: initial, statusOptions, priorityOptions }: Props) {
    const { auth } = usePage().props;
    const { filters, setFilter } = useFilters('/tickets', initial);
    const isAdmin = auth.user.is_admin;

    return (
        <>
            <Head title="Tiket Helpdesk" />
            <PageBody>
                <PageHeader
                    title={isAdmin ? 'Antrean Helpdesk' : 'Tiket Saya'}
                    description={
                        isAdmin
                            ? 'Semua permintaan bantuan dari karyawan.'
                            : 'Laporkan kendala IT dan pantau progres penanganannya.'
                    }
                    actions={
                        <Button asChild>
                            <Link href="/tickets/create">
                                <Plus /> Buat Tiket
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
                    <div className="relative">
                        <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Cari kode atau judul tiket…"
                            value={filters.search}
                            onChange={(e) => setFilter('search', e.target.value)}
                        />
                    </div>
                    <NativeSelect
                        aria-label="Filter status"
                        options={statusOptions}
                        placeholder="Semua status"
                        value={filters.status}
                        onChange={(e) => setFilter('status', e.target.value)}
                    />
                    <NativeSelect
                        aria-label="Filter prioritas"
                        options={priorityOptions}
                        placeholder="Semua prioritas"
                        value={filters.priority}
                        onChange={(e) => setFilter('priority', e.target.value)}
                    />
                </div>

                <Table>
                    <thead>
                        <tr>
                            <Th>Kode</Th>
                            <Th>Judul</Th>
                            {isAdmin && <Th>Pelapor</Th>}
                            <Th>Prioritas</Th>
                            <Th>Status</Th>
                            <Th>Teknisi</Th>
                            <Th>Dibuat</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.data.length === 0 && (
                            <EmptyRow colSpan={isAdmin ? 7 : 6} message="Tidak ada tiket yang cocok dengan filter." />
                        )}
                        {tickets.data.map((ticket) => (
                            <tr key={ticket.id} className="hover:bg-muted/40">
                                <Td className="font-mono text-xs">
                                    <Link href={`/tickets/${ticket.id}`} className="hover:underline">
                                        {ticket.code}
                                    </Link>
                                </Td>
                                <Td>
                                    <Link href={`/tickets/${ticket.id}`} className="font-medium hover:underline">
                                        {ticket.title}
                                    </Link>
                                    <p className="text-xs text-muted-foreground">{ticket.category.label}</p>
                                </Td>
                                {isAdmin && <Td>{ticket.requester?.name}</Td>}
                                <Td>
                                    <StatusBadge option={ticket.priority} />
                                </Td>
                                <Td>
                                    <StatusBadge option={ticket.status} />
                                </Td>
                                <Td className="text-muted-foreground">{ticket.assignee?.name ?? 'Belum ditugaskan'}</Td>
                                <Td className="whitespace-nowrap text-muted-foreground">{timeAgo(ticket.created_at)}</Td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Pagination page={tickets} />
            </PageBody>
        </>
    );
}

TicketIndex.layout = {
    breadcrumbs: [{ title: 'Tiket Helpdesk', href: '/tickets' }],
};
