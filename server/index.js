const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// Initialize database
const dbPath = path.join(__dirname, 'inventory.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Users table (single login user)
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Settings table for admin password (separate from login)
  db.run(`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`);

  // Products table (start of day inventory)
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    total_price REAL NOT NULL,
    date DATE NOT NULL,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
  )`);

  // Transactions table (end of day remaining)
  db.run(`CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    remaining_quantity INTEGER NOT NULL,
    sold_quantity INTEGER NOT NULL,
    revenue REAL NOT NULL,
    date DATE NOT NULL,
    entered_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (entered_by) REFERENCES users(id)
  )`);

  // Create default login user (username: umukozi, password: umukozi)
  db.get("SELECT * FROM users WHERE username = 'umukozi'", (err, row) => {
    if (!row) {
      const hashedPassword = bcrypt.hashSync('umukozi', 10);
      db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", 
        ['umukozi', hashedPassword, 'admin']);
    }
  });

  // Initialize default admin password (separate from login password)
  // This is the password store owners use to access Admin tab
  db.get("SELECT * FROM settings WHERE key = 'admin_password'", (err, row) => {
    if (!row) {
      const defaultAdminPassword = bcrypt.hashSync('nyirubwoba', 10);
      db.run("INSERT INTO settings (key, value) VALUES (?, ?)", 
        ['admin_password', defaultAdminPassword]);
    }
  });
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Verify admin password (separate from login password - only store owners know this)
const verifyAdminPassword = async (req, res, next) => {
  const { adminPassword } = req.body;
  
  if (!adminPassword) {
    return res.status(400).json({ error: 'Admin password required' });
  }

  // Check against the admin password stored in settings (separate from login)
  db.get("SELECT * FROM settings WHERE key = 'admin_password'", async (err, setting) => {
    if (err || !setting) {
      return res.status(500).json({ error: 'Admin password not configured' });
    }

    const validPassword = await bcrypt.compare(adminPassword, setting.value);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid admin password' });
    }

    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  });
});

// Products Routes (Start of Day Entry)
app.post('/api/products', authenticateToken, (req, res) => {
  const { name, quantity, unit_price, date } = req.body;
  const total_price = quantity * unit_price;
  const entryDate = date || new Date().toISOString().split('T')[0];

  db.run(
    "INSERT INTO products (name, quantity, unit_price, total_price, date, created_by) VALUES (?, ?, ?, ?, ?, ?)",
    [name, quantity, unit_price, total_price, entryDate, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create product' });
      }
      res.json({
        id: this.lastID,
        name,
        quantity,
        unit_price,
        total_price,
        date: entryDate
      });
    }
  );
});

app.get('/api/products', authenticateToken, (req, res) => {
  const { date } = req.query;
  let query = "SELECT p.*, u.username as created_by_name FROM products p LEFT JOIN users u ON p.created_by = u.id";
  const params = [];

  if (date) {
    query += " WHERE p.date = ?";
    params.push(date);
  }

  query += " ORDER BY p.date DESC, p.created_at DESC";

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(rows);
  });
});

// Transactions Routes (End of Day Entry)
app.post('/api/transactions', authenticateToken, (req, res) => {
  const { product_id, remaining_quantity, date } = req.body;
  const entryDate = date || new Date().toISOString().split('T')[0];

  // Get the product to calculate sold quantity and revenue
  db.get("SELECT * FROM products WHERE id = ?", [product_id], (err, product) => {
    if (err || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const sold_quantity = product.quantity - remaining_quantity;
    if (sold_quantity < 0) {
      return res.status(400).json({ error: 'Remaining quantity cannot exceed initial quantity' });
    }

    const revenue = sold_quantity * product.unit_price;

    db.run(
      "INSERT INTO transactions (product_id, remaining_quantity, sold_quantity, revenue, date, entered_by) VALUES (?, ?, ?, ?, ?, ?)",
      [product_id, remaining_quantity, sold_quantity, revenue, entryDate, req.user.id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to create transaction' });
        }
        res.json({
          id: this.lastID,
          product_id,
          remaining_quantity,
          sold_quantity,
          revenue,
          date: entryDate
        });
      }
    );
  });
});

app.get('/api/transactions', authenticateToken, (req, res) => {
  const { date } = req.query;
  let query = `SELECT t.*, p.name as product_name, p.unit_price, p.quantity as initial_quantity, 
               u.username as entered_by_name 
               FROM transactions t 
               JOIN products p ON t.product_id = p.id 
               LEFT JOIN users u ON t.entered_by = u.id`;
  const params = [];

  if (date) {
    query += " WHERE t.date = ?";
    params.push(date);
  }

  query += " ORDER BY t.date DESC, t.created_at DESC";

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch transactions' });
    }
    res.json(rows);
  });
});

// Reports Route
app.get('/api/reports', authenticateToken, (req, res) => {
  const { start_date, end_date } = req.query;
  let query = `SELECT t.*, p.name as product_name, p.unit_price, p.quantity as initial_quantity,
               u.username as entered_by_name 
               FROM transactions t 
               JOIN products p ON t.product_id = p.id 
               LEFT JOIN users u ON t.entered_by = u.id`;
  const params = [];

  if (start_date && end_date) {
    query += " WHERE t.date BETWEEN ? AND ?";
    params.push(start_date, end_date);
  } else if (start_date) {
    query += " WHERE t.date >= ?";
    params.push(start_date);
  } else if (end_date) {
    query += " WHERE t.date <= ?";
    params.push(end_date);
  }

  query += " ORDER BY t.date DESC";

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch report' });
    }

    // Calculate totals
    const totals = rows.reduce((acc, row) => {
      acc.total_sold += row.sold_quantity;
      acc.total_revenue += row.revenue;
      return acc;
    }, { total_sold: 0, total_revenue: 0 });

    res.json({
      transactions: rows,
      totals
    });
  });
});

// Admin password verification endpoint
app.post('/api/auth/verify-admin', authenticateToken, verifyAdminPassword, (req, res) => {
  res.json({ verified: true });
});

// Admin Routes
app.put('/api/products/:id', authenticateToken, verifyAdminPassword, (req, res) => {
  const { name, quantity, unit_price, date } = req.body;
  const total_price = quantity * unit_price;

  db.run(
    "UPDATE products SET name = ?, quantity = ?, unit_price = ?, total_price = ?, date = ? WHERE id = ?",
    [name, quantity, unit_price, total_price, date, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update product' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json({ message: 'Product updated successfully' });
    }
  );
});

app.delete('/api/products/:id', authenticateToken, verifyAdminPassword, (req, res) => {
  db.run("DELETE FROM products WHERE id = ?", [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete product' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    // Also delete associated transactions
    db.run("DELETE FROM transactions WHERE product_id = ?", [req.params.id]);
    res.json({ message: 'Product deleted successfully' });
  });
});

app.put('/api/transactions/:id', authenticateToken, verifyAdminPassword, (req, res) => {
  const { remaining_quantity, date } = req.body;

  // Get the transaction to find the product
  db.get("SELECT * FROM transactions WHERE id = ?", [req.params.id], (err, transaction) => {
    if (err || !transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Get the product
    db.get("SELECT * FROM products WHERE id = ?", [transaction.product_id], (err, product) => {
      if (err || !product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const sold_quantity = product.quantity - remaining_quantity;
      if (sold_quantity < 0) {
        return res.status(400).json({ error: 'Remaining quantity cannot exceed initial quantity' });
      }

      const revenue = sold_quantity * product.unit_price;

      db.run(
        "UPDATE transactions SET remaining_quantity = ?, sold_quantity = ?, revenue = ?, date = ? WHERE id = ?",
        [remaining_quantity, sold_quantity, revenue, date, req.params.id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to update transaction' });
          }
          res.json({ message: 'Transaction updated successfully' });
        }
      );
    });
  });
});

app.delete('/api/transactions/:id', authenticateToken, verifyAdminPassword, (req, res) => {
  db.run("DELETE FROM transactions WHERE id = ?", [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete transaction' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted successfully' });
  });
});

// Admin Password Management Routes
app.put('/api/admin/password', authenticateToken, verifyAdminPassword, async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters long' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update admin password in settings (separate from login password)
  db.run(
    "UPDATE settings SET value = ? WHERE key = 'admin_password'",
    [hashedPassword],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update admin password' });
      }
      if (this.changes === 0) {
        // If setting doesn't exist, create it
        db.run("INSERT INTO settings (key, value) VALUES (?, ?)", 
          ['admin_password', hashedPassword], (insertErr) => {
            if (insertErr) {
              return res.status(500).json({ error: 'Failed to create admin password' });
            }
            res.json({ message: 'Admin password updated successfully' });
          });
      } else {
        res.json({ message: 'Admin password updated successfully' });
      }
    }
  );
});

// Login Credentials Management Routes
app.get('/api/admin/login-credentials', authenticateToken, (req, res) => {
  db.get("SELECT username FROM users WHERE username = 'admin'", (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch login credentials' });
    }
    if (!user) {
      return res.status(404).json({ error: 'Login user not found' });
    }
    res.json({ username: user.username });
  });
});

app.put('/api/admin/login-credentials', authenticateToken, verifyAdminPassword, async (req, res) => {
  const { username, password } = req.body;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  if (!password || password.length < 4) {
    return res.status(400).json({ error: 'Password is required and must be at least 4 characters long' });
  }

  // Update the logged-in user (which is used for login by everyone)
  // Use the user ID from the JWT token
  const userId = req.user.id;

  if (!userId) {
    return res.status(400).json({ error: 'User ID not found in token' });
  }

  // Check if username is already taken by another user
  db.get("SELECT id FROM users WHERE username = ? AND id != ?", [username, userId], (err, existingUser) => {
    if (err) {
      return res.status(500).json({ error: 'Database error while checking username' });
    }

    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Hash the password
    bcrypt.hash(password, 10, (hashErr, hashedPassword) => {
      if (hashErr) {
        return res.status(500).json({ error: 'Failed to hash password' });
      }

      // Update the user
      db.run(
        "UPDATE users SET username = ?, password = ? WHERE id = ?",
        [username, hashedPassword, userId],
        function(updateErr) {
          if (updateErr) {
            if (updateErr.message.includes('UNIQUE constraint failed')) {
              return res.status(400).json({ error: 'Username already exists' });
            }
            return res.status(500).json({ error: 'Failed to update login credentials: ' + updateErr.message });
          }
          if (this.changes === 0) {
            return res.status(404).json({ error: 'User not found' });
          }
          res.json({ message: 'Login credentials updated successfully' });
        }
      );
    });
  });
});


// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  
  // Handle React routing, return all requests to React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use!`);
    console.error(`Please either:`);
    console.error(`  1. Stop the process using port ${PORT}`);
    console.error(`  2. Or set a different port: PORT=5001 npm run server\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

