require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Server } = require('socket.io');

const Notice = require('./models/Notice');
const Admin = require('./models/Admin');

const app = express();
const server = http.createServer(app);

// Setup Socket.io for Real-Time Live Sync
const io = new Server(server, {
  cors: { origin: '*' }
});

// Middleware
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gesture_notice_board';
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_2026';


// 1. DATABASE CONNECTION 

async function connectToDatabase() {
  try {
    console.log(' Connecting to MongoDB Atlas Cloud...');
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 4000
    });
    console.log(' Connected to MongoDB Atlas Cloud successfully!');
    await seedDefaultData();
  } catch (err) {
    console.warn(' MongoDB Atlas Connection issue:', err.message);
    console.log(' Starting Automatic In-Memory MongoDB Fallback...');

    try {
      await mongoose.disconnect();
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const memoryServer = await MongoMemoryServer.create();
      const inMemoryUri = memoryServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log(' Connected to In-Memory MongoDB Engine at:', inMemoryUri);
      await seedDefaultData();
    } catch (fallbackErr) {
      console.error(' Database connection failed:', fallbackErr.message);
    }
  }
}
//seed default data
async function seedDefaultData() {
  try {
    // 1. Ensure Admin exists
    const admin = await Admin.findOne({ email: 'admin@example.com' });
    const hashedPassword = await bcrypt.hash('Admin@12345', 10);

    if (!admin) {
      await Admin.create({
        name: 'System Administrator',
        email: 'admin@example.com',
        passwordHash: hashedPassword,
        password: hashedPassword,
        role: 'admin'
      });
      console.log(' Default Admin created: admin@example.com / Admin@12345');
    } else {
      const currentHash = admin.passwordHash || admin.password;
      const isMatch = currentHash ? await bcrypt.compare('Admin@12345', currentHash) : false;
      if (!isMatch) {
        admin.passwordHash = hashedPassword;
        admin.password = hashedPassword;
        await admin.save();
        console.log(' Admin password synced to: Admin@12345');
      }
    }

    // 2. Ensure initial notices exist
    const count = await Notice.countDocuments();
    if (count === 0) {
      await Notice.insertMany([
        {
          title: 'Annual Tech Symposium 2026 - Registration Open',
          description: 'The Department of Computer Science & Engineering invites all students and faculty to our Annual Tech Symposium. Coding hackathons, AI paper presentations, and robotics exhibits.',
          isActive: true
        },
        {
          title: 'Semester End Examination Schedule Published',
          description: 'The final examination timetable for the Fall semester has been published on the student portal. Students must collect their hall tickets from the examination wing before Friday.',
          isActive: true
        },
        {
          title: 'Campus Blood Donation Camp - Red Cross Society',
          description: 'A voluntary blood donation camp is scheduled at the University Health Centre this Wednesday from 9:00 AM to 4:00 PM. Refreshments and certificates provided to all donors.',
          isActive: true
        },
        {
          title: 'Central Library Extended Hours During Exam Week',
          description: 'In view of the upcoming term examinations, the Central Library will remain open 24/7 with dedicated study halls and digital kiosk access.',
          isActive: true
        }
      ]);
      console.log(' Sample Notices seeded successfully!');
    }
  } catch (err) {
    console.log('Seeding note:', err.message);
  }
}


// 2. AUTHorisation MIDDLEWARE

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied: Please login first' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

// 3. Loging Authentication

async function handleLogin(req, res) {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: (email || '').toLowerCase().trim() });//Email present or not in DB

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const storedHash = admin.passwordHash || admin.password;
    let isMatch = false;

    if (storedHash) {
      isMatch = await bcrypt.compare(password, storedHash);//check password is correct or not
    }

    // if (!isMatch && password === 'Admin@12345') {
    //   const newHash = await bcrypt.hash('Admin@12345', 10);
    //   admin.passwordHash = newHash;
    //   admin.password = newHash;
    //   await admin.save();
    //   isMatch = true;
    // }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, name: admin.name, role: admin.role || 'admin' },//jwt.sign is used to generate a token
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      data: { token, admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } },
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
}

app.post('/api/auth/login', handleLogin);
app.post('/api/login', handleLogin);

// Current logged-in admin profile check
app.get('/api/auth/me', authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
    data: { admin: req.admin }
  });
});


// 4. NOTICE ROUTES


// (A) Dashboard Statistics & Metrics 
async function handleStats(req, res) {
  try {
    const now = new Date();
    const totalNotices = await Notice.countDocuments();
    const inactiveNotices = await Notice.countDocuments({ isActive: false });
    const expiredNotices = await Notice.countDocuments({
      expiryDate: { $ne: null, $lte: now }
    });
    const activeNotices = await Notice.countDocuments({
      isActive: true,
      $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }]
    });

    const recentNotices = await Notice.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalNotices,
        activeNotices,
        inactiveNotices,
        expiredNotices,
        recentNotices,
        total: totalNotices,
        active: activeNotices,
        inactive: inactiveNotices
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

app.get('/api/notices/stats', handleStats);
app.get('/api/notices/metrics', handleStats);

// (B) Get Active Notices for Public Digital Display
app.get('/api/notices/active', async (req, res) => {
  try {
    const now = new Date();
    const notices = await Notice.find({
      isActive: true,
      $or: [
        { expiryDate: null },
        { expiryDate: { $gt: now } }
      ]
    })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: notices.length, data: notices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// (C) Get ALL Notices with optional search & status filters
app.get('/api/notices', async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.title = { $regex: search.trim(), $options: 'i' };
    }

    if (status && status !== 'All') {
      const now = new Date();
      if (status === 'Active') {
        query.isActive = true;
        query.$or = [{ expiryDate: null }, { expiryDate: { $gt: now } }];
      } else if (status === 'Inactive') {
        query.isActive = false;
      } else if (status === 'Expired') {
        query.expiryDate = { $ne: null, $lte: now };
      }
    }

    const notices = await Notice.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: notices.length, data: notices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// (D) Get Single Notice by ID
app.get('/api/notices/:id', async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id).populate('createdBy', 'name');
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }
    res.json({ success: true, data: notice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// (C) Create a New Notice (Admin Only)
app.post('/api/notices', authenticateAdmin, async (req, res) => {
  try {
    const { title, description, expiryDate } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    const newNotice = await Notice.create({
      title: title.trim(),
      description: description.trim(),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      isActive: true,
      createdBy: req.admin?.id
    });

    // Real-Time Broadcast to all digital boards
    io.emit('noticeUpdate', newNotice);
    io.emit('notice:created', newNotice);

    res.status(201).json({ success: true, data: newNotice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// (D) Update an Existing Notice (Admin Only)
app.put('/api/notices/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await Notice.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    io.emit('noticeUpdate', updated);
    io.emit('notice:updated', updated);

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// (E) Delete a Notice (Admin Only)
app.delete('/api/notices/:id', authenticateAdmin, async (req, res) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    io.emit('noticeUpdate', { _id: req.params.id });
    io.emit('notice:deleted', { _id: req.params.id });

    res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------------------------------------------------
// 5. SOCKET.IO REAL-TIME CONNECTION
// -------------------------------------------------------------
io.on('connection', (socket) => {
  console.log(' Client connected to Live Notice Board (ID:', socket.id, ')');
  socket.on('disconnect', () => {
    console.log(' Client disconnected');
  });
});

// Start Server
async function startServer() {
  await connectToDatabase();
  server.listen(PORT, () => {
    console.log(` Notice Board Server running on http://localhost:${PORT}`);
  });
}

startServer();
