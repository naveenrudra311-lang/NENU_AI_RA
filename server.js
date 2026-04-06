const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const API_KEY = process.env.ANTHROPIC_API_KEY;

app.post('/api/answer', async (req, res) => {
  const { question, context } = req.body;
  if (!question) return res.status(400).json({ error: 'No question provided' });

  const system = `You are an expert interview coach helping a candidate in a live interview.
Give a confident, well-structured answer under 170 words.
Use STAR method for behavioral questions. Be precise for technical questions.
No preamble. Start the answer directly.
${context ? 'Candidate background: ' + context : ''}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 450,
        system,
        messages: [{ role: 'user', content: `Interview question: "${question}"` }]
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'API error');
    res.json({ answer: data.content[0].text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.send('Interview Assistant API running'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
