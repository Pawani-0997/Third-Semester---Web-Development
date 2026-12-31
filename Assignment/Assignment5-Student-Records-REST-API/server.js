require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const app = express();
const PORT = process.env.PORT || 3005;

app.use(express.json());
app.get('/', (req, res) => res.json({ message: 'Student Records REST API is running.' }));
app.use('/students', studentRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Student API running at http://localhost:${PORT}`)))
  .catch(error => { console.error('Database connection failed:', error.message); process.exit(1); });
