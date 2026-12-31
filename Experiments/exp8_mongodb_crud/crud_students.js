// Requires: npm install mongodb
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const students = db.collection('students');

    // 1. Insert 5 student records
    const insertResult = await students.insertMany([
      { name: 'Aarav', age: 19, course: 'CSE' },
      { name: 'Diya', age: 21, course: 'ECE' },
      { name: 'Rohan', age: 22, course: 'IT' },
      { name: 'Meera', age: 20, course: 'CSE' },
      { name: 'Kabir', age: 23, course: 'ME' }
    ]);
    console.log('Inserted count:', insertResult.insertedCount);

    // 2. Find all students older than 20
    const olderThan20 = await students.find({ age: { $gt: 20 } }).toArray();
    console.log('Students older than 20:', olderThan20);

    // 3. Update a student's age using $set
    const updateResult = await students.updateOne(
      { name: 'Aarav' },
      { $set: { age: 21 } }
    );
    console.log('Updated count:', updateResult.modifiedCount);

    // 4. Delete one student
    const deleteResult = await students.deleteOne({ name: 'Kabir' });
    console.log('Deleted count:', deleteResult.deletedCount);
  } finally {
    await client.close();
  }
}

run().catch(console.error);
