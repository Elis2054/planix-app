// Pantalla de la funcionalidad "cards": TypeScript + DOM, sin framework.
// src/app/web/main.ts la arranca con startCardView().
import { cardApi } from './card.api.ts';
import type { Card } from './card.model.ts';
import { Stack } from '../shared/structures/stack.ts';

// Tipos de acciones que podemos deshacer (Ctrl+Z) y rehacer (Ctrl+Y)
type HistoryAction =
  | { type: 'create'; card: Card }
  | { type: 'remove'; card: Card }
  | { type: 'toggle'; card: Card };

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startCardView(): void {
  const form = byId<HTMLFormElement>('task-form');
  const titleInput = byId<HTMLInputElement>('task-title');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('task-list');
  const count = byId<HTMLSpanElement>('task-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  let cards: Card[] = [];

  // H3.2: dos pilas LIFO para historial de acciones
  const undoStack = new Stack<HistoryAction>();
  const redoStack = new Stack<HistoryAction>();

  // Registra una nueva acción y limpia la pila de rehacer
  function recordAction(action: HistoryAction): void {
    undoStack.push(action);
    redoStack.clear();
  }

  function render(): void {
    list.replaceChildren(
      ...cards.map((card) => {
        const item = document.createElement('li');
        item.className = card.done ? 'task done' : 'task';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = card.done;
        checkbox.id = `card-${card.id}`;
        checkbox.addEventListener('change', () => void toggle(card));

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = card.title; // textContent, nunca innerHTML: evita XSS (H11.3)

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${card.title}`);
        remove.addEventListener('click', () => void removeCard(card));

        item.append(checkbox, label, remove);
        return item;
      }),
    );
    count.textContent = `${cards.length}`;
    emptyState.hidden = cards.length > 0;
  }

  async function load(): Promise<void> {
    cards = await cardApi.list();
    render();
  }

  async function toggle(card: Card): Promise<void> {
    const updated = await cardApi.update(card.id, { title: card.title, done: !card.done });
    cards = cards.map((c) => (c.id === updated.id ? updated : c));
    recordAction({ type: 'toggle', card: updated }); // Guarda el cambio en la pila
    render();
  }

  async function removeCard(card: Card): Promise<void> {
    await cardApi.remove(card.id);
    cards = cards.filter((c) => c.id !== card.id);
    recordAction({ type: 'remove', card }); // Guarda la tarjeta borrada para poder restaurarla
    render();
  }

  // Deshacer la última acción (Ctrl+Z)
  async function undo(): Promise<void> {
    const action = undoStack.pop();
    if (!action) return;

    if (action.type === 'create') {
      await cardApi.remove(action.card.id);
      cards = cards.filter((c) => c.id !== action.card.id);
    } else if (action.type === 'remove') {
      const restored = await cardApi.create({ title: action.card.title, done: action.card.done });
      cards = [restored, ...cards];
      action.card = restored; // Actualiza el id por si se rehace (Ctrl+Y)
    } else if (action.type === 'toggle') {
      const updated = await cardApi.update(action.card.id, {
        title: action.card.title,
        done: !action.card.done,
      });
      cards = cards.map((c) => (c.id === updated.id ? updated : c));
      action.card = updated;
    }

    redoStack.push(action);
    render();
  }

  // Rehacer la última acción deshecha (Ctrl+Y)
  async function redo(): Promise<void> {
    const action = redoStack.pop();
    if (!action) return;

    if (action.type === 'create') {
      const recreated = await cardApi.create({ title: action.card.title, done: action.card.done });
      cards = [recreated, ...cards];
      action.card = recreated; // Actualiza el id por si se vuelve a deshacer
    } else if (action.type === 'remove') {
      await cardApi.remove(action.card.id);
      cards = cards.filter((c) => c.id !== action.card.id);
    } else if (action.type === 'toggle') {
      const updated = await cardApi.update(action.card.id, {
        title: action.card.title,
        done: !action.card.done,
      });
      cards = cards.map((c) => (c.id === updated.id ? updated : c));
      action.card = updated;
    }

    undoStack.push(action);
    render();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await cardApi.create({ title: titleInput.value, done: false });
      cards = [created, ...cards];
      recordAction({ type: 'create', card: created }); // Guarda la tarjeta creada
      titleInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });

  // Escucha los atajos Ctrl+Z (deshacer) y Ctrl+Y (rehacer)
  document.addEventListener('keydown', (event) => {
    if (!event.ctrlKey && !event.metaKey) return;
    const key = event.key.toLowerCase();

    if (key === 'z') {
      event.preventDefault();
      void undo();
    } else if (key === 'y') {
      event.preventDefault();
      void redo();
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
