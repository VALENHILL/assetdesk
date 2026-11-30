import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { Asset, Option } from '@/types';

type Props = {
    asset?: Asset;
    categoryOptions: Option[];
    statusOptions: Option[];
};

export default function AssetForm({ asset, categoryOptions, statusOptions }: Props) {
    const isEdit = asset !== undefined;
    const isAssigned = asset?.status.value === 'assigned';

    const form = useForm({
        name: asset?.name ?? '',
        category: asset?.category.value ?? 'laptop',
        brand: asset?.brand ?? '',
        model: asset?.model ?? '',
        serial_number: asset?.serial_number ?? '',
        status: isAssigned ? 'available' : (asset?.status.value ?? 'available'),
        purchase_date: asset?.purchase_date ?? '',
        purchase_cost: asset?.purchase_cost ?? '',
        warranty_until: asset?.warranty_until ?? '',
        location: asset?.location ?? '',
        notes: asset?.notes ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (isEdit) {
            form.put(`/assets/${asset.id}`);
        } else {
            form.post('/assets');
        }
    };

    return (
        <>
            <Head title={isEdit ? `Ubah ${asset.asset_tag}` : 'Tambah Aset'} />
            <PageBody>
                <PageHeader
                    title={isEdit ? `Ubah Aset ${asset.asset_tag}` : 'Tambah Aset Baru'}
                    description={isEdit ? asset.name : 'Tag aset dibuat otomatis setelah disimpan.'}
                />

                <Card className="max-w-3xl">
                    <CardContent>
                        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
                            <Field id="name" label="Nama aset" error={form.errors.name} className="sm:col-span-2">
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="mis. Lenovo ThinkPad E14"
                                    required
                                />
                            </Field>

                            <Field id="category" label="Kategori" error={form.errors.category}>
                                <NativeSelect
                                    id="category"
                                    options={categoryOptions}
                                    value={form.data.category}
                                    onChange={(e) => form.setData('category', e.target.value)}
                                />
                            </Field>

                            <Field
                                id="status"
                                label="Status"
                                error={form.errors.status}
                                hint={isAssigned ? 'Status aset yang sedang dipakai diatur lewat menu serah terima.' : undefined}
                            >
                                <NativeSelect
                                    id="status"
                                    options={statusOptions}
                                    value={form.data.status}
                                    disabled={isAssigned}
                                    onChange={(e) => form.setData('status', e.target.value)}
                                />
                            </Field>

                            <Field id="brand" label="Merek" error={form.errors.brand}>
                                <Input id="brand" value={form.data.brand} onChange={(e) => form.setData('brand', e.target.value)} />
                            </Field>

                            <Field id="model" label="Model" error={form.errors.model}>
                                <Input id="model" value={form.data.model} onChange={(e) => form.setData('model', e.target.value)} />
                            </Field>

                            <Field id="serial_number" label="Nomor seri" error={form.errors.serial_number}>
                                <Input
                                    id="serial_number"
                                    value={form.data.serial_number}
                                    onChange={(e) => form.setData('serial_number', e.target.value)}
                                />
                            </Field>

                            <Field id="location" label="Lokasi" error={form.errors.location}>
                                <Input
                                    id="location"
                                    value={form.data.location}
                                    onChange={(e) => form.setData('location', e.target.value)}
                                    placeholder="mis. Kantor Pusat - Lt. 2"
                                />
                            </Field>

                            <Field id="purchase_date" label="Tanggal pembelian" error={form.errors.purchase_date}>
                                <Input
                                    id="purchase_date"
                                    type="date"
                                    value={form.data.purchase_date}
                                    onChange={(e) => form.setData('purchase_date', e.target.value)}
                                />
                            </Field>

                            <Field id="purchase_cost" label="Harga pembelian (Rp)" error={form.errors.purchase_cost}>
                                <Input
                                    id="purchase_cost"
                                    type="number"
                                    min={0}
                                    step="1000"
                                    value={form.data.purchase_cost}
                                    onChange={(e) => form.setData('purchase_cost', e.target.value)}
                                />
                            </Field>

                            <Field id="warranty_until" label="Garansi sampai" error={form.errors.warranty_until}>
                                <Input
                                    id="warranty_until"
                                    type="date"
                                    value={form.data.warranty_until}
                                    onChange={(e) => form.setData('warranty_until', e.target.value)}
                                />
                            </Field>

                            <Field id="notes" label="Catatan" error={form.errors.notes} className="sm:col-span-2">
                                <Textarea id="notes" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                            </Field>

                            <div className="flex gap-2 sm:col-span-2">
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing && <Spinner />}
                                    {isEdit ? 'Simpan Perubahan' : 'Simpan Aset'}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={isEdit ? `/assets/${asset.id}` : '/assets'}>Batal</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </PageBody>
        </>
    );
}

function Field({
    id,
    label,
    error,
    hint,
    className,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={`grid gap-2 ${className ?? ''}`}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

AssetForm.layout = {
    breadcrumbs: [
        { title: 'Inventaris Aset', href: '/assets' },
        { title: 'Form Aset', href: '#' },
    ],
};
