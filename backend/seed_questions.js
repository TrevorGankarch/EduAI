require('dotenv').config(); // load .env first
const { Pool } = require('pg');
const fs = require('fs');

// 1. Setup connection (Use your Neon connection string here)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function seedData() {
  try {
    // 2. Read the JSON file you just created
    const rawData = fs.readFileSync('../ai-service/sample_question.json');
    const q = JSON.parse(rawData);
   


    // 3. Insert it into the database
    const query = 'INSERT INTO questions (subject, topic, content, correct_answer) VALUES ($1, $2, $3, $4) RETURNING *';
    const values = [q.subject, q.topic, q.content, q.correct_answer];
    
    const res = await pool.query(query, values);
    console.log("Success! Question saved to DB with ID:", res.rows[0].id);
    
    process.exit();
  } catch (err) {
    console.error("Error seeding data:", err);
  }
}

seedData();