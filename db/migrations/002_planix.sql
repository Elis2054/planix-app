-- Migración 002: Esquema completo de Planix (6 tablas con relación N:M y restricciones)
DROP TABLE IF EXISTS tasks;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE boards (
  id SERIAL PRIMARY KEY,
  owner_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lists (
  id SERIAL PRIMARY KEY,
  board_id INT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  title VARCHAR(80) NOT NULL,
  position INT NOT NULL DEFAULT 0 CHECK (position >= 0)
);

CREATE TABLE cards (
  id SERIAL PRIMARY KEY,
  list_id INT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  prev_card_id INT NULL REFERENCES cards(id) ON DELETE SET NULL,
  next_card_id INT NULL REFERENCES cards(id) ON DELETE SET NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  priority VARCHAR(20) NOT NULL DEFAULT 'media' CHECK (priority IN ('alta', 'media', 'baja')),
  position INT NOT NULL DEFAULT 0 CHECK (position >= 0),
  done BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE labels (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  color VARCHAR(7) NOT NULL DEFAULT '#3B82F6' CHECK (color ~ '^#[0-9A-Fa-f]{6}$')
);

CREATE TABLE card_labels (
  card_id INT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  label_id INT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, label_id)
);
