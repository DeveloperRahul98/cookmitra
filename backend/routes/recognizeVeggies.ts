import { Router, Request, Response } from 'express';
import { callClaudeWithImage } from '../services/claude';

export const recognizeVeggiesRouter = Router();

const RECOGNITION_PROMPT = `Look at this image and identify all the vegetables you can see.
Return a JSON object with a "vegetables" array of vegetable names in English. Only include vegetables, not fruits or other items.
Example: { "vegetables": ["Potato", "Tomato", "Spinach", "Cauliflower"] }
Respond with valid JSON only, no markdown or extra text.`;

recognizeVeggiesRouter.post('/recognize-veggies', async (req: Request, res: Response) => {
  try {
    const { image } = req.body;

    if (!image) {
      res.status(400).json({ error: 'Base64 image data is required' });
      return;
    }

    const response = await callClaudeWithImage(
      'You are a vegetable identification expert. Identify vegetables from images accurately.',
      RECOGNITION_PROMPT,
      image
    );

    const parsed = JSON.parse(response);
    res.json(parsed);
  } catch (error: any) {
    console.error('Veggie recognition error:', error.message);
    res.status(500).json({ error: 'Failed to recognize vegetables', details: error.message });
  }
});
