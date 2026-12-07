export interface BoardList {
    id: number;
    board_id: number;
    title: string;
    position: number;
}

export interface CreateListInput {
    board_id: number;
    title: string;
    position: number;
}
