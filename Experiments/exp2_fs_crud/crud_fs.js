const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample.txt');

// 1. CREATE
fs.writeFile(filePath, 'Hello! This is the initial content.\n', (err) => {
  if (err) return console.error('Create Error:', err);
  console.log('1. File created successfully.');

  // 2. READ
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return console.error('Read Error:', err);
    console.log('2. File content:\n' + data);

    // 3. UPDATE (Append)
    fs.appendFile(filePath, 'Appended line: CRUD operations with fs module.\n', (err) => {
      if (err) return console.error('Update Error:', err);
      console.log('3. File updated successfully.');

      // Verify Update
      fs.readFile(filePath, 'utf8', (err, updatedData) => {
        if (err) return console.error('Read Error:', err);
        console.log('   Updated content:\n' + updatedData);

        // 4. DELETE
        fs.unlink(filePath, (err) => {
          if (err) return console.error('Delete Error:', err);
          console.log('4. File deleted successfully.');
        });
      });
    });
  });
});
