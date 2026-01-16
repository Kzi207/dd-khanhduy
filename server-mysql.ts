/**
 * MySQL API Server
 */
import 'dotenv/config';
import express, { Request, Response, NextFunction, Router } from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { testConnection, closePool } from './database/db';
import * as db from './database/db';
import { autoBackup, scheduleBackup, performBackup, restoreBackup, listBackups, BACKUP_DIR, listGoogleSheetBackups, restoreFromGoogleSheet, backupToGoogleSheet } from './database/backup';

const PORT = parseInt(process.env.PORT || '3004');
const API_KEY = process.env.API_KEY || 'kzi207-khoaktck-cncd2511';
const UPLOAD_DIR = path.join(__dirname, 'data', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

const app = express();
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'] }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
  next();
});

// =====================================================
// API KEY AUTHENTICATION MIDDLEWARE
// =====================================================
const authenticateApiKey = (req: Request, res: Response, next: NextFunction) => {
  // Skip auth for static files, status, login and backup endpoints
  if (req.path.startsWith('/uploads') || 
      req.path.startsWith('/img') || 
      req.path === '/status' ||
      req.path === '/login' ||
      req.path.startsWith('/backup')) {
    return next();
  }
  
  const clientKey = req.headers['x-api-key'];
  
  if (clientKey !== API_KEY) {
    console.warn(`[AUTH FAIL] IP: ${req.ip} | Path: ${req.path}`);
    return res.status(403).json({ error: 'Unauthorized: Invalid API Key' });
  }
  
  next();
};

app.use(authenticateApiKey);

// =====================================================
// STATIC FILES (Image uploads)
// =====================================================
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/img', express.static(UPLOAD_DIR));

// =====================================================
// UTILITY FUNCTIONS
// =====================================================
function getBaseUrl(req: Request): string {
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers.host;
  return `${protocol}://${host}`;
}

// =====================================================
// API ROUTES
// =====================================================
const router = Router();

// --- STATUS ---
router.get('/status', (req, res) => {
  res.json({ status: 'ok', mode: 'MySQL Server' });
});

