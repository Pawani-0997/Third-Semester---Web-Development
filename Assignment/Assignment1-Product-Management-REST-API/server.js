const express = require('express');
const app = express();
const PORT = 3001;
app.use(express.json());

// Sample in-memory data. Data resets when the server restarts.
let products = [
  { id: 1, name: 'Laptop', category: 'Electronics', price: 55000, quantity: 8 },
  { id: 2, name: 'Notebook', category: 'Stationery', price: 80, quantity: 50 },
  { id: 3, name: 'Headphones', category: 'Electronics', price: 1500, quantity: 20 }
];
let nextId = 4;

// GET: Display all products
app.get('/products', (req, res) => res.json(products));

// GET: Display one product by ID
app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
});

// POST: Add a product
app.post('/products', (req, res) => {
  const { name, category, price, quantity } = req.body;
  if (!name || !category || price === undefined || quantity === undefined) {
    return res.status(400).json({ message: 'name, category, price and quantity are required.' });
  }
  if (Number(price) < 0 || Number(quantity) < 0 || !Number.isFinite(Number(price)) || !Number.isInteger(Number(quantity))) {
    return res.status(400).json({ message: 'Price and quantity must be valid non-negative numbers; quantity must be an integer.' });
  }
  const product = { id: nextId++, name, category, price: Number(price), quantity: Number(quantity) };
  products.push(product);
  res.status(201).json({ message: 'Product added successfully.', product });
});

// PUT: Update an existing product
app.put('/products/:id', (req, res) => {
  const product = products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  const { name, category, price, quantity } = req.body;
  if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
    return res.status(400).json({ message: 'Price must be a non-negative number.' });
  }
  if (quantity !== undefined && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) {
    return res.status(400).json({ message: 'Quantity must be a non-negative integer.' });
  }
  if (name !== undefined) product.name = name;
  if (category !== undefined) product.category = category;
  if (price !== undefined) product.price = Number(price);
  if (quantity !== undefined) product.quantity = Number(quantity);
  res.json({ message: 'Product updated successfully.', product });
});

// DELETE: Delete a product
app.delete('/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Product not found.' });
  const deleted = products.splice(index, 1)[0];
  res.json({ message: 'Product deleted successfully.', product: deleted });
});

// GET: Filter products by category
app.get('/products/category/:category', (req, res) => {
  const matching = products.filter(p => p.category.toLowerCase() === req.params.category.toLowerCase());
  if (matching.length === 0) return res.status(404).json({ message: `No products found in category '${req.params.category}'.` });
  res.json(matching);
});

app.listen(PORT, () => console.log(`Product API running at http://localhost:${PORT}`));
