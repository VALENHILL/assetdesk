import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { EmptyRow, Table, Td, Th } from '@/components/data-table';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Input } from '@/components/ui/input';
import { useFilters } from '@/hooks/use-filters';
import type { Option, Paginated } from '@/types';

type Employee = {
    id: number;
    name: string;
    email: string;
    position: string | null;
    department: string | null;
    role: Option;
    assets_count: number;
    active_tickets_count: number;
};

type Props = {
    employees: Paginated<Employee>;
    filters: { search: string; department: string };
    departmentOptions: Option[];
};

export default function EmployeeIndex({ employees, filters: initial, departmentOptions }: Props) {
    const { filters, setFilter } = useFilters('/employees', initial);

    return (
        <>
            <Head title="Karyawan" />
            <PageBody>
                <PageHeader title="Karyawan" description="Siapa memegang berapa aset, dan siapa yang sedang butuh bantuan." />

                <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
                    <div className="relative">
                        <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Cari nama atau email…"
                            value={filters.search}
                            onChange={(e) => setFilter('search', e.target.value)}
                        />
                    </div>
                    <NativeSelect
                        aria-label="Filter departemen"
                        options={departmentOptions}
                        placeholder="Semua departemen"
                        value={filters.department}
                        onChange={(e) => setFilter('department', e.target.value)}
                    />
                </div>

                <Table>
                    <thead>
                        <tr>
                            <Th>Nama</Th>
                            <Th>Departemen</Th>
                            <Th>Peran</Th>
                            <Th className="text-right">Aset Dipegang</Th>
                            <Th className="text-right">Tiket Aktif</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.data.length === 0 && <EmptyRow colSpan={5} message="Tidak ada karyawan yang cocok." />}
                        {employees.data.map((e) => (
                            <tr key={e.id} className="hover:bg-muted/40">
                                <Td>
                                    <p className="font-medium">{e.name}</p>
                                    <p className="text-xs text-muted-foreground">{e.email}</p>
                                </Td>
                                <Td>
                                    {e.department ?? '-'}
                                    {e.position && <p className="text-xs text-muted-foreground">{e.position}</p>}
                                </Td>
                                <Td>{e.role.label}</Td>
                                <Td className="text-right tabular-nums">{e.assets_count}</Td>
                                <Td className="text-right tabular-nums">{e.active_tickets_count}</Td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Pagination page={employees} />
            </PageBody>
        </>
    );
}

EmployeeIndex.layout = {
    breadcrumbs: [{ title: 'Karyawan', href: '/employees' }],
};
