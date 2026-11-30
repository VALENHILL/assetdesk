import { Head, Link } from '@inertiajs/react';
import { Laptop, LifeBuoy } from 'lucide-react';
import { EmptyRow, Table, Td, Th } from '@/components/data-table';
import { PageBody, PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/format';
import type { Asset } from '@/types';

type Props = {
    assets: (Asset & { assigned_at: string | null })[];
    history: { id: number; asset: string; assigned_at: string; returned_at: string | null }[];
};

export default function MyAssets({ assets, history }: Props) {
    return (
        <>
            <Head title="Aset Saya" />
            <PageBody>
                <PageHeader
                    title="Aset Saya"
                    description="Perangkat dan lisensi perusahaan yang saat ini menjadi tanggung jawab Anda."
                />

                {assets.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Anda belum memegang aset perusahaan.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {assets.map((asset) => (
                            <Card key={asset.id}>
                                <CardHeader>
                                    <CardTitle className="flex items-start gap-3">
                                        <Laptop className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                                        <span>
                                            {asset.name}
                                            <span className="block font-mono text-xs font-normal text-muted-foreground">
                                                {asset.asset_tag}
                                            </span>
                                        </span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <dl className="grid grid-cols-2 gap-2">
                                        <dt className="text-muted-foreground">Kategori</dt>
                                        <dd>{asset.category.label}</dd>
                                        <dt className="text-muted-foreground">No. Seri</dt>
                                        <dd>{asset.serial_number ?? '-'}</dd>
                                        <dt className="text-muted-foreground">Diterima</dt>
                                        <dd>{formatDate(asset.assigned_at)}</dd>
                                        <dt className="text-muted-foreground">Garansi</dt>
                                        <dd>{formatDate(asset.warranty_until)}</dd>
                                    </dl>
                                    <Button variant="outline" size="sm" asChild className="w-full">
                                        <Link href="/tickets/create">
                                            <LifeBuoy /> Laporkan Masalah
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <section className="space-y-3">
                    <h2 className="font-semibold">Riwayat Aset yang Sudah Dikembalikan</h2>
                    <Table>
                        <thead>
                            <tr>
                                <Th>Aset</Th>
                                <Th>Diterima</Th>
                                <Th>Dikembalikan</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.length === 0 && <EmptyRow colSpan={3} message="Belum ada riwayat." />}
                            {history.map((h) => (
                                <tr key={h.id}>
                                    <Td>{h.asset}</Td>
                                    <Td>{formatDate(h.assigned_at)}</Td>
                                    <Td>{formatDate(h.returned_at)}</Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </section>
            </PageBody>
        </>
    );
}

MyAssets.layout = {
    breadcrumbs: [{ title: 'Aset Saya', href: '/my-assets' }],
};
