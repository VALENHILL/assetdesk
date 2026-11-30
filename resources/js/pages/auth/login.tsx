import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

const demoAccounts = [
    { role: 'IT Manager (admin)', email: 'admin@assetdesk.test' },
    { role: 'Karyawan', email: 'staff@assetdesk.test' },
];

export default function Login() {
    return (
        <>
            <Head title="Masuk" />

            <Form
                action="/login"
                method="post"
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="nama@perusahaan.com"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Password"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center space-x-3">
                            <Checkbox id="remember" name="remember" tabIndex={3} />
                            <Label htmlFor="remember">Ingat saya</Label>
                        </div>

                        <Button
                            type="submit"
                            className="mt-2 w-full"
                            tabIndex={4}
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            Masuk
                        </Button>
                    </div>
                )}
            </Form>

            <div className="rounded-lg border border-dashed p-4 text-sm">
                <p className="mb-2 font-medium">Akun demo (password: <code>password</code>)</p>
                <ul className="space-y-1 text-muted-foreground">
                    {demoAccounts.map((account) => (
                        <li key={account.email}>
                            <span className="text-foreground">{account.role}:</span>{' '}
                            <code>{account.email}</code>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

Login.layout = {
    title: 'Masuk ke AssetDesk',
    description: 'Sistem inventaris aset IT & helpdesk',
};
