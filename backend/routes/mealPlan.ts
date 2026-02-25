import { Router, Request, Response } from 'express';
import { callClaude } from '../services/claude';

export const mealPlanRouter = Router();

// Generate a full meal plan
mealPlanRouter.post('/generate-meal-plan', async (req: Request, res: Response) => {
  try {
    const { system, user } = req.body;

    if (!system || !user) {
      res.status(400).json({ error: 'system and user prompts are required' });
      return;
    }

    const response = await callClaude(system, user);
    const parsed = JSON.parse(response);
    res.json(parsed);
  } catch (error: any) {
    console.error('Meal plan generation error:', error.message);
    res.status(500).json({ error: 'Failed to generate meal plan', details: error.message });
  }
});

// Generate a detailed recipe
mealPlanRouter.post('/generate-recipe', async (req: Request, res: Response) => {
  try {
    const { system, user } = req.body;

    if (!system || !user) {
      res.status(400).json({ error: 'system and user prompts are required' });
      return;
    }

    const response = await callClaude(system, user);
    const parsed = JSON.parse(response);
    res.json(parsed);
  } catch (error: any) {
    console.error('Recipe generation error:', error.message);
    res.status(500).json({ error: 'Failed to generate recipe', details: error.message });
  }
});

// Swap a single meal
mealPlanRouter.post('/swap-meal', async (req: Request, res: Response) => {
  try {
    const { system, user } = req.body;

    if (!system || !user) {
      res.status(400).json({ error: 'system and user prompts are required' });
      return;
    }

    const response = await callClaude(system, user);
    const parsed = JSON.parse(response);
    res.json(parsed);
  } catch (error: any) {
    console.error('Meal swap error:', error.message);
    res.status(500).json({ error: 'Failed to swap meal', details: error.message });
  }
});
