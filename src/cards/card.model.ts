// Modelo de la funcionalidad "cards": tipos y validaciones que usan tanto la API como el frontend.
import { z } from 'zod';

export const CardPriority = z.enum(['alta', 'media', 'baja']);
export type CardPriority = z.infer<typeof CardPriority>;

/** Lo que el cliente envía para crear o editar una tarjeta. Zod valida en tiempo de ejecución. */
export const CardInput = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(150, 'Máximo 150 caracteres'),
  description: z.string().trim().max(1000).nullable().optional().default(null),
  priority: CardPriority.optional().default('media'),
  position: z.number().int().min(0).optional().default(0),
  listId: z.number().int().positive().optional(),
  done: z.boolean().optional().default(false),
});

/** El tipo TypeScript se deduce del esquema: una sola fuente de verdad. */
export type CardInput = z.input<typeof CardInput>;

/** Lo que la API devuelve. */
export type Card = {
  id: number;
  listId: number;
  title: string;
  description: string | null;
  priority: CardPriority;
  position: number;
  done: boolean;
  createdAt: string;
};
