import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Option, Ticket } from '@/types';

type Comment = {
    id: number;
    body: string;
    author: string;
    is_staff: boolean;
    created_at: string;
};

type Props = {
    ticket: Ticket;
    comments: Comment[];
    canManage: boolean;
    statusOptions: Option[];
    priorityOptions: Option[];
    technicianOptions: Option[];
};

export default function TicketShow({ ticket, comments, canManage, statusOptions, priorityOptions, technicianOptions }: Props) {
    return (
        <>
            <Head title={`${ticket.code} · ${ticket.title}`} />
            <PageBody>
                <PageHeader title={ticket.title} description={`${ticket.code} · dibuat ${formatDateTime(ticket.created_at)}`} />

                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="space-y-4 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Deskripsi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm whitespace-pre-line">{ticket.description}</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Diskusi ({comments.length})</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {comments.map((comment) => (
                                    <div
                                        key={comment.id}
                                        className={cn(
                                            'rounded-lg border p-3 text-sm',
                                            comment.is_staff && 'border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/40',
                                        )}
                                    >
                                        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                            <span className="font-medium text-foreground">
                                                {comment.author}
                                                {comment.is_staff && ' · Tim IT'}
                                            </span>
                                            <span title={formatDateTime(comment.created_at)}>{timeAgo(comment.created_at)}</span>
                                        </div>
                                        <p className="whitespace-pre-line">{comment.body}</p>
                                    </div>
                                ))}
                                <CommentForm ticketId={ticket.id} />
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="space-y-3 text-sm">
                                    <Info label="Status"><StatusBadge option={ticket.status} /></Info>
                                    <Info label="Prioritas"><StatusBadge option={ticket.priority} /></Info>
                                    <Info label="Kategori">{ticket.category.label}</Info>
                                    <Info label="Pelapor">
                                        {ticket.requester?.name}
                                        {ticket.requester?.department && (
                                            <span className="block text-xs text-muted-foreground">{ticket.requester.department}</span>
                                        )}
                                    </Info>
                                    <Info label="Teknisi">{ticket.assignee?.name ?? 'Belum ditugaskan'}</Info>
                                    <Info label="Aset">
                                        {ticket.asset ? (
                                            canManage ? (
                                                <Link href={`/assets/${ticket.asset.id}`} className="hover:underline">
                                                    {ticket.asset.asset_tag} · {ticket.asset.name}
                                                </Link>
                                            ) : (
                                                `${ticket.asset.asset_tag} · ${ticket.asset.name}`
                                            )
                                        ) : (
                                            '-'
                                        )}
                                    </Info>
                                    {ticket.resolved_at && <Info label="Diselesaikan">{formatDateTime(ticket.resolved_at)}</Info>}
                                </dl>
                            </CardContent>
                        </Card>

                        {canManage && (
                            <ManageCard
                                ticket={ticket}
                                statusOptions={statusOptions}
                                priorityOptions={priorityOptions}
                                technicianOptions={technicianOptions}
                            />
                        )}
                    </div>
                </div>
            </PageBody>
        </>
    );
}

function CommentForm({ ticketId }: { ticketId: number }) {
    const form = useForm({ body: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/tickets/${ticketId}/comments`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="grid gap-2">
            <Label htmlFor="body" className="sr-only">
                Tulis balasan
            </Label>
            <Textarea
                id="body"
                placeholder="Tulis balasan…"
                value={form.data.body}
                onChange={(e) => form.setData('body', e.target.value)}
                required
            />
            <InputError message={form.errors.body} />
            <div>
                <Button type="submit" size="sm" disabled={form.processing}>
                    Kirim
                </Button>
            </div>
        </form>
    );
}

function ManageCard({
    ticket,
    statusOptions,
    priorityOptions,
    technicianOptions,
}: {
    ticket: Ticket;
    statusOptions: Option[];
    priorityOptions: Option[];
    technicianOptions: Option[];
}) {
    const form = useForm({
        status: ticket.status.value,
        priority: ticket.priority.value,
        assignee_id: ticket.assignee ? String(ticket.assignee.id) : '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/tickets/${ticket.id}`, { preserveScroll: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Tindak Lanjut (Tim IT)</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="status">Status</Label>
                        <NativeSelect id="status" options={statusOptions} value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} />
                        <InputError message={form.errors.status} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="priority">Prioritas</Label>
                        <NativeSelect id="priority" options={priorityOptions} value={form.data.priority} onChange={(e) => form.setData('priority', e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="assignee_id">Teknisi</Label>
                        <NativeSelect
                            id="assignee_id"
                            options={technicianOptions}
                            placeholder="Belum ditugaskan"
                            value={form.data.assignee_id}
                            onChange={(e) => form.setData('assignee_id', e.target.value)}
                        />
                        <InputError message={form.errors.assignee_id} />
                    </div>
                    <Button type="submit" disabled={form.processing || !form.isDirty}>
                        Simpan
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}

TicketShow.layout = {
    breadcrumbs: [
        { title: 'Tiket Helpdesk', href: '/tickets' },
        { title: 'Detail Tiket', href: '#' },
    ],
};
