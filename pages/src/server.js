const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const port = 5000;

// PostgreSQL connection pool
const pool = new Pool({
  user: 'postgres', // Replace with your database user
  host: 'localhost',
  database: 'ReadSpeakDB', // Replace with your database name
  password: '1234', // Replace with your database password
  port: 5432,
});

app.use(cors()); // Enable Cross-Origin Resource Sharing (CORS) for frontend access

// API route to fetch story titles
app.get('/api/stories', async (req, res) => {
  try {
    const result = await pool.query('SELECT title FROM stories');
    console.log('Fetched stories:', result.rows); // Log the fetched stories
    res.json(result.rows); // Send titles as JSON response
  } catch (err) {
    console.error('Error fetching stories:', err);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

