const EventEmitter = require('events');

class CustomEmitter extends EventEmitter {}
const myEmitter = new CustomEmitter();

// Register listeners
myEmitter.on('greet', (name) => {
  console.log(`Hello, ${name}! Welcome to Node.js EventEmitter.`);
});

myEmitter.on('exit', () => {
  console.log('Exiting the program. Goodbye!');
});

// Trigger events
myEmitter.emit('greet', 'Pawani');
myEmitter.emit('exit');
