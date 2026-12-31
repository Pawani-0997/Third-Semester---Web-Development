console.log('1. Script start (Synchronous)');

setTimeout(() => {
  console.log('5. setTimeout callback (Timers phase)');
}, 0);

setImmediate(() => {
  console.log('6. setImmediate callback (Check phase)');
});

process.nextTick(() => {
  console.log('3. process.nextTick callback (Microtask - highest priority)');
});

Promise.resolve().then(() => {
  console.log('4. Promise.then callback (Microtask)');
});

console.log('2. Script end (Synchronous)');
