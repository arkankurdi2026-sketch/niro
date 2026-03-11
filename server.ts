import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    name TEXT,
    avatar TEXT,
    status TEXT DEFAULT 'offline',
    streak_count INTEGER DEFAULT 0,
    last_activity_date TEXT
  );

  CREATE TABLE IF NOT EXISTS friend_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_email TEXT,
    receiver_email TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(sender_email, receiver_email)
  );

  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT,
    friend_email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_email, friend_email)
  );
`);

// Seed some users if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (email, name, avatar) VALUES (?, ?, ?)");
  insertUser.run("mediasdiq930@gmail.com", "Me", "M");
  insertUser.run("aura_7@niro.ai", "Aura_7", "A");
  insertUser.run("xenon_9@niro.ai", "Xenon_9", "X");
  insertUser.run("vortex_x@niro.ai", "Vortex_X", "V");
  insertUser.run("nova_prime@niro.ai", "Nova_Prime", "N");
  insertUser.run("test@example.com", "Test User", "T");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // Get current user info
  app.get("/api/user/:email", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(req.params.email);
    res.json(user || { error: "User not found" });
  });

  // Search users
  app.get("/api/users/search", (req, res) => {
    const query = req.query.q as string;
    const currentUser = req.query.currentUser as string;
    const users = db.prepare("SELECT * FROM users WHERE (email LIKE ? OR name LIKE ?) AND email != ? LIMIT 10")
      .all(`%${query}%`, `%${query}%`, currentUser);
    res.json(users);
  });

  // Send friend request
  app.post("/api/friends/request", (req, res) => {
    const { senderEmail, receiverEmail } = req.body;
    try {
      db.prepare("INSERT INTO friend_requests (sender_email, receiver_email) VALUES (?, ?)")
        .run(senderEmail, receiverEmail);
      res.json({ success: true });
    } catch (e) {
      res.status(400).json({ error: "Request already exists or invalid" });
    }
  });

  // Get pending requests
  app.get("/api/friends/requests/:email", (req, res) => {
    const requests = db.prepare(`
      SELECT fr.*, u.name as sender_name, u.avatar as sender_avatar 
      FROM friend_requests fr
      JOIN users u ON fr.sender_email = u.email
      WHERE fr.receiver_email = ? AND fr.status = 'pending'
    `).all(req.params.email);
    res.json(requests);
  });

  // Accept/Reject friend request
  app.post("/api/friends/request/respond", (req, res) => {
    const { requestId, action, currentUserEmail } = req.body;
    
    const request = db.prepare("SELECT * FROM friend_requests WHERE id = ?").get(requestId) as any;
    if (!request) return res.status(404).json({ error: "Request not found" });

    if (action === "accept") {
      const transaction = db.transaction(() => {
        db.prepare("UPDATE friend_requests SET status = 'accepted' WHERE id = ?").run(requestId);
        db.prepare("INSERT OR IGNORE INTO friends (user_email, friend_email) VALUES (?, ?)").run(request.sender_email, request.receiver_email);
        db.prepare("INSERT OR IGNORE INTO friends (user_email, friend_email) VALUES (?, ?)").run(request.receiver_email, request.sender_email);
      });
      transaction();
      res.json({ success: true });
    } else {
      db.prepare("DELETE FROM friend_requests WHERE id = ?").run(requestId);
      res.json({ success: true });
    }
  });

  // Get friends list
  app.get("/api/friends/:email", (req, res) => {
    const friends = db.prepare(`
      SELECT u.* 
      FROM friends f
      JOIN users u ON f.friend_email = u.email
      WHERE f.user_email = ?
    `).all(req.params.email);
    res.json(friends);
  });

  // Update activity and streak
  app.post("/api/user/:email/activity", (req, res) => {
    const { email } = req.params;
    const today = new Date().toISOString().split('T')[0];
    
    const user = db.prepare("SELECT streak_count, last_activity_date FROM users WHERE email = ?").get(email) as any;
    
    if (!user) return res.status(404).json({ error: "User not found" });

    let newStreak = user.streak_count;
    const lastDate = user.last_activity_date;

    if (!lastDate) {
      newStreak = 1;
    } else {
      const last = new Date(lastDate);
      const current = new Date(today);
      const diffTime = Math.abs(current.getTime() - last.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }
      // If diffDays === 0, streak remains the same
    }

    db.prepare("UPDATE users SET streak_count = ?, last_activity_date = ? WHERE email = ?")
      .run(newStreak, today, email);
    
    res.json({ streak_count: newStreak });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
