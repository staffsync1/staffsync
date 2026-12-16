import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import payrollRoutes from './routes/payrollRoutes.js';
import shiftRoutes from './routes/shiftRoutes.js';
import performanceRoutes from './routes/performanceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import directoryRoutes from './routes/directoryRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// We sit behind a hosting proxy (Render) — trust the first proxy hop
app.set('trust proxy', 1);

// Resolve paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Standard Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (avatars)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// In production, serve the built React app from the same origin (one public URL)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
const serveClient = process.env.NODE_ENV === 'production' && fs.existsSync(clientDist);

if (serveClient) {
  app.use(express.static(clientDist));
} else {
  // Welcome API Route (in production, '/' serves the React app instead)
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Welcome to the StaffSync HRMS API!'
    });
  });
}

// Health check for hosting platforms / uptime monitors
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'StaffSync API is healthy',
    data: { uptime: Math.round(process.uptime()) }
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/leave-balances', leaveRoutes); // balances endpoint alias
app.use('/api/payroll', payrollRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/directory', directoryRoutes);
app.use('/api/stats', statsRoutes);

// SPA fallback: any non-API GET returns the React app (React Router handles the rest).
// Registered AFTER the API mounts so unknown /api/* routes still return 404 JSON.
if (serveClient) {
  app.get(/^\/(?!api\/)(?!uploads\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

export default app;
