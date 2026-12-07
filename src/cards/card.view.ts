// Pantalla de la funcionalidad "cards": TypeScript + DOM, sin framework.
// src/app/web/main.ts la arranca con startCardView().
import { cardApi } from './card.api.ts';
import type { Card } from './card.model.ts';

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
    render();
  }

  async function removeCard(card: Card): Promise<void> {
    await cardApi.remove(card.id);
    cards = cards.filter((c) => c.id !== card.id);
    render();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await cardApi.create({ title: titleInput.value, done: false });
      cards = [created, ...cards];
      titleInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
