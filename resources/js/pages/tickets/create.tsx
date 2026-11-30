import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { PageBody, PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { Option } from '@/types';

type Props = {
    categoryOptions: Option[];
    priorityOptions: Option[];
    assetOptions: Option[];
};

export default function TicketCreate({ categoryOptions, priorityOptions, assetOptions }: Props) {
    const form = useForm({
        title: '',
        description: '',
        category: 'hardware',
        priority: 'medium',
        asset_id: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/tickets');
    };

    return (
        <>
            <Head title="Buat Tiket" />
            <PageBody>
                <PageHeader
                    title="Buat Tiket Bantuan"
                    description="Jelaskan kendala Anda sejelas mungkin agar tim IT bisa cepat membantu."
                />

                <Card className="max-w-2xl">
                    <CardContent>
                        <form onSubmit={submit} className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Judul</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    placeholder="mis. Laptop tidak bisa terhubung ke Wi-Fi"
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="category">Kategori</Label>
                                    <NativeSelect
                                        id="category"
                                        options={categoryOptions}
                                        value={form.data.category}
                                        onChange={(e) => form.setData('category', e.target.value)}
                                    />
                                    <InputError message={form.errors.category} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="priority">Prioritas</Label>
                                    <NativeSelect
                                        id="priority"
                                        options={priorityOptions}
                                        value={form.data.priority}
                                        onChange={(e) => form.setData('priority', e.target.value)}
                                    />
                                    <InputError message={form.errors.priority} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="asset_id">Aset terkait (opsional)</Label>
                                <NativeSelect
                                    id="asset_id"
                                    options={assetOptions}
                                    placeholder="Tidak terkait aset tertentu"
                                    value={form.data.asset_id}
                                    onChange={(e) => form.setData('asset_id', e.target.value)}
                                />
                                <InputError message={form.errors.asset_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Textarea
                                    id="description"
                                    rows={6}
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    placeholder="Apa yang terjadi? Sejak kapan? Pesan error yang muncul?"
                                    required
                                />
                                <InputError message={form.errors.description} />
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing && <Spinner />}
                                    Kirim Tiket
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/tickets">Batal</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </PageBody>
        </>
    );
}

TicketCreate.layout = {
    breadcrumbs: [
        { title: 'Tiket Helpdesk', href: '/tickets' },
        { title: 'Buat Tiket', href: '/tickets/create' },
    ],
};
