import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeftRight, Pencil, Undo2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { ConfirmDelete } from '@/components/confirm-delete';
import { EmptyRow, Table, Td, Th } from '@/components/data-table';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import type { Asset, Option, Ticket } from '@/types';

type Assignment = {
    id: number;
    user: string;
    assigned_by: string | null;
    assigned_at: string;
    returned_at: string | null;
    notes: string | null;
    return_notes: string | null;
};

type Props = {
    asset: Asset;
    assignments: Assignment[];
    tickets: Ticket[];
    employees: Option[];
};

export default function AssetShow({ asset, assignments, tickets, employees }: Props) {
    const { errors } = usePage().props as { errors: Record<string, string> };

    return (
        <>
            <Head title={`${asset.asset_tag} · ${asset.name}`} />
            <PageBody>
                <PageHeader
                    title={asset.name}
                    description={`${asset.asset_tag} · ${asset.category.label}`}
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <Link href={`/assets/${asset.id}/edit`}>
                                    <Pencil /> Ubah
                                </Link>
                            </Button>
                            <ConfirmDelete
                                url={`/assets/${asset.id}`}
                                title={`Hapus aset ${asset.asset_tag}?`}
                                description="Riwayat serah terima aset ini juga akan terhapus. Tindakan ini tidak bisa dibatalkan."
                            />
                        </>
                    }
                />
                <InputError message={errors.asset} />

                <div className="grid gap-4 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                Detail Aset <StatusBadge option={asset.status} />
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                                <Detail label="Merek / Model">{[asset.brand, asset.model].filter(Boolean).join(' ') || '-'}</Detail>
                                <Detail label="Nomor Seri">{asset.serial_number ?? '-'}</Detail>
                                <Detail label="Lokasi">{asset.location ?? '-'}</Detail>
                                <Detail label="Tanggal Pembelian">{formatDate(asset.purchase_date)}</Detail>
                                <Detail label="Harga Pembelian">{formatCurrency(asset.purchase_cost)}</Detail>
                                <Detail label="Garansi Sampai">{formatDate(asset.warranty_until)}</Detail>
                                {asset.notes && (
                                    <div className="sm:col-span-2">
                                        <Detail label="Catatan">{asset.notes}</Detail>
                                    </div>
                                )}
                            </dl>
                        </CardContent>
                    </Card>

                    {asset.status.value === 'assigned' && asset.holder ? (
                        <ReturnCard asset={asset} />
                    ) : asset.status.value === 'available' ? (
                        <AssignCard asset={asset} employees={employees} />
                    ) : (
                        <Card>
                            <CardHeader>
                                <CardTitle>Serah Terima</CardTitle>
                                <CardDescription>
                                    Aset berstatus “{asset.status.label}”. Ubah status menjadi Tersedia untuk menyerahkannya ke karyawan.
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    )}
                </div>

                <section className="space-y-3">
                    <h2 className="font-semibold">Riwayat Serah Terima</h2>
                    <Table>
                        <thead>
                            <tr>
                                <Th>Pemegang</Th>
                                <Th>Diserahkan</Th>
                                <Th>Dikembalikan</Th>
                                <Th>Oleh</Th>
                                <Th>Catatan</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.length === 0 && <EmptyRow colSpan={5} message="Aset ini belum pernah diserahkan." />}
                            {assignments.map((a) => (
                                <tr key={a.id}>
                                    <Td className="font-medium">{a.user}</Td>
                                    <Td>{formatDateTime(a.assigned_at)}</Td>
                                    <Td>{a.returned_at ? formatDateTime(a.returned_at) : <StatusBadge option={{ value: 'assigned', label: 'Masih dipakai' }} />}</Td>
                                    <Td className="text-muted-foreground">{a.assigned_by ?? '-'}</Td>
                                    <Td className="text-muted-foreground">
                                        {a.notes}
                                        {a.return_notes && <span className="block">Kembali: {a.return_notes}</span>}
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </section>

                <section className="space-y-3">
                    <h2 className="font-semibold">Tiket Terkait</h2>
                    <Table>
                        <thead>
                            <tr>
                                <Th>Kode</Th>
                                <Th>Judul</Th>
                                <Th>Pelapor</Th>
                                <Th>Status</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.length === 0 && <EmptyRow colSpan={4} message="Belum ada tiket untuk aset ini." />}
                            {tickets.map((t) => (
                                <tr key={t.id}>
                                    <Td className="font-mono text-xs">
                                        <Link href={`/tickets/${t.id}`} className="hover:underline">
                                            {t.code}
                                        </Link>
                                    </Td>
                                    <Td>{t.title}</Td>
                                    <Td className="text-muted-foreground">{t.requester?.name}</Td>
                                    <Td>
                                        <StatusBadge option={t.status} />
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </section>
            </PageBody>
        </>
    );
}

function AssignCard({ asset, employees }: { asset: Asset; employees: Option[] }) {
    const form = useForm({ user_id: '', notes: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/assets/${asset.id}/assign`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ArrowLeftRight className="size-4" /> Serahkan Aset
                </CardTitle>
                <CardDescription>Catat serah terima aset ke karyawan.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="user_id">Karyawan</Label>
                        <NativeSelect
                            id="user_id"
                            options={employees}
                            placeholder="Pilih karyawan…"
                            value={form.data.user_id}
                            onChange={(e) => form.setData('user_id', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.user_id} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="notes">Catatan serah terima</Label>
                        <Textarea
                            id="notes"
                            placeholder="Kelengkapan: charger, tas, mouse…"
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                        />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Serahkan
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function ReturnCard({ asset }: { asset: Asset }) {
    const form = useForm({ return_notes: '', needs_maintenance: false });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/assets/${asset.id}/return`, { preserveScroll: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Sedang Dipakai</CardTitle>
                <CardDescription>
                    {asset.holder?.name}
                    {asset.holder?.department && ` · ${asset.holder.department}`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="return_notes">Kondisi saat dikembalikan</Label>
                        <Textarea
                            id="return_notes"
                            value={form.data.return_notes}
                            onChange={(e) => form.setData('return_notes', e.target.value)}
                        />
                        <InputError message={form.errors.return_notes} />
                    </div>
                    <div className="flex items-center gap-3">
                        <Checkbox
                            id="needs_maintenance"
                            checked={form.data.needs_maintenance}
                            onCheckedChange={(checked) => form.setData('needs_maintenance', checked === true)}
                        />
                        <Label htmlFor="needs_maintenance">Perlu perbaikan</Label>
                    </div>
                    <Button type="submit" variant="secondary" disabled={form.processing}>
                        <Undo2 /> Terima Pengembalian
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-medium">{children}</dd>
        </div>
    );
}

AssetShow.layout = {
    breadcrumbs: [
        { title: 'Inventaris Aset', href: '/assets' },
        { title: 'Detail Aset', href: '#' },
    ],
};
