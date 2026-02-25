import express from 'express';
import cors from 'cors';
import { mealPlanRouter } from './routes/mealPlan';
import { recognizeVeggiesRouter } from './routes/recognizeVeggies';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CookMitra API' });
});

// Routes
app.use('/api', mealPlanRouter);
app.use('/api', recognizeVeggiesRouter);

app.listen(PORT, () => {
  console.log(`CookMitra backend running on http://localhost:${PORT}`);
  console.log(`Make sure ANTHROPIC_API_KEY is set in your environment`);
});
