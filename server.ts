import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { MongoClient, type Db } from 'mongodb';
import { createServer as createViteServer } from 'vite';

dotenv.config();

type UserRole = 'student' | 'teacher' | 'admin';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  identifier: string;
  yearOrTitle: string;
  bio: string;
  skills: string[];
  officeHours?: string;
  phone?: string;
  accountStatus: 'active' | 'suspended';
  joinedAt: string;
  updatedAt: string;
}

interface AuthRequest extends Request {
  user?: Omit<StoredUser, 'passwordHash'>;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/unisphere';
const DB_NAME = process.env.MONGODB_DB_NAME || 'unisphere';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

let mongoClient: MongoClient | null = null;
let database: Db | null = null;

async function getDb(): Promise<Db> {
  if (database) return database;
  mongoClient = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoClient.connect();
  database = mongoClient.db(DB_NAME);

  // Create safe unique indexes once on connection
  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('users').createIndex({ id: 1 }, { unique: true }),
    database.collection('teacherEmails').createIndex({ email: 1 }, { unique: true }),
  ]);

  return database;
}

// ---------------------------------------------------------
// Security Helpers (Password Hashing, Signed Bearer Tokens, Input Safety)
// ---------------------------------------------------------
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(userId: string, role: UserRole): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, role, exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { uid: string; role: UserRole } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      role?: UserRole;
      exp?: number;
    };
    if (!decoded.uid || !decoded.role || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return { uid: decoded.uid, role: decoded.role };
  } catch {
    return null;
  }
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

// Reject NoSQL operator keys ($gt, $where, etc.) and dotted keys recursively
function hasUnsafeKey(val: unknown): boolean {
  if (Array.isArray(val)) return val.some(hasUnsafeKey);
  if (isPlainObject(val)) {
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor') {
        return true;
      }
      if (hasUnsafeKey(v)) return true;
    }
  }
  return false;
}

function sanitizeId(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) return null;
  return trimmed;
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim().toLowerCase();
  if (clean.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return null;
  return clean;
}

function toSafeUser(user: StoredUser): Omit<StoredUser, 'passwordHash'> {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

function toPublicUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    department: user.department,
    identifier: user.identifier,
    yearOrTitle: user.yearOrTitle,
    accountStatus: user.accountStatus,
  };
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

// ---------------------------------------------------------
// Middleware
// ---------------------------------------------------------
async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice(7).trim();
  const parsed = verifyToken(token);
  if (!parsed) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  try {
    const db = await getDb();
    const user = await db.collection<StoredUser>('users').findOne({ id: parsed.uid });
    if (!user || user.accountStatus === 'suspended') {
      res.status(403).json({ error: 'Account unavailable or suspended.' });
      return;
    }
    req.user = toSafeUser(user);
    next();
  } catch {
    res.status(503).json({ error: 'Database unavailable. Make sure MongoDB is running.' });
  }
}

function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    next();
  };
}

// Explicit collection allowlist matching UNI SPHERE modules
const ALLOWED_COLLECTIONS = new Set([
  'departments',
  'semesters',
  'courses',
  'labs',
  'attendance',
  'assignments',
  'submissions',
  'quizzes',
  'grades',
  'courseDiscussions',
  'announcements',
  'resources',
  'marketplace',
  'lostFound',
  'events',
  'societies',
  'teammates',
  'conversations',
  'complaints',
  'auditLogs',
  'notifications',
  'settings',
]);

const STAFF_WRITE_ONLY = new Set([
  'attendance',
  'assignments',
  'quizzes',
  'grades',
  'announcements',
  'auditLogs',
  'notifications',
]);

const ADMIN_WRITE_ONLY = new Set(['departments', 'semesters', 'courses', 'labs', 'societies']);

