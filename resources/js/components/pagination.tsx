import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) {
        return (
            <p className="text-sm text-muted-foreground">
                Total {page.total} data
            </p>
        );
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
                Menampilkan {page.from}–{page.to} dari {page.total} data
            </p>
            <nav className="flex flex-wrap gap-1">
                {page.links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo;', '‹')
                        .replace('&raquo;', '›')
                        .replace(/Previous|Sebelumnya/i, '')
                        .replace(/Next|Berikutnya/i, '')
                        .trim();

                    return link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={cn(
                                'min-w-9 rounded-md border px-3 py-1.5 text-center text-sm hover:bg-accent',
                                link.active && 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
                            )}
                        >
                            {label}
                        </Link>
                    ) : (
                        <span
                            key={index}
                            className="min-w-9 rounded-md border px-3 py-1.5 text-center text-sm text-muted-foreground opacity-50"
                        >
                            {label}
                        </span>
                    );
                })}
            </nav>
        </div>
    );
}
