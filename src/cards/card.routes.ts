// Rutas HTTP de la entidad cards. Cada ruta: valida la entrada con Zod,
// llama al repositorio y responde con el código HTTP correcto.
//
// GET    /api/cards      200 lista
// GET    /api/cards/:id  200 una tarjeta  · 404 si no existe
// POST   /api/cards      201 creada       · 400 si los datos no son válidos
// PUT    /api/cards/:id  200 editada      · 400 · 404
// DELETE /api/cards/:id  204 sin contenido · 404
import { Router } from 'express';
import { z } from 'zod';
import { CardInput } from './card.model.ts';
import type { CardRepository } from './card.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createCardRouter(cards: CardRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await cards.list());
  });

  router.get('/:id', async (req, res) => {
    const card = await cards.findById(IdParam.parse(req.params.id));
    if (!card) {
      res.status(404).json({ error: 'Tarjeta no encontrada' });
      return;
    }
    res.json(card);
  });

  router.post('/', async (req, res) => {
    const input = CardInput.parse(req.body);
    res.status(201).json(await cards.create(input));
  });

  router.put('/:id', async (req, res) => {
    const card = await cards.update(IdParam.parse(req.params.id), CardInput.parse(req.body));
    if (!card) {
      res.status(404).json({ error: 'Tarjeta no encontrada' });
      return;
    }
    res.json(card);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await cards.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