const CS_COURSE_SHELLS = [
  {
    id: 'course_os',
    orderNumber: '01',
    title: 'Operating Systems',
    labId: 'lab_os',
    labTitle: 'OS Lab',
    description:
      'Configurable course shell for process management, concurrency, scheduling, memory management, and file systems.',
    labOverview:
      'Separate laboratory module for Operating Systems practical tasks, manuals, lab attendance, submissions, and lab marks.',
  },
  {
    id: 'course_ca',
    orderNumber: '02',
    title: 'Computer Architecture',
    labId: 'lab_ca',
    labTitle: 'Computer Architecture Lab',
    description:
      'Configurable course shell for instruction set architecture, processor datapaths, pipelining, cache hierarchy, and performance analysis.',
    labOverview:
      'Separate laboratory module for Computer Architecture exercises, manuals, lab attendance, submissions, and evaluations.',
  },
  {
    id: 'course_mad',
    orderNumber: '03',
    title: 'Mobile Application Development',
    labId: 'lab_mad',
    labTitle: 'Mobile App Development Lab',
    description:
      'Configurable course shell for mobile interface architecture, state management, device capabilities, networking, and deployment practices.',
    labOverview:
      'Separate laboratory module for hands-on mobile app builds, task instructions, submissions, and instructor feedback.',
  },
  {
    id: 'course_web',
    orderNumber: '04',
    title: 'Web Technologies',
    labId: 'lab_web',
    labTitle: 'Web Technologies Lab',
    description:
      'Configurable course shell for modern web standards, frontend architecture, backend APIs, authentication, databases, and web security.',
    labOverview:
      'Separate laboratory module for Web Technologies practical sessions, source submissions, and lab assessments.',
  },
  {
    id: 'course_psy',
    orderNumber: '05',
    title: 'Psychology',
    labId: 'lab_psy',
    labTitle: 'Practical Activities / Lab',
    description:
      'Configurable course shell for foundational psychological concepts, cognition, human behavior, research ethics, and applied analysis.',
    labOverview:
      'Optional practical activities and seminar lab workspace for observations, exercises, and guided reflections.',
  },
  {
    id: 'course_hci',
    orderNumber: '06',
    title: 'Human Computer Interaction (HCI) & Computer Graphics',
    labId: 'lab_hci',
    labTitle: 'HCI and Graphics Lab',
    description:
      'Configurable course shell for usability engineering, interaction design, prototyping, 2D/3D rendering pipelines, and visual computing.',
    labOverview:
      'Separate laboratory module for usability studies, graphics rendering tasks, lab manuals, submissions, and practical marks.',
  },
];

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic request safety headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & DB Check
  app.get('/api/health', async (_req, res) => {
    try {
      const db = await getDb();
      await db.command({ ping: 1 });
      const adminExists = (await db.collection('users').countDocuments({ role: 'admin' })) > 0;
      res.json({ ok: true, database: 'mongodb', dbName: DB_NAME, adminInitialized: adminExists });
    } catch {
      res.status(503).json({
        ok: false,
        database: 'mongodb',
        error: 'Could not connect to MongoDB. Ensure MongoDB is running locally or check MONGODB_URI.',
      });
    }
  });

  // One-time safe Admin bootstrap (permanently locks once an admin account exists)
  app.post('/api/auth/bootstrap-admin', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!email || name.length < 2 || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid name, email, and password (min 8 chars).' });
      return;
    }

    try {
      const db = await getDb();
      const existingAdmin = await db.collection<StoredUser>('users').findOne({ role: 'admin' });
      if (existingAdmin) {
        res.status(409).json({ error: 'Administrator account has already been initialized.' });
        return;
      }

      const now = new Date().toISOString();
      const user: StoredUser = {
        id: makeId('usr_adm'),
        name: name.slice(0, 120),
        email,
        passwordHash: hashPassword(password),
        role: 'admin',
        department: 'Office of Academic Operations',
        identifier: 'ADM-001',
        yearOrTitle: 'University Administrator',
        bio: 'Administrator managing courses, teacher emails, and campus operations.',
        skills: [],
        accountStatus: 'active',
        joinedAt: now.slice(0, 10),
        updatedAt: now,
      };
      await db.collection<StoredUser>('users').insertOne(user);
      const token = signToken(user.id, user.role);
      res.status(201).json({ token, user: toSafeUser(user) });
    } catch {
      res.status(500).json({ error: 'Could not initialize administrator account.' });
    }
  });

  // Public Student Registration (strictly role: 'student')
  app.post('/api/auth/register-student', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const department =
      typeof req.body?.department === 'string' && req.body.department.trim()
        ? req.body.department.trim().slice(0, 120)
        : 'Computer Science';
    const identifier =
      typeof req.body?.identifier === 'string' && req.body.identifier.trim()
        ? req.body.identifier.trim().toUpperCase().slice(0, 40)
        : `STU-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    if (!email || name.length < 2 || password.length < 8) {
      res.status(400).json({ error: 'Enter a valid name, email, and password (min 8 chars).' });
      return;
    }

    try {
      const db = await getDb();
      const exists = await db.collection<StoredUser>('users').findOne({ email });
      if (exists) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }
      const now = new Date().toISOString();
      const user: StoredUser = {
        id: makeId('usr_stu'),
        name: name.slice(0, 120),
        email,
        passwordHash: hashPassword(password),
        role: 'student',
        department,
        identifier,
        yearOrTitle: `Student · ${department}`,
        bio: `Student member in ${department}.`,
        skills: [],
        accountStatus: 'active',
        joinedAt: now.slice(0, 10),
        updatedAt: now,
      };
      await db.collection<StoredUser>('users').insertOne(user);
      const token = signToken(user.id, user.role);
      res.status(201).json({ token, user: toSafeUser(user) });
    } catch {
      res.status(500).json({ error: 'Registration failed.' });
    }
  });

  // Pre-Approved Teacher Direct Registration (ONLY allowed if email is in teacherEmails allowlist)
  app.post('/api/auth/register-teacher', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!email || password.length < 8) {
      res.status(400).json({ error: 'Enter your approved teacher email and a password (min 8 chars).' });
      return;
    }

    try {
      const db = await getDb();
      const allowEntry = await db.collection('teacherEmails').findOne({ email });
      if (!allowEntry) {
        res.status(403).json({
          error:
            'This email is not yet added under Pre-Approved Teachers. Ask Admin to add your email first.',
        });
        return;
      }
      const exists = await db.collection<StoredUser>('users').findOne({ email });
      if (exists) {
        res.status(409).json({ error: 'Account already exists. Please use Teacher Sign In.' });
        return;
      }
      const now = new Date().toISOString();
      const dept =
        typeof allowEntry.department === 'string' && allowEntry.department.trim()
          ? allowEntry.department.trim()
          : 'Computer Science';
      const displayName =
        name.length >= 2
          ? name.slice(0, 120)
          : typeof allowEntry.name === 'string' && allowEntry.name.trim()
            ? allowEntry.name.trim().slice(0, 120)
            : email.split('@')[0];

      const user: StoredUser = {
        id: makeId('usr_tch'),
        name: displayName,
        email,
        passwordHash: hashPassword(password),
        role: 'teacher',
        department: dept,
        identifier: `FAC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        yearOrTitle: `Teacher · ${dept}`,
        bio: `Faculty member in ${dept}.`,
        skills: [],
        accountStatus: 'active',
        joinedAt: now.slice(0, 10),
        updatedAt: now,
      };
      await db.collection<StoredUser>('users').insertOne(user);
      const token = signToken(user.id, user.role);
      res.status(201).json({ token, user: toSafeUser(user) });
    } catch {
      res.status(500).json({ error: 'Could not register teacher account.' });
    }
  });

  // Role-Aware Login
  app.post('/api/auth/login', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const expectedRole = req.body?.expectedRole as UserRole | undefined;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    try {
      const db = await getDb();
      const user = await db.collection<StoredUser>('users').findOne({ email });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      if (user.accountStatus === 'suspended') {
        res.status(403).json({ error: 'This account has been suspended by Administration.' });
        return;
      }
      if (expectedRole === 'teacher' && user.role === 'student') {
        res.status(403).json({
          error: 'This account is a Student account. Please use Student Login.',
        });
        return;
      }
      if (expectedRole === 'admin' && user.role !== 'admin') {
        res.status(403).json({
          error: 'This account does not have Administrator access.',
        });
        return;
      }

      const token = signToken(user.id, user.role);
      res.json({ token, user: toSafeUser(user) });
    } catch {
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  // Admin Pre-Approved Teacher Email Allowlist
  app.get('/api/teacher-emails', requireAuth, requireRole('admin'), async (_req, res) => {
    const db = await getDb();
    const list = await db
      .collection('teacherEmails')
      .find({}, { projection: { _id: 0 } })
      .sort({ addedAt: -1 })
      .limit(200)
      .toArray();
    res.json({ items: list });
  });

  app.post('/api/teacher-emails', requireAuth, requireRole('admin'), async (req: AuthRequest, res) => {
    const email = normalizeEmail(req.body?.email);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const department =
      typeof req.body?.department === 'string' && req.body.department.trim()
        ? req.body.department.trim().slice(0, 120)
        : 'Computer Science';

    if (!email) {
      res.status(400).json({ error: 'Enter a valid teacher email.' });
      return;
    }

    const entry = {
      id: email,
      email,
      name,
      department,
      addedByName: req.user?.name || 'Admin',
      addedAt: new Date().toISOString().slice(0, 10),
    };

    const db = await getDb();
    await db
      .collection('teacherEmails')
      .updateOne({ email }, { $set: entry }, { upsert: true });
    res.status(201).json({ item: entry });
  });

  app.delete('/api/teacher-emails/:email', requireAuth, requireRole('admin'), async (req, res) => {
    const email = normalizeEmail(req.params.email);
    if (!email) {
      res.status(400).json({ error: 'Invalid email.' });
      return;
    }
    const db = await getDb();
    await db.collection('teacherEmails').deleteOne({ email });
    res.json({ ok: true });
  });

  // Users Directory & Profile Updates
  app.get('/api/users', requireAuth, async (req: AuthRequest, res) => {
    const db = await getDb();
    const users = await db
      .collection<StoredUser>('users')
      .find({})
      .limit(200)
      .toArray();
    if (req.user?.role === 'admin') {
      res.json({ items: users.map(toSafeUser) });
      return;
    }
    res.json({ items: users.map(toPublicUser) });
  });

  app.patch('/api/users/me', requireAuth, async (req: AuthRequest, res) => {
    if (!req.user || hasUnsafeKey(req.body)) {
      res.status(400).json({ error: 'Invalid profile update.' });
      return;
    }
    const allowed: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    for (const key of ['name', 'department', 'yearOrTitle', 'bio', 'officeHours', 'phone']) {
      if (typeof req.body?.[key] === 'string') {
        allowed[key] = req.body[key].trim().slice(0, 400);
      }
    }
    if (Array.isArray(req.body?.skills)) {
      allowed.skills = req.body.skills
        .filter((s: unknown): s is string => typeof s === 'string')
        .map((s: string) => s.trim().slice(0, 40))
        .slice(0, 20);
    }

    const db = await getDb();
    await db.collection<StoredUser>('users').updateOne({ id: req.user.id }, { $set: allowed });
    const updated = await db.collection<StoredUser>('users').findOne({ id: req.user.id });
    res.json({ user: updated ? toSafeUser(updated) : null });
  });

  app.patch('/api/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
    const targetId = sanitizeId(req.params.id);
    const nextRole = req.body?.role as UserRole;
    if (!targetId || !['student', 'teacher', 'admin'].includes(nextRole)) {
      res.status(400).json({ error: 'Invalid user ID or role.' });
      return;
    }
    const db = await getDb();
    await db
      .collection<StoredUser>('users')
      .updateOne({ id: targetId }, { $set: { role: nextRole, updatedAt: new Date().toISOString() } });
    res.json({ ok: true });
  });

  app.patch('/api/users/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
    const targetId = sanitizeId(req.params.id);
    const nextStatus = req.body?.accountStatus;
    if (!targetId || !['active', 'suspended'].includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid user ID or status.' });
      return;
    }
    const db = await getDb();
    await db
      .collection<StoredUser>('users')
      .updateOne(
        { id: targetId },
        { $set: { accountStatus: nextStatus, updatedAt: new Date().toISOString() } }
      );
    res.json({ ok: true });
  });

  // Explicit Admin One-Click Setup for 6 CS Courses & Linked Labs
  app.post('/api/courses/init-cs', requireAuth, requireRole('admin'), async (req: AuthRequest, res) => {
    const db = await getDb();
    const now = new Date().toISOString();

    await db.collection('departments').updateOne(
      { id: 'dept_cs' },
      {
        $set: {
          id: 'dept_cs',
          name: 'Computer Science',
          code: 'CS',
          description:
            'Primary configured department housing the six core course shells and linked laboratory modules.',
        },
      },
      { upsert: true }
    );

    await db.collection('semesters').updateOne(
      { id: 'sem_active' },
      {
        $set: {
          id: 'sem_active',
          name: 'Current Academic Term (Configurable)',
          status: 'Active',
        },
      },
      { upsert: true }
    );

    for (const shell of CS_COURSE_SHELLS) {
      await db.collection('courses').updateOne(
        { id: shell.id },
        {
          $setOnInsert: {
            id: shell.id,
            orderNumber: shell.orderNumber,
            title: shell.title,
            code: null,
            creditHours: null,
            departmentId: 'dept_cs',
            semesterId: 'sem_active',
            description: shell.description,
            instructorId: null,
            instructorName: null,
            syllabusSummary: '',
            scheduleNote: 'Not yet configured',
            hasLab: true,
            labId: shell.labId,
            gradingScheme: { configured: false, separateLabMarks: true },
            enrolledStudentIds: [],
            status: 'Pending Configuration',
            updatedAt: now,
          },
        },
        { upsert: true }
      );
      await db.collection('labs').updateOne(
        { id: shell.labId },
        {
          $setOnInsert: {
            id: shell.labId,
            courseId: shell.id,
            title: shell.labTitle,
            overview: shell.labOverview,
            instructorId: null,
            instructorName: null,
            schedule: 'Not yet configured',
            room: 'Not yet assigned',
            instructions: 'Lab instructions and manuals will appear once uploaded by the assigned instructor.',
            tasks: [],
            updatedAt: now,
          },
        },
        { upsert: true }
      );
    }

    const courses = await db.collection('courses').find({}, { projection: { _id: 0 } }).toArray();
    const labs = await db.collection('labs').find({}, { projection: { _id: 0 } }).toArray();
    res.json({ ok: true, courses, labs });
  });

  // Strict Role-Scoped Collection Endpoints
  app.get('/api/collections/:name', requireAuth, async (req: AuthRequest, res) => {
    const colName = req.params.name;
    if (!ALLOWED_COLLECTIONS.has(colName) || !req.user) {
      res.status(404).json({ error: 'Collection not found.' });
      return;
    }

    const db = await getDb();
    const role = req.user.role;
    const uid = req.user.id;
    let filter: Record<string, unknown> = {};

    if (colName === 'auditLogs' && role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    if (colName === 'settings') {
      filter = { id: uid };
    } else if (role === 'student') {
      if (colName === 'attendance' || colName === 'submissions') {
        filter = { studentId: uid };
      } else if (colName === 'grades') {
        filter = { studentId: uid, published: true };
      } else if (colName === 'complaints') {
        filter = { submittedById: uid };
      } else if (colName === 'notifications') {
        filter = { userId: uid };
      } else if (colName === 'conversations') {
        filter = { participantIds: uid };
      }
    } else if (role === 'teacher') {
      if (colName === 'complaints') {
        filter = { submittedById: uid };
      } else if (colName === 'notifications') {
        filter = { userId: uid };
      } else if (colName === 'conversations') {
        filter = { participantIds: uid };
      }
    }

    const items = await db
      .collection(colName)
      .find(filter, { projection: { _id: 0 } })
      .limit(200)
      .toArray();
    res.json({ items });
  });

  app.post('/api/collections/:name', requireAuth, async (req: AuthRequest, res) => {
    const colName = req.params.name;
    if (!ALLOWED_COLLECTIONS.has(colName) || !req.user || !isPlainObject(req.body) || hasUnsafeKey(req.body)) {
      res.status(400).json({ error: 'Invalid collection or payload.' });
      return;
    }

    const role = req.user.role;
    if (ADMIN_WRITE_ONLY.has(colName) && role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    if (STAFF_WRITE_ONLY.has(colName) && role === 'student') {
      res.status(403).json({ error: 'Teacher or Admin access required.' });
      return;
    }

    const docId = sanitizeId(String(req.body.id || makeId(colName.slice(0, 3))));
    if (!docId) {
      res.status(400).json({ error: 'Invalid document id.' });
      return;
    }

    const payload: Record<string, unknown> = {
      ...req.body,
      id: docId,
      updatedAt: new Date().toISOString(),
    };

    // Enforce server-side author/owner stamping on sensitive student writes
    if (colName === 'submissions' && role === 'student') {
      payload.studentId = req.user.id;
      payload.obtainedMarks = null;
      payload.status = 'Submitted';
    }
    if (colName === 'complaints') {
      payload.submittedById = req.user.id;
      if (role !== 'admin') payload.status = 'Submitted';
    }
    if (colName === 'settings') {
      payload.id = req.user.id;
    }
    if (colName === 'conversations') {
      const participants = Array.isArray(payload.participantIds) ? payload.participantIds : [];
      if (!participants.includes(req.user.id)) {
        res.status(403).json({ error: 'You must be a participant in the conversation.' });
        return;
      }
    }

    const db = await getDb();
    const existingDoc = await db
      .collection<Record<string, unknown>>(colName)
      .findOne({ id: payload.id });

    if (colName === 'auditLogs' && existingDoc) {
      res.status(403).json({ error: 'Audit logs are immutable and cannot be overwritten.' });
      return;
    }

    if (existingDoc && role !== 'admin') {
      const uid = req.user.id;
      if (colName === 'submissions' && existingDoc.status === 'Graded' && role === 'student') {
        res.status(403).json({ error: 'Graded submissions cannot be modified.' });
        return;
      }
      if (colName === 'conversations') {
        const existingParticipants = Array.isArray(existingDoc.participantIds)
          ? existingDoc.participantIds
          : [];
        if (!existingParticipants.includes(uid)) {
          res.status(403).json({ error: 'You cannot modify another user conversation.' });
          return;
        }
        payload.participantIds = existingParticipants;
      } else if (
        ['complaints', 'marketplace', 'lostFound', 'teammates', 'resources', 'courseDiscussions', 'submissions'].includes(colName)
      ) {
        const isOwner =
          existingDoc.authorId === uid ||
          existingDoc.uploadedById === uid ||
          existingDoc.sellerId === uid ||
          existingDoc.reporterId === uid ||
          existingDoc.submittedById === uid ||
          existingDoc.studentId === uid;
        if (!isOwner && !(role === 'teacher' && colName === 'submissions')) {
          res.status(403).json({ error: 'You do not have permission to edit this record.' });
          return;
        }
      } else if (colName === 'settings' && existingDoc.id !== uid) {
        res.status(403).json({ error: 'You can only update your own settings.' });
        return;
      }
    }

    await db
      .collection(colName)
      .updateOne({ id: payload.id }, { $set: payload }, { upsert: true });
    res.status(201).json({ item: payload });
  });

  app.delete('/api/collections/:name/:id', requireAuth, async (req: AuthRequest, res) => {
    const colName = req.params.name;
    const docId = sanitizeId(req.params.id);
    if (!ALLOWED_COLLECTIONS.has(colName) || !docId || !req.user) {
      res.status(400).json({ error: 'Invalid request.' });
      return;
    }
    if (colName === 'auditLogs') {
      res.status(403).json({ error: 'Audit logs are immutable and cannot be deleted.' });
      return;
    }

    const db = await getDb();
    const existing = await db.collection<Record<string, unknown>>(colName).findOne({ id: docId });
    if (!existing) {
      res.status(404).json({ error: 'Item not found.' });
      return;
    }

    const isAdmin = req.user.role === 'admin';
    const uid = req.user.id;
    const owns =
      existing.authorId === uid ||
      existing.uploadedById === uid ||
      existing.sellerId === uid ||
      existing.reporterId === uid ||
      existing.submittedById === uid;

    if (!isAdmin && !owns) {
      res.status(403).json({ error: 'You do not have permission to delete this item.' });
      return;
    }

    await db.collection(colName).deleteOne({ id: docId });
    res.json({ ok: true });
  });

  // Frontend Serving (Vite dev middleware in dev, confined dist/ in prod)
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UNI SPHERE local server running at http://localhost:${PORT}`);
    console.log(`MongoDB URI target: ${MONGODB_URI.replace(/\/\/[^@]+@/, '//***@')}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
