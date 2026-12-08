// Datos de prueba (historia H10.3). Ejecuta: npm run seed
//
// Genera 10.000 registros distribuidos en las 6 tablas de Planix respetando
// el orden de las llaves foráneas (users -> boards -> lists -> labels -> cards -> card_labels).
// El script es reproducible: limpia los datos anteriores y reinicia secuencias.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_USERS = 50;
const TOTAL_BOARDS = 100;
const TOTAL_LISTS = 300;
const TOTAL_LABELS = 10;
const TOTAL_CARDS = 7_540;
const TOTAL_CARD_LABELS = 2_000;
const TOTAL_REGISTROS =
  TOTAL_USERS + TOTAL_BOARDS + TOTAL_LISTS + TOTAL_LABELS + TOTAL_CARDS + TOTAL_CARD_LABELS;

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  // Limpia todas las tablas y reinicia IDs para que el script sea 100% reproducible
  await client.query(
    'TRUNCATE users, boards, lists, cards, labels, card_labels RESTART IDENTITY CASCADE',
  );

  // 1. Usuarios (tabla padre)
  await client.query(
    `INSERT INTO users (name, email, created_at)
     SELECT 'Usuario Planix ' || n,
            'usuario' || n || '@planix.app',
            now() - (n || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_USERS],
  );

  // 2. Tableros (dependen de users)
  await client.query(
    `INSERT INTO boards (owner_id, title, created_at)
     SELECT ((n - 1) % $2::int) + 1,
            'Tablero Proyecto ' || n,
            now() - (n || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_BOARDS, TOTAL_USERS],
  );

  // 3. Listas (dependen de boards)
  await client.query(
    `INSERT INTO lists (board_id, title, position)
     SELECT ((n - 1) % $2::int) + 1,
            CASE (n % 3)
              WHEN 1 THEN 'Por hacer'
              WHEN 2 THEN 'En progreso'
              ELSE 'Completado'
            END,
            (n - 1) % 3
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_LISTS, TOTAL_BOARDS],
  );

  // 4. Etiquetas (tabla independiente para relación N:M)
  await client.query(
    `INSERT INTO labels (name, color)
     SELECT 'Etiqueta ' || n,
            (ARRAY['#EF4444','#F59E0B','#10B981','#3B82F6','#8B5CF6','#EC4899','#14B8A6','#F97316','#6366F1','#84CC16'])[n]
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_LABELS],
  );

  // 5. Tarjetas (dependen de lists)
  await client.query(
    `INSERT INTO cards (list_id, title, description, priority, position, done, created_at)
     SELECT ((n - 1) % $2::int) + 1,
            'Tarjeta de trabajo #' || n,
            'Descripción detallada de la tarjeta ' || n || ' en Planix',
            (ARRAY['alta', 'media', 'baja'])[(n % 3) + 1],
            (n - 1) % 25,
            n % 4 = 0,
            now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_CARDS, TOTAL_LISTS],
  );

  // 6. Tabla intermedia card_labels (relación muchos a muchos N:M entre cards y labels)
  await client.query(
    `INSERT INTO card_labels (card_id, label_id)
     SELECT ((n - 1) % $2::int) + 1,
            ((n - 1) % $3::int) + 1
     FROM generate_series(1, $1::int) AS n
     ON CONFLICT (card_id, label_id) DO NOTHING`,
    [TOTAL_CARD_LABELS, TOTAL_CARDS, TOTAL_LABELS],
  );

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_REGISTROS.toLocaleString('es-VE')} registros de prueba insertados en las 6 tablas.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
