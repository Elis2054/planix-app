import type { Pool } from '../shared/db.ts';
import type { Card, CardInput, CardPriority } from './card.model.ts';

type CardRow = {
  id: number;
  list_id: number;
  title: string;
  description: string | null;
  priority: CardPriority;
  position: number;
  done: boolean;
  created_at: Date;
};

const COLUMNS = 'id, list_id, title, description, priority, position, done, created_at';

function toCard(row: CardRow): Card {
  return {
    id: row.id,
    listId: row.list_id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    position: row.position,
    done: row.done,
    createdAt: row.created_at.toISOString(),
  };
}

async function ensureDefaultListId(pool: Pool): Promise<number> {
  const existing = await pool.query<{ id: number }>('SELECT id FROM lists ORDER BY id ASC LIMIT 1');
  if (existing.rows[0]) return existing.rows[0].id;

  const user = await pool.query<{ id: number }>(
    `INSERT INTO users (name, email) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    ['Usuario Planix', 'default@planix.app'],
  );
  const board = await pool.query<{ id: number }>(
    'INSERT INTO boards (owner_id, title) VALUES ($1, $2) RETURNING id',
    [user.rows[0]!.id, 'Tablero Principal'],
  );
  const list = await pool.query<{ id: number }>(
    'INSERT INTO lists (board_id, title, position) VALUES ($1, $2, $3) RETURNING id',
    [board.rows[0]!.id, 'Por hacer', 0],
  );
  return list.rows[0]!.id;
}

export function createCardRepository(pool: Pool) {
  return {
    async list(): Promise<Card[]> {
      const { rows } = await pool.query<CardRow>(
        `SELECT ${COLUMNS} FROM cards ORDER BY position ASC, created_at DESC, id DESC LIMIT 500`,
      );
      return rows.map(toCard);
    },

    async findById(id: number): Promise<Card | null> {
      const { rows } = await pool.query<CardRow>(`SELECT ${COLUMNS} FROM cards WHERE id = $1`, [id]);
      const row = rows[0];
      return row ? toCard(row) : null;
    },

    async create(input: CardInput): Promise<Card> {
      const listId = input.listId ?? (await ensureDefaultListId(pool));
      const { rows } = await pool.query<CardRow>(
        `INSERT INTO cards (list_id, title, description, priority, position, done)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
        [listId, input.title, input.description ?? null, input.priority ?? 'media', input.position ?? 0, input.done ?? false],
      );
      return toCard(rows[0]!);
    },

    async update(id: number, input: CardInput): Promise<Card | null> {
      const { rows } = await pool.query<CardRow>(
        `UPDATE cards
         SET title = $2, description = $3, priority = $4, position = $5, done = $6,
             list_id = COALESCE($7, list_id)
         WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, input.title, input.description ?? null, input.priority ?? 'media', input.position ?? 0, input.done ?? false, input.listId ?? null],
      );
      const row = rows[0];
      return row ? toCard(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM cards WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type CardRepository = ReturnType<typeof createCardRepository>;
