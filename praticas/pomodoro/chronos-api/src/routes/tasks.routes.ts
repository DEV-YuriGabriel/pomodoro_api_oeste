import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const tasksRouter = Router();

// Serializa BigInt para número ao converter para JSON
const serializeTask = (task: Record<string, unknown>) => ({
  ...task,
  startDate: task.startDate !== null ? Number(task.startDate) : null,
  completeDate: task.completeDate !== null ? Number(task.completeDate) : null,
  interruptDate: task.interruptDate !== null ? Number(task.interruptDate) : null,
});

// GET /tasks — lista todas as tasks ordenadas por data
tasksRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { startDate: 'desc' },
    });

    return res.json(tasks.map((t) => serializeTask(t as unknown as Record<string, unknown>)));
  } catch (error) {
    console.error('[GET /tasks]', error);
    return res.status(500).json({ message: 'Erro interno ao buscar tasks' });
  }
});

// POST /tasks — cria nova task
tasksRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { id, name, duration, type, startDate } = req.body as {
      id: unknown;
      name: unknown;
      duration: unknown;
      type: unknown;
      startDate: unknown;
    };

    if (
      typeof id !== 'string' ||
      typeof name !== 'string' ||
      !Number.isInteger(duration) ||
      typeof type !== 'string' ||
      typeof startDate !== 'number'
    ) {
      return res.status(400).json({
        message: 'Payload inválido. Campos obrigatórios: id (string), name (string), duration (int), type (string), startDate (number).',
      });
    }

    const task = await prisma.task.create({
      data: {
        id,
        name,
        duration: duration as number,
        type,
        startDate: BigInt(startDate),
      },
    });

    return res
      .status(201)
      .json(serializeTask(task as unknown as Record<string, unknown>));
  } catch (error: unknown) {
    console.error('[POST /tasks]', error);
    const err = error as { code?: string };
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'Task com esse id já existe.' });
    }
    return res.status(500).json({ message: 'Erro interno ao criar task' });
  }
});

// PATCH /tasks/:id/complete — marca task como concluída
tasksRouter.patch('/:id/complete', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { completeDate } = req.body as { completeDate: unknown };

    if (typeof completeDate !== 'number') {
      return res.status(400).json({ message: 'completeDate deve ser um number (timestamp).' });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { completeDate: BigInt(completeDate) },
    });

    return res.json(serializeTask(task as unknown as Record<string, unknown>));
  } catch (error: unknown) {
    console.error('[PATCH /tasks/:id/complete]', error);
    const err = error as { code?: string };
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Task não encontrada.' });
    }
    return res.status(500).json({ message: 'Erro interno ao concluir task' });
  }
});

// PATCH /tasks/:id/interrupt — marca task como interrompida
tasksRouter.patch('/:id/interrupt', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { interruptDate } = req.body as { interruptDate: unknown };

    if (typeof interruptDate !== 'number') {
      return res.status(400).json({ message: 'interruptDate deve ser um number (timestamp).' });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { interruptDate: BigInt(interruptDate) },
    });

    return res.json(serializeTask(task as unknown as Record<string, unknown>));
  } catch (error: unknown) {
    console.error('[PATCH /tasks/:id/interrupt]', error);
    const err = error as { code?: string };
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Task não encontrada.' });
    }
    return res.status(500).json({ message: 'Erro interno ao interromper task' });
  }
});

// DELETE /tasks — apaga todo o histórico
tasksRouter.delete('/', async (_req: Request, res: Response) => {
  try {
    await prisma.task.deleteMany();
    return res.status(204).send();
  } catch (error) {
    console.error('[DELETE /tasks]', error);
    return res.status(500).json({ message: 'Erro interno ao limpar histórico' });
  }
});
