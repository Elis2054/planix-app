// Llamadas del frontend a la API de tarjetas. Comparte los tipos con el servidor
// (card.model.ts): si cambias un campo, TypeScript te avisa en ambos lados.
import { request } from '../shared/http-client.ts';
import type { Card, CardInput } from './card.model.ts';

export const cardApi = {
  list: () => request<Card[]>('/cards'),
  create: (input: CardInput) => request<Card>('/cards', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: CardInput) =>
    request<Card>(`/cards/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/cards/${id}`, { method: 'DELETE' }),
};
