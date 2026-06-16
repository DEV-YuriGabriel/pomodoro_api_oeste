import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const settingsRouter = Router();

// GET /settings — retorna settings, criando defaults se não existir
settingsRouter.get('/', async (_req: Request, res: Response) => {
  try {
    let settings = await prisma.settings.findUnique({ where: { id: 1 } });

    if (!settings) {
      settings = await prisma.settings.create({
        data: { id: 1, workTime: 25, shortBreakTime: 5, longBreakTime: 15 },
      });
    }

    return res.json(settings);
  } catch (error) {
    console.error('[GET /settings]', error);
    return res.status(500).json({ message: 'Erro interno ao buscar settings' });
  }
});

// PUT /settings — atualiza settings com validação
settingsRouter.put('/', async (req: Request, res: Response) => {
  try {
    const { workTime, shortBreakTime, longBreakTime } = req.body as {
      workTime: unknown;
      shortBreakTime: unknown;
      longBreakTime: unknown;
    };

    if (
      !Number.isInteger(workTime) ||
      !Number.isInteger(shortBreakTime) ||
      !Number.isInteger(longBreakTime)
    ) {
      return res.status(400).json({
        message: 'Valores inválidos: workTime, shortBreakTime e longBreakTime devem ser inteiros.',
      });
    }

    if (
      (workTime as number) <= 0 ||
      (shortBreakTime as number) <= 0 ||
      (longBreakTime as number) <= 0
    ) {
      return res.status(400).json({ message: 'Valores devem ser maiores que zero.' });
    }

    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: {
        workTime: workTime as number,
        shortBreakTime: shortBreakTime as number,
        longBreakTime: longBreakTime as number,
      },
      create: {
        id: 1,
        workTime: workTime as number,
        shortBreakTime: shortBreakTime as number,
        longBreakTime: longBreakTime as number,
      },
    });

    return res.json(settings);
  } catch (error) {
    console.error('[PUT /settings]', error);
    return res.status(500).json({ message: 'Erro interno ao salvar settings' });
  }
});
