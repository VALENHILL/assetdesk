import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

/**
 * Keeps list filters in local state and syncs them to the query string.
 * Text search is debounced so we don't fire a request on every keystroke.
 */
export function useFilters<T extends Record<string, string>>(url: string, initial: T) {
    const [filters, setFilters] = useState<T>(initial);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;

            return;
        }

        const timeout = setTimeout(() => {
            const query = Object.fromEntries(
                Object.entries(filters).filter(([, value]) => value !== ''),
            );

            router.get(url, query, { preserveState: true, preserveScroll: true, replace: true });
        }, 300);

        return () => clearTimeout(timeout);
    }, [filters, url]);

    const setFilter = (key: keyof T, value: string) =>
        setFilters((current) => ({ ...current, [key]: value }));

    return { filters, setFilter };
}
