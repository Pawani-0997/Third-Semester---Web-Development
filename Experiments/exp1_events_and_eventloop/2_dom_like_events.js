const EventEmitter = require('events');

class DOMElement extends EventEmitter {
  constructor(tag) {
    super();
    this.tag = tag;
  }

  addEventListener(eventName, callback) {
    this.on(eventName, callback);
  }

  dispatchEvent(eventName, eventData) {
    this.emit(eventName, eventData);
  }
}

const button = new DOMElement('button');

button.addEventListener('click', (event) => {
  console.log(`Button <${button.tag}> clicked! Data:`, event);
});

button.addEventListener('mouseover', () => {
  console.log(`Mouse hovered over <${button.tag}>`);
});

// Simulate user interactions
button.dispatchEvent('mouseover');
button.dispatchEvent('click', { x: 120, y: 45, target: 'SubmitBtn' });
