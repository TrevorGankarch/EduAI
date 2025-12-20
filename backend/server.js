require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { execFile } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

// 1️⃣ Database Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// 2️⃣ Route to get all questions
app.get('/questions', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM questions');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching questions:', err);
    res.status(500).json({ error: err.message });
  }
});

// 3️⃣ Route to check answers with AI and save the grade
app.post('/check-answer', async (req, res) => {
  const { answer, correct, questionId } = req.body;

  if (!answer || !correct || !questionId) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  try {
    // Call Python grader
    const pythonOutput = await new Promise((resolve, reject) => {
      execFile(
        'py', // use 'python' if your system recognizes it
        ['../ai-service/grader.py', JSON.stringify({ student: answer, correct: correct })],
        (error, stdout, stderr) => {
          if (error) return reject(error);
          if (stderr) console.error('Python stderr:', stderr);
          resolve(stdout);
        }
      );
    });

    // Parse similarity score
    const similarityScore = parseFloat(pythonOutput.trim());
    if (isNaN(similarityScore)) throw new Error('Python did not return a number.');

    // Insert submission into DB
    const insertQuery = `
      INSERT INTO submissions (question_id, student_answer, ai_score)
      VALUES ($1, $2, $3) RETURNING id, submitted_at
    `;
    const result = await pool.query(insertQuery, [questionId, answer, similarityScore]);

    // Respond to frontend
    res.json({
      score: similarityScore,
      message: similarityScore > 0.8 ? "✅ Correct!" : "❌ Try again!",
      submissionId: result.rows[0].id,
      submittedAt: result.rows[0].submitted_at
    });

  } catch (err) {
    console.error('Error grading answer:', err);
    res.status(500).json({ error: 'Grading failed.' });
  }
});

// 4️⃣ Route to get the gradebook
app.get('/gradebook', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.id, q.subject, q.topic, s.student_answer, s.ai_score, s.submitted_at
      FROM submissions s
      JOIN questions q ON s.question_id = q.id
      ORDER BY s.submitted_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching gradebook:', err);
    res.status(500).json({ error: err.message });
  }
});

// 5️⃣ Start server
app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));
