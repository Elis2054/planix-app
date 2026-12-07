// Modelo de la funcionalidad "cards": tipos y validaciones que usan tanto la API como el frontend.
import { z } from 'zod';

/** Lo que el cliente envía para crear o editar una tarjeta. Zod valida en tiempo de ejecución. */
export const CardInput = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(120, 'Máximo 120 caracteres'),
  done: z.boolean().default(false),
});

/** El tipo TypeScript se deduce del esquema: una sola fuente de verdad. */
export type CardInput = z.infer<typeof CardInput>;

/** Lo que la API devuelve. */
export type Card = {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
};
