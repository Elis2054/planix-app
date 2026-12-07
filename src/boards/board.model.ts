export interface Board {
    id: number;
    title: string;
    description: string | null;
    owner_id: number;
    created_at: Date;
}

export interface CreateBoardInput {
    title: string;
    description?: string;
    owner_id: number;
}
