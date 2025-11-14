const Database = require('better-sqlite3');
const path = require('path');

// Initialize database
const db = new Database(path.join(__dirname, 'friendship-crm.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    birthday TEXT,
    tags TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_contact DATETIME
  );

  CREATE TABLE IF NOT EXISTS interactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    friend_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    notes TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (friend_id) REFERENCES friends(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_friends_name ON friends(name);
  CREATE INDEX IF NOT EXISTS idx_interactions_friend ON interactions(friend_id);
  CREATE INDEX IF NOT EXISTS idx_interactions_date ON interactions(date);
`);

// Database operations
const db_ops = {
  // Friend operations
  getAllFriends: () => {
    return db.prepare(`
      SELECT f.*,
        (SELECT MAX(date) FROM interactions WHERE friend_id = f.id) as last_interaction
      FROM friends f
      ORDER BY f.name
    `).all();
  },

  getFriendById: (id) => {
    return db.prepare('SELECT * FROM friends WHERE id = ?').get(id);
  },

  createFriend: (friend) => {
    const stmt = db.prepare(`
      INSERT INTO friends (name, email, phone, birthday, tags, notes, last_contact)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      friend.name,
      friend.email || null,
      friend.phone || null,
      friend.birthday || null,
      friend.tags || null,
      friend.notes || null,
      friend.last_contact || null
    );
    return result.lastInsertRowid;
  },

  updateFriend: (id, friend) => {
    const stmt = db.prepare(`
      UPDATE friends
      SET name = ?, email = ?, phone = ?, birthday = ?, tags = ?, notes = ?, last_contact = ?
      WHERE id = ?
    `);
    return stmt.run(
      friend.name,
      friend.email || null,
      friend.phone || null,
      friend.birthday || null,
      friend.tags || null,
      friend.notes || null,
      friend.last_contact || null,
      id
    );
  },

  deleteFriend: (id) => {
    return db.prepare('DELETE FROM friends WHERE id = ?').run(id);
  },

  // Interaction operations
  getInteractionsByFriend: (friendId) => {
    return db.prepare(`
      SELECT * FROM interactions
      WHERE friend_id = ?
      ORDER BY date DESC
    `).all(friendId);
  },

  createInteraction: (interaction) => {
    const stmt = db.prepare(`
      INSERT INTO interactions (friend_id, type, notes, date)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(
      interaction.friend_id,
      interaction.type,
      interaction.notes || null,
      interaction.date || new Date().toISOString()
    );

    // Update last_contact on friend
    db.prepare('UPDATE friends SET last_contact = ? WHERE id = ?')
      .run(interaction.date || new Date().toISOString(), interaction.friend_id);

    return result.lastInsertRowid;
  },

  deleteInteraction: (id) => {
    return db.prepare('DELETE FROM interactions WHERE id = ?').run(id);
  },

  searchFriends: (query) => {
    return db.prepare(`
      SELECT * FROM friends
      WHERE name LIKE ? OR email LIKE ? OR tags LIKE ?
      ORDER BY name
    `).all(`%${query}%`, `%${query}%`, `%${query}%`);
  }
};

module.exports = db_ops;
