export type User = {
    id: number;
    name: string;
    email: string;
    position: string | null;
    role: 'admin' | 'staff';
    is_admin: boolean;
    avatar?: string;
};

export type Auth = {
    user: User;
};
