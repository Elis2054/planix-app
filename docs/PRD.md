# PRD · Planix (`planix-app`)


> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | Elisneidy Gabriela Herrera López |
| Proyecto n.º | 6 |
| Sitio de referencia | Trello |
| Compañero revisor | Por asignar |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

Las personas y equipos pequeños que organizan tareas o proyectos suelen perder visibilidad del estado real de sus pendientes cuando dependen de notas dispersas o listas planas sin etapas. Esto genera olvidos, cuellos de botella y dificultad para priorizar qué hacer primero. `Planix` resuelve este problema ofreciendo tableros visuales estilo Kanban donde cada tarea avanza por columnas claras.

## 2. Usuarios

- **Usuario principal:** Estudiante, profesional independiente o coordinador de proyecto que necesita organizar tareas diarias, prioridades y entregas desde computadora o navegador móvil.
- **Usuario secundario:** Colaborador o compañero de equipo que consulta el estado de las tareas asignadas y actualiza su avance.

## 3. Objetivo y métrica de éxito

Permitir que un usuario cree un tablero, organice columnas y registre o reordene una tarjeta de tarea mediante arrastrar y soltar en menos de 15 segundos con persistencia confiable.

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. Gestión de tableros (crear, listar, renombrar y eliminar tableros).
2. Gestión de columnas/listas dentro de un tablero (crear, reordenar y renombrar etapas como Pendiente, En progreso y Hecho).
3. Gestión de tarjetas/tareas (crear, editar título/descripción, asignar prioridad o etiqueta y eliminar).
4. Reordenamiento de tarjetas mediante lista doble enlazada y arrastrar y soltar (*drag and drop*) dentro de una columna o entre columnas.
5. Filtrado y búsqueda rápida de tarjetas por estado, etiqueta o texto.
6. Registro y consulta de historial/actividad básica de cambios en el tablero.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad | Carpeta |
| --- | --- |
| Tableros Kanban | `src/boards` |
| Columnas o listas de estado | `src/lists` |
| Tarjetas o tareas | `src/cards` |
| Etiquetas y filtros | `src/labels` |
| Historial de actividad | `src/users` |

## 5. Fuera de alcance

Lo que NO vas a construir.

- Autenticación avanzada con múltiples roles empresariales o permisos granulares por organización.
- Notificaciones en tiempo real por correo electrónico, Slack o mensajería externa.
- Adjuntos pesados de archivos en nube externa o automatizaciones complejas de terceros.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | Crear, consultar y eliminar tableros Kanban persistidos en base de datos | alta |
| RF-02 | Crear, renombrar y reordenar columnas dentro de un tablero | alta |
| RF-03 | Crear, editar y eliminar tarjetas con título, descripción y estado/columna | alta |
| RF-04 | Reordenar tarjetas con lista doble enlazada y arrastrar y soltar (*drag and drop*) conservando enlaces y orden | alta |
| RF-05 | Filtrar tarjetas por columna, prioridad/etiqueta o palabra clave | media |
| RF-06 | Registrar eventos clave de creación y movimiento de tarjetas | baja |
## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones (mínimo 5 tablas y relación muchos a muchos N:M entre tarjetas y etiquetas).

```mermaid
erDiagram
    USERS ||--o{ BOARDS : "posee"
    BOARDS ||--o{ LISTS : "contiene"
    LISTS ||--o{ CARDS : "agrupa"
    CARDS ||--o| CARDS : "enlaza_siguiente"
    CARDS ||--o{ CARD_LABELS : "tiene"
    LABELS ||--o{ CARD_LABELS : "clasifica"

    USERS {
        int id PK
        varchar name "NOT NULL"
        varchar email UK "NOT NULL, UNIQUE"
        timestamptz created_at "NOT NULL, DEFAULT NOW()"
    }

    BOARDS {
        int id PK
        int owner_id FK "NOT NULL -> users(id)"
        varchar title "NOT NULL"
        timestamptz created_at "NOT NULL, DEFAULT NOW()"
    }

    LISTS {
        int id PK
        int board_id FK "NOT NULL -> boards(id)"
        varchar title "NOT NULL"
        int position "NOT NULL, CHECK (position >= 0)"
    }

    CARDS {
        int id PK
        int list_id FK "NOT NULL -> lists(id)"
        int prev_card_id FK "NULL -> cards(id)"
        int next_card_id FK "NULL -> cards(id)"
        varchar title "NOT NULL"
        text description "NULL"
        varchar priority "NOT NULL, CHECK (alta, media, baja)"
        int position "NOT NULL, CHECK (position >= 0)"
        boolean done "NOT NULL, DEFAULT false"
        timestamptz created_at "NOT NULL, DEFAULT NOW()"
    }

    LABELS {
        int id PK
        varchar name "NOT NULL, UNIQUE"
        varchar color "NOT NULL, CHECK (#RRGGBB)"
    }

    CARD_LABELS {
        int card_id PK, FK "NOT NULL -> cards(id)"
        int label_id PK, FK "NOT NULL -> labels(id)"
    }
```

```sql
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
  color VARCHAR(7) NOT NULL DEFAULT '#3B82F6' CHECK (color ~ '^#[0-9A-Fa-f]{6}\$')
);

CREATE TABLE card_labels (
  card_id INT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  label_id INT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, label_id)
);
```


## 9. Reto técnico distintivo

Lista doble enlazada para reordenar tarjetas + arrastrar y soltar. Utilizaré una estructura de lista doblemente enlazada (implementada en src/shared/structures/) para representar y reubicar nodos de tarjetas con referencias anterior/siguiente al arrastrar y soltar entre posiciones o columnas, manteniendo sincronizado el estado visual y la persistencia en PostgreSQL.

## 10. Riesgos y preguntas abiertas

- Mantener consistentes los enlaces (prev_card_id / next_card_id) y posiciones de las tarjetas al mover elementos entre listas mediante drag and drop.

- Asegurar que todas las consultas SQL y migraciones cumplan las reglas del proyecto y pasen las pruebas automatizadas.
