require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const employeeRoutes = require('./routes/employee');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy for production behind Nginx
app.set('trust proxy', 1);

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'vaidya-herbals-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Flash messages
app.use(flash());

// Global template variables
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// Routes
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/employee', employeeRoutes);

// Root redirect
app.get('/', (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    }
    return res.redirect('/employee/dashboard');
  }
  res.redirect('/login');
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404 - Page Not Found',
    message: 'The page you are looking for does not exist.'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', {
    title: '500 - Server Error',
    message: 'An internal server error occurred.'
  });
});

// Start server and initialize admin
const db = require('./config/db');
const bcrypt = require('bcrypt');

async function initializeApp() {
  try {
    // Test DB connection
    await db.query('SELECT 1');
    console.log('Database connected successfully');

    // Create default admin if not exists
    const [admins] = await db.query("SELECT id FROM users WHERE username = 'admin' LIMIT 1");
    if (admins.length === 0) {
      const hash = await bcrypt.hash('admin123', 12);
      await db.query(
        `INSERT INTO users (full_name, username, password_hash, role, is_active, created_at, updated_at)
         VALUES ('Administrator', 'admin', ?, 'admin', 1, NOW(), NOW())`,
        [hash]
      );
      console.log('Default admin created: admin / admin123');
    }

    app.listen(PORT, () => {
      console.log(`Vaidya Herbals CRM running on port ${PORT}`);
      console.log(`Visit: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize app:', err.message);
    process.exit(1);
  }
}

initializeApp();
