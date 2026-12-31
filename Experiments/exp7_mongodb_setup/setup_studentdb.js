// Run in mongosh: mongosh < setup_studentdb.js
// Or run with Node.js (requires: npm install mongodb)
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const db = client.db(dbName);
    await db.createCollection('students');
    console.log(`Database "${dbName}" and collection "students" created.`);
  } catch (err) {
    if (err.codeName === 'NamespaceExists') {
      console.log('Collection "students" already exists.');
    } else {
      console.error(err);
    }
  } finally {
    await client.close();
  }
}

main();
