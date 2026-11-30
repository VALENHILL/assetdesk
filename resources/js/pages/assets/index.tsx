import { Head, Link } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { EmptyRow, Table, Td, Th } from '@/components/data-table';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFilters } from '@/hooks/use-filters';
import type { Asset, Option, Paginated } from '@/types';

type Props = {
    assets: Paginated<Asset>;
    filters: { search: string; status: string; category: string };
    statusOptions: Option[];
    categoryOptions: Option[];
};

export default function AssetIndex({ assets, filters: initial, statusOptions, categoryOptions }: Props) {
    const { filters, setFilter } = useFilters('/assets', initial);

    return (
        <>
            <Head title="Inventaris Aset" />
            <PageBody>
                <PageHeader
                    title="Inventaris Aset"
                    description="Semua perangkat dan lisensi milik perusahaan beserta pemegangnya."
                    actions={
                        <Button asChild>
                            <Link href="/assets/create">
                                <Plus /> Tambah Aset
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
                    <div className="relative">
                        <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Cari tag, nama, merek atau nomor seri…"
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
                        aria-label="Filter kategori"
                        options={categoryOptions}
                        placeholder="Semua kategori"
                        value={filters.category}
                        onChange={(e) => setFilter('category', e.target.value)}
                    />
                </div>

                <Table>
                    <thead>
                        <tr>
                            <Th>Tag</Th>
                            <Th>Nama Aset</Th>
                            <Th>Kategori</Th>
                            <Th>Status</Th>
                            <Th>Pemegang</Th>
                            <Th>Lokasi</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {assets.data.length === 0 && <EmptyRow colSpan={6} message="Tidak ada aset yang cocok dengan filter." />}
                        {assets.data.map((asset) => (
                            <tr key={asset.id} className="hover:bg-muted/40">
                                <Td className="font-mono text-xs">
                                    <Link href={`/assets/${asset.id}`} className="hover:underline">
                                        {asset.asset_tag}
                                    </Link>
                                </Td>
                                <Td>
                                    <Link href={`/assets/${asset.id}`} className="font-medium hover:underline">
                                        {asset.name}
                                    </Link>
                                    {asset.serial_number && (
                                        <p className="text-xs text-muted-foreground">SN: {asset.serial_number}</p>
                                    )}
                                </Td>
                                <Td className="text-muted-foreground">{asset.category.label}</Td>
                                <Td>
                                    <StatusBadge option={asset.status} />
                                </Td>
                                <Td>{asset.holder?.name ?? <span className="text-muted-foreground">-</span>}</Td>
                                <Td className="text-muted-foreground">{asset.location ?? '-'}</Td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Pagination page={assets} />
            </PageBody>
        </>
    );
}

AssetIndex.layout = {
    breadcrumbs: [{ title: 'Inventaris Aset', href: '/assets' }],
};
