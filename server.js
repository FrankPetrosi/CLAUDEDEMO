const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Routes

// Get all friends
app.get('/api/friends', (req, res) => {
  try {
    const friends = db.getAllFriends();
    res.json(friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single friend
app.get('/api/friends/:id', (req, res) => {
  try {
    const friend = db.getFriendById(req.params.id);
    if (!friend) {
      return res.status(404).json({ error: 'Friend not found' });
    }
    res.json(friend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create friend
app.post('/api/friends', (req, res) => {
  try {
    const { name, email, phone, birthday, tags, notes, last_contact } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const id = db.createFriend({ name, email, phone, birthday, tags, notes, last_contact });
    const friend = db.getFriendById(id);
    res.status(201).json(friend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update friend
app.put('/api/friends/:id', (req, res) => {
  try {
    const { name, email, phone, birthday, tags, notes, last_contact } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    db.updateFriend(req.params.id, { name, email, phone, birthday, tags, notes, last_contact });
    const friend = db.getFriendById(req.params.id);
    res.json(friend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete friend
app.delete('/api/friends/:id', (req, res) => {
  try {
    db.deleteFriend(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get interactions for a friend
app.get('/api/friends/:id/interactions', (req, res) => {
  try {
    const interactions = db.getInteractionsByFriend(req.params.id);
    res.json(interactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create interaction
app.post('/api/interactions', (req, res) => {
  try {
    const { friend_id, type, notes, date } = req.body;

    if (!friend_id || !type) {
      return res.status(400).json({ error: 'Friend ID and type are required' });
    }

    const id = db.createInteraction({ friend_id, type, notes, date });
    const interactions = db.getInteractionsByFriend(friend_id);
    res.status(201).json(interactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete interaction
app.delete('/api/interactions/:id', (req, res) => {
  try {
    db.deleteInteraction(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search friends
app.get('/api/search', (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }
    const friends = db.searchFriends(q);
    res.json(friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Friendship CRM running on http://localhost:${PORT}`);
});
