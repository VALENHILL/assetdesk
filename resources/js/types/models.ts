export type Option = {
    value: string;
    label: string;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type UserSummary = {
    id: number;
    name: string;
    email: string;
    position: string | null;
    department?: string | null;
};

export type Asset = {
    id: number;
    asset_tag: string;
    name: string;
    category: Option;
    status: Option;
    brand: string | null;
    model: string | null;
    serial_number: string | null;
    purchase_date: string | null;
    purchase_cost: string | null;
    warranty_until: string | null;
    location: string | null;
    notes: string | null;
    holder?: UserSummary | null;
};

export type Ticket = {
    id: number;
    code: string;
    title: string;
    description: string;
    category: Option;
    priority: Option;
    status: Option;
    created_at: string;
    resolved_at: string | null;
    requester?: UserSummary;
    assignee?: UserSummary | null;
    asset?: { id: number; asset_tag: string; name: string } | null;
};
