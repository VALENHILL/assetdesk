import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Minimal table primitives with consistent styling. */
export function Table({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">{children}</table>
        </div>
    );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
    return (
        <th
            className={cn(
                'border-b bg-muted/50 px-4 py-2.5 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase',
                className,
            )}
        >
            {children}
        </th>
    );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
    return <td className={cn('border-b px-4 py-3 align-middle', className)}>{children}</td>;
}

export function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-muted-foreground">
                {message}
            </td>
        </tr>
    );
}
