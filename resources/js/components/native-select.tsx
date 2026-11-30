import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

type Props = Omit<React.ComponentProps<'select'>, 'children'> & {
    options: Option[];
    placeholder?: string;
};

/**
 * A styled native <select>. Native selects are accessible, work on mobile
 * and submit with plain forms, which is all an internal tool needs.
 */
export function NativeSelect({ options, placeholder, className, ...props }: Props) {
    return (
        <select
            className={cn(
                'flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow]',
                'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
                'aria-invalid:border-destructive dark:bg-input/30',
                className,
            )}
            {...props}
        >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}