// --- CLASSES ---
router.get('/classes', async (req, res, next) => {
  try {
    const data = await db.getClasses();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/classes', async (req, res, next) => {
  try {
    await db.createClass(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.put('/classes', async (req, res, next) => {
  try {
    const { id, name } = req.body;
    await db.updateClass(id, name);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.delete('/classes', async (req, res, next) => {
  try {
    const id = req.body.id || req.query.id;
    await db.deleteClass(id as string);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- STUDENTS ---
router.get('/students', async (req, res, next) => {
  try {
    const classId = req.query.classId as string | undefined;
    const data = await db.getStudents(classId);
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/students', async (req, res, next) => {
  try {
    const body = req.body;
    
    // Handle batch import (array)
    if (Array.isArray(body)) {
      await db.importStudents(body);
    } else {
      await db.createStudent(body);
    }
    
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.put('/students', async (req, res, next) => {
  try {
    await db.updateStudent(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.delete('/students', async (req, res, next) => {
  try {
    const id = req.body.id || req.query.id;
    await db.deleteStudent(id as string);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- USERS ---
router.get('/users', async (req, res, next) => {
  try {
    const data = await db.getUsers();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/users', async (req, res, next) => {
  try {
    await db.createUser(req.body);
    res.json({ success: true });
  } catch (error: any) {
    if (error.message === 'Username exists') {
      return res.status(400).json({ error: 'Username exists' });
    }
    next(error);
  }
});

router.put('/users', async (req, res, next) => {
  try {
    await db.updateUser(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.delete('/users', async (req, res, next) => {
  try {
    const username = req.body.username || req.query.username;
    await db.deleteUser(username as string);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- USERS BATCH ---
router.post('/users-batch', async (req, res, next) => {
  try {
    const result = await db.createUsersBatch(req.body);
    res.json(result);
  } catch (error) { next(error); }
});

router.post('/users-reset-pass', async (req, res, next) => {
  try {
    const result = await db.resetUsersBatch(req.body);
    res.json(result);
  } catch (error) { next(error); }
});

router.post('/change-password', async (req, res, next) => {
  try {
    const { username, newPassword } = req.body;
    await db.changePassword(username, newPassword);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- SUBJECTS ---
router.get('/subjects', async (req, res, next) => {
  try {
    const data = await db.getSubjects();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/subjects', async (req, res, next) => {
  try {
    await db.createSubject(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.put('/subjects', async (req, res, next) => {
  try {
    await db.updateSubject(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.delete('/subjects', async (req, res, next) => {
  try {
    const id = req.body.id || req.query.id;
    await db.deleteSubject(id as string);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- ACTIVITIES ---
router.get('/activities', async (req, res, next) => {
  try {
    const data = await db.getActivities();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/activities', async (req, res, next) => {
  try {
    await db.createActivity(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- ATTENDANCE ---
router.get('/attendance', async (req, res, next) => {
  try {
    const activityId = req.query.activityId as string | undefined;
    const data = await db.getAttendance(activityId);
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/attendance', async (req, res, next) => {
  try {
    await db.createAttendance(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- GRADES ---
router.get('/grades', async (req, res, next) => {
  try {
    const subjectId = req.query.subjectId as string | undefined;
    const data = await db.getGrades(subjectId);
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/grades', async (req, res, next) => {
  try {
    await db.saveGrade(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- GRADING PERIODS ---
router.get('/grading_periods', async (req, res, next) => {
  try {
    const data = await db.getGradingPeriods();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/grading_periods', async (req, res, next) => {
  try {
    await db.createGradingPeriod(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.put('/grading_periods', async (req, res, next) => {
  try {
    await db.updateGradingPeriod(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.delete('/grading_periods', async (req, res, next) => {
  try {
    const id = req.body.id || req.query.id;
    await db.deleteGradingPeriod(id as string);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- DRL SCORES ---
router.get('/drl_scores', async (req, res, next) => {
  try {
    const data = await db.getDRLScores();
    res.json(data);
  } catch (error) { next(error); }
});

router.post('/drl_scores', async (req, res, next) => {
  try {
    await db.saveDRLScore(req.body);
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- FILE UPLOAD ---
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    const { fileName, fileData, studentId, category } = req.body;
    const file = (req as any).file as Express.Multer.File | undefined;

    let buffer: Buffer | undefined;
    let originalName: string | undefined;

    if (file) {
      buffer = file.buffer;
      originalName = file.originalname;
    } else if (fileName && fileData) {
      buffer = Buffer.from(String(fileData).replace(/^data:image\/\w+;base64,/, ''), 'base64');
      originalName = String(fileName);
    }

    if (!buffer || !originalName) {
      return res.status(400).json({ error: 'Missing data' });
    }

    const extFromMime = (mime?: string) => {
      if (mime === 'image/png') return '.png';
      if (mime === 'image/jpeg') return '.jpg';
      if (mime === 'image/webp') return '.webp';
      return '.bin';
    };

    let ext = path.extname(originalName);
    if (!ext) ext = extFromMime(file?.mimetype);

    let uniqueName: string;
    if (studentId && category) {
      const safeId = String(studentId).replace(/[^a-zA-Z0-9]/g, '');
      const safeCat = String(category).replace(/\./g, '-').replace(/[^a-zA-Z0-9\-]/g, '');
      uniqueName = `${safeId}_${safeCat}_${Date.now()}${ext}`;
    } else {
      uniqueName = `${Date.now()}_${path.basename(originalName, ext)}${ext}`;
    }

    const filePath = path.join(UPLOAD_DIR, uniqueName);
    fs.writeFileSync(filePath, buffer);

    const url = `${getBaseUrl(req)}/img/${uniqueName}`;

    if (studentId && category) {
      await db.saveFileUpload({
        studentId,
        category,
        fileName: originalName,
        filePath,
        fileUrl: url,
      });
    }

    res.json({ success: true, url, url_anh: url });
  } catch (error) { next(error); }
});

// --- DELETE IMAGE ---
router.get('/delimg', async (req, res, next) => {
  try {
    const { tk_sv, muc_danh_gia } = req.query;
    
    if (!tk_sv || !muc_danh_gia) {
      return res.status(400).json({ error: 'Thiếu thông tin' });
    }
    
    const safeId = String(tk_sv).replace(/[^a-zA-Z0-9]/g, '');
    const safeCat = String(muc_danh_gia).replace(/\./g, '-').replace(/[^a-zA-Z0-9\-]/g, '');
    const prefix = `${safeId}_${safeCat}_`;
    
    // Delete from filesystem
    const files = fs.readdirSync(UPLOAD_DIR);
    files.filter(f => f.startsWith(prefix)).forEach(f => {
      fs.unlinkSync(path.join(UPLOAD_DIR, f));
    });
    
    // Delete from database
    await db.deleteFileUploads(safeId, safeCat);
    
    res.json({ success: true });
  } catch (error) { next(error); }
});

// --- GET PROOF IMAGE ---
router.get('/api/get-proof', async (req, res, next) => {
  try {
    const { tk_sv, muc_danh_gia } = req.query;
    
    if (!tk_sv || !muc_danh_gia) {
      return res.status(400).json({ error: 'Thiếu thông tin' });
    }
    
    const safeCat = String(muc_danh_gia).replace(/\./g, '-');
    const prefix = `${tk_sv}_${safeCat}_`;
    
    const files = fs.readdirSync(UPLOAD_DIR);
    const match = files.filter(f => f.startsWith(prefix)).sort().reverse()[0];
    
    if (!match) {
      return res.status(404).json({ error: 'Not found' });
    }
    
    res.json({ url_anh: `${getBaseUrl(req)}/img/${match}` });
  } catch (error) { next(error); }
});

// =====================================================
// LOGIN API
// =====================================================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }
    
    const users = await db.getUsers();
    const user = users.find(u => 
      u.username.toLowerCase() === username.toLowerCase() && 
      u.password === password
    );
    
    if (!user) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
    }
    
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// =====================================================
// BACKUP MANAGEMENT API (Admin Only)
// =====================================================

// List local backups
router.get('/backup/list', async (req, res) => {
  try {
    const backups = listBackups().map(b => ({
      name: b.name,
      size: b.size,
      sizeBytes: b.sizeBytes,
      date: b.date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    }));
    res.json({ success: true, backups });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// Create backup
router.post('/backup/create', async (req, res) => {
  try {
    const file = await performBackup(true); // Also backup to Google Sheet
    res.json({ success: true, file: path.basename(file), filename: path.basename(file) });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// Restore from local file
router.post('/backup/restore', async (req, res) => {
  try {
    const file = req.body?.file || req.body?.filename;
    if (!file) return res.json({ success: false, error: 'Missing file name' });

    const safeFile = path.basename(file);
    const filePath = path.join(BACKUP_DIR, safeFile);
    await restoreBackup(filePath);
    res.json({ success: true });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// Delete local backup
router.delete('/backup/delete', async (req, res) => {
  try {
    const file = req.body?.file || req.body?.filename || req.query?.file || req.query?.filename;
    if (!file) return res.json({ success: false, error: 'Missing file name' });

    const safeFile = path.basename(String(file));
    const filePath = path.join(BACKUP_DIR, safeFile);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ success: true });
    } else {
      res.json({ success: false, error: 'File not found' });
    }
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// List Google Sheet backups
router.get('/backup/gsheet/list', async (req, res) => {
  try {
    if (!process.env.GOOGLE_SHEET_API) {
      return res.json({ success: false, error: 'GOOGLE_SHEET_API not configured' });
    }
    const backups = await listGoogleSheetBackups();
    res.json({ success: true, backups });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// Upload to Google Sheet
router.post('/backup/gsheet/upload', async (req, res) => {
  try {
    const saveLocal = req.body?.saveLocal ?? false;
    const backupFile = await performBackup(saveLocal); // false = cloud only
    res.json({ success: true, file: path.basename(backupFile), filename: path.basename(backupFile), cloud: true });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// Restore from Google Sheet
router.post('/backup/gsheet/restore', async (req, res) => {
  try {
    const sheetName = req.body?.sheetName;
    const backupId = req.body?.id || req.body?.backupId;
    const identifier = backupId || sheetName;

    if (!identifier) return res.json({ success: false, error: 'Missing backup id' });

    await restoreFromGoogleSheet(identifier);
    res.json({ success: true });
  } catch (error: any) {
    res.json({ success: false, error: error.message });
  }
});

// =====================================================
// MOUNT ROUTER
// =====================================================
app.use('/', router);

// =====================================================
// ERROR HANDLER
// =====================================================
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[ERROR]', error.message);
  res.status(500).json({ error: error.message || 'Internal Server Error' });
});

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found' });
});

// =====================================================
// SERVER STARTUP
// =====================================================
async function startServer() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║        MySQL Server Starting...                    ║');
  console.log('╚════════════════════════════════════════════════════╝\n');
  
  // Test database connection
  const connected = await testConnection();
  if (!connected) {
    console.error('[FATAL] Cannot connect to MySQL. Check configuration.');
    process.exit(1);
  }
  
  // Auto backup (mỗi 2 ngày)
  await autoBackup();
  scheduleBackup();
  
  // Start Express server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n[SERVER] Running at http://localhost:${PORT}`);
    console.log(`[DATABASE] MySQL connected`);
    console.log(`[UPLOADS] ${UPLOAD_DIR}`);
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n[SHUTDOWN] Closing connections...');
  await closePool();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n[SHUTDOWN] Closing connections...');
  await closePool();
  process.exit(0);
});

// Run
startServer().catch(console.error);

export default app;
