// Repositorio: el ÚNICO lugar donde se escribe SQL para la entidad "cards".
// Regla de seguridad (H10.4 y H11.3): toda consulta es parametrizada ($1, $2...).
// Nunca concatenes texto del usuario dentro del SQL: eso abre la puerta a la inyección SQL.
import type { Pool } from '../shared/db.ts';
import type { Card, CardInput } from './card.model.ts';

type CardRow = {
  id: number;
  title: string;
  done: boolean;
  created_at: Date;
};

const COLUMNS = 'id, title, done, created_at';

function toCard(row: CardRow): Card {
  return { id: row.id, title: row.title, done: row.done, createdAt: row.created_at.toISOString() };
}

export function createCardRepository(pool: Pool) {
  return {
    async list(): Promise<Card[]> {
      const { rows } = await pool.query<CardRow>(
        `SELECT ${COLUMNS} FROM tasks ORDER BY created_at DESC, id DESC LIMIT 500`,

      );
      return rows.map(toCard);
    },

    async findById(id: number): Promise<Card | null> {
      const { rows } = await pool.query<CardRow>(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
      const row = rows[0];
      return row ? toCard(row) : null;
    },

    async create(input: CardInput): Promise<Card> {
      const { rows } = await pool.query<CardRow>(
        `INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING ${COLUMNS}`,
        [input.title, input.done],
      );
      return toCard(rows[0]!);
    },

    async update(id: number, input: CardInput): Promise<Card | null> {
      const { rows } = await pool.query<CardRow>(
        `UPDATE tasks SET title = $2, done = $3 WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, input.title, input.done],
      );
      const row = rows[0];
      return row ? toCard(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}
export type CardRepository = ReturnType<typeof createCardRepository>;
