const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;
const DATA_FILE = path.join(__dirname, 'data', 'bookmarks.json');

app.use(express.json());
app.use(express.static(__dirname));

// Helper: read bookmarks from file
function readBookmarks() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Helper: write bookmarks to file
function writeBookmarks(bookmarks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2));
}

// GET all bookmarks
app.get('/api/bookmarks', (req, res) => {
  const bookmarks = readBookmarks();
  res.json(bookmarks);
});

// POST add a bookmark
app.post('/api/bookmarks', (req, res) => {
  const { url, title, category } = req.body;
  if (!url || !title || !category) {
    return res.status(400).json({ error: 'url, title and category are required' });
  }
  const bookmarks = readBookmarks();
  const newBookmark = { url, title, category };
  bookmarks.push(newBookmark);
  writeBookmarks(bookmarks);
  res.status(201).json(newBookmark);
});

// PUT update a bookmark by index
app.put('/api/bookmarks/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  const { url, title, category } = req.body;
  if (!url || !title || !category) {
    return res.status(400).json({ error: 'url, title and category are required' });
  }
  const bookmarks = readBookmarks();
  if (index < 0 || index >= bookmarks.length) {
    return res.status(404).json({ error: 'Bookmark not found' });
  }
  bookmarks[index] = { url, title, category };
  writeBookmarks(bookmarks);
  res.json(bookmarks[index]);
});

// DELETE a bookmark by index
app.delete('/api/bookmarks/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  const bookmarks = readBookmarks();
  if (index < 0 || index >= bookmarks.length) {
    return res.status(404).json({ error: 'Bookmark not found' });
  }
  bookmarks.splice(index, 1);
  writeBookmarks(bookmarks);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Bookmark Manager running at http://localhost:${PORT}`);
});
