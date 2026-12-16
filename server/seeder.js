import dotenv from 'dotenv';
import User from './models/User.js';
import Employee from './models/Employee.js';
import Department from './models/Department.js';
import Attendance from './models/Attendance.js';
import Leave from './models/Leave.js';
import Payroll from './models/Payroll.js';
import { Shift, ShiftAssignment } from './models/Shift.js';
import PerformanceReview from './models/PerformanceReview.js';
import Notification from './models/Notification.js';
import Announcement from './models/Announcement.js';
import connectDB, { stopDB } from './config/db.js';

dotenv.config();

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
};

const seed = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Employee.deleteMany({}),
      Department.deleteMany({}),
      Attendance.deleteMany({}),
      Leave.deleteMany({}),
      Payroll.deleteMany({}),
      Shift.deleteMany({}),
      ShiftAssignment.deleteMany({}),
      PerformanceReview.deleteMany({}),
      Notification.deleteMany({}),
      Announcement.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // ---------- Users ----------
    const users = await User.create([
      { name: 'System Admin', email: 'admin@staffsync.com', password: 'admin123', role: 'admin' },
      { name: 'Sarah Hughes', email: 'hr@staffsync.com', password: 'hr12345', role: 'hr' },
      { name: 'David Chen', email: 'manager@staffsync.com', password: 'manager123', role: 'manager' },
      { name: 'John Carter', email: 'emp1@staffsync.com', password: 'employee123', role: 'employee' },
      { name: 'Emily Davis', email: 'emp2@staffsync.com', password: 'employee123', role: 'employee' },
      { name: 'Michael Brown', email: 'emp3@staffsync.com', password: 'employee123', role: 'employee' },
      { name: 'Priya Sharma', email: 'emp4@staffsync.com', password: 'employee123', role: 'employee' },
      { name: 'Alex Kim', email: 'emp5@staffsync.com', password: 'employee123', role: 'employee' }
    ]);
    const [adminUser, hrUser, managerUser, emp1, emp2, emp3, emp4, emp5] = users;
    console.log(`Created ${users.length} users`);

    // ---------- Departments ----------
    const departments = await Department.create([
      { name: 'Engineering', description: 'Software development and infrastructure' },
      { name: 'Marketing', description: 'Brand, growth and communications' },
      { name: 'Finance', description: 'Accounting, budgeting and payroll' },
      { name: 'Operations', description: 'Day-to-day business operations' },
      { name: 'Human Resources', description: 'People operations and recruiting' }
    ]);
    const [eng, mkt, fin, ops, hrDept] = departments;
    console.log(`Created ${departments.length} departments`);

    // ---------- Employees ----------
    const employees = await Employee.create([
      {
        user: adminUser._id, employeeId: 'EMP-0001', designation: 'Administrator',
        department: ops._id, dateOfJoining: daysAgo(700), employmentStatus: 'active',
        phone: '+1-555-0100', baseSalary: 9500, currency: 'USD'
      },
      {
        user: hrUser._id, employeeId: 'EMP-0002', designation: 'HR Manager',
        department: hrDept._id, dateOfJoining: daysAgo(600), employmentStatus: 'active',
        phone: '+1-555-0101', baseSalary: 7500, currency: 'USD'
      },
      {
        user: managerUser._id, employeeId: 'EMP-0003', designation: 'Engineering Manager',
        department: eng._id, dateOfJoining: daysAgo(550), employmentStatus: 'active',
        phone: '+1-555-0102', baseSalary: 8500, currency: 'USD'
      },
      {
        user: emp1._id, employeeId: 'EMP-0004', designation: 'Frontend Developer',
        department: eng._id, manager: null, dateOfJoining: daysAgo(400), employmentStatus: 'active',
        phone: '+1-555-0103', baseSalary: 5500, currency: 'USD'
      },
      {
        user: emp2._id, employeeId: 'EMP-0005', designation: 'Backend Developer',
        department: eng._id, dateOfJoining: daysAgo(350), employmentStatus: 'active',
        phone: '+1-555-0104', baseSalary: 5800, currency: 'USD'
      },
      {
        user: emp3._id, employeeId: 'EMP-0006', designation: 'Marketing Specialist',
        department: mkt._id, dateOfJoining: daysAgo(300), employmentStatus: 'active',
        phone: '+1-555-0105', baseSalary: 4800, currency: 'USD'
      },
      {
        user: emp4._id, employeeId: 'EMP-0007', designation: 'Financial Analyst',
        department: fin._id, dateOfJoining: daysAgo(250), employmentStatus: 'active',
        phone: '+1-555-0106', baseSalary: 5200, currency: 'USD'
      },
      {
        user: emp5._id, employeeId: 'EMP-0008', designation: 'UI/UX Designer',
        department: eng._id, dateOfJoining: daysAgo(200), employmentStatus: 'probation',
        phone: '+1-555-0107', baseSalary: 4500, currency: 'USD'
      }
    ]);

    // Assign manager: engineers report to EMP-0003, others to HR
    const managerEmp = employees[2];
    await Employee.updateMany(
      { _id: { $in: [employees[3]._id, employees[4]._id, employees[7]._id] } },
      { manager: managerEmp._id }
    );
    await Employee.updateMany(
      { _id: { $in: [employees[5]._id, employees[6]._id] } },
      { manager: employees[1]._id }
    );
    // Department heads
    await Department.updateOne({ _id: eng._id }, { head: managerEmp._id });
    await Department.updateOne({ _id: hrDept._id }, { head: employees[1]._id });

    console.log(`Created ${employees.length} employees`);

    // ---------- Attendance (last 10 working days for all employees) ----------
    const attendanceDocs = [];
    for (let d = 10; d >= 1; d--) {
      const date = daysAgo(d);
      const day = date.getDay();
      if (day === 0 || day === 6) continue; // skip weekends

      for (let i = 3; i < employees.length; i++) {
        const emp = employees[i];
        const checkInHour = 9;
        const checkInMinute = Math.floor(Math.random() * 45); // 09:00–09:44
        const isLate = checkInMinute > 30;
        const checkIn = new Date(date);
        checkIn.setHours(checkInHour, checkInMinute, 0, 0);
        const checkOut = new Date(date);
        checkOut.setHours(17, Math.floor(Math.random() * 59), 0, 0);

        // ~10% random absence
        const absent = Math.random() < 0.1;
        attendanceDocs.push({
          employee: emp._id,
          date,
          checkIn: absent ? null : checkIn,
          checkOut: absent ? null : checkOut,
          status: absent ? 'absent' : (isLate ? 'late' : 'present'),
          hoursWorked: absent ? 0 : Math.round(((checkOut - checkIn) / 3600000) * 100) / 100
        });
      }
    }
    await Attendance.insertMany(attendanceDocs);
    console.log(`Created ${attendanceDocs.length} attendance records`);

    // ---------- Leaves ----------
    const leaves = await Leave.create([
      {
        employee: employees[3]._id, type: 'casual',
        fromDate: daysAgo(-3), toDate: daysAgo(-1), days: 3,
        reason: 'Family event out of town', status: 'approved',
        reviewedBy: hrUser._id, reviewComment: 'Approved by HR'
      },
      {
        employee: employees[4]._id, type: 'sick',
        fromDate: daysAgo(-2), toDate: daysAgo(-2), days: 1,
        reason: 'Flu symptoms, need rest', status: 'pending'
      },
      {
        employee: employees[5]._id, type: 'annual',
        fromDate: daysAgo(-10), toDate: daysAgo(-6), days: 5,
        reason: 'Planned vacation', status: 'approved',
        reviewedBy: managerUser._id, reviewComment: 'Enjoy your break!'
      },
      {
        employee: employees[6]._id, type: 'casual',
        fromDate: daysAgo(5), toDate: daysAgo(4), days: 2,
        reason: 'Personal work', status: 'pending'
      },
      {
        employee: employees[7]._id, type: 'unpaid',
        fromDate: daysAgo(-20), toDate: daysAgo(-19), days: 2,
        reason: 'Extended weekend', status: 'rejected',
        reviewedBy: hrUser._id, reviewComment: 'Project deadline conflict'
      }
    ]);
    console.log(`Created ${leaves.length} leave records`);

    // ---------- Shifts ----------
    const shifts = await Shift.create([
      { name: 'Morning Shift', startTime: '09:00', endTime: '17:00', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], description: 'Standard business hours' },
      { name: 'Evening Shift', startTime: '13:00', endTime: '21:00', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], description: 'Afternoon coverage' },
      { name: 'Night Shift', startTime: '21:00', endTime: '05:00', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], description: 'Overnight maintenance' }
    ]);

    const assignments = await ShiftAssignment.create([
      { employee: employees[3]._id, shift: shifts[0]._id, startDate: daysAgo(100), assignedBy: hrUser._id },
      { employee: employees[4]._id, shift: shifts[0]._id, startDate: daysAgo(100), assignedBy: hrUser._id },
      { employee: employees[5]._id, shift: shifts[1]._id, startDate: daysAgo(80), assignedBy: hrUser._id },
      { employee: employees[7]._id, shift: shifts[0]._id, startDate: daysAgo(50), assignedBy: hrUser._id }
    ]);
    console.log(`Created ${shifts.length} shifts, ${assignments.length} assignments`);

    // ---------- Payroll (current + last 2 months) ----------
    const now = new Date();
    const payrollDocs = [];
    for (let back = 0; back <= 2; back++) {
      const month = now.getMonth() + 1 - back;
      const year = month <= 0 ? now.getFullYear() - 1 : now.getFullYear();
      const adjustedMonth = month <= 0 ? month + 12 : month;

      for (const emp of employees) {
        if (!emp.baseSalary) continue;
        const allowances = [{ type: 'Housing Allowance', amount: Math.round(emp.baseSalary * 0.1) }];
        const deductions = [
          { type: 'Income Tax', amount: Math.round(emp.baseSalary * 0.12) },
          { type: 'Insurance', amount: 150 }
        ];
        const gross = emp.baseSalary + allowances[0].amount;
        const totalDed = deductions.reduce((a, b) => a + b.amount, 0);

        payrollDocs.push({
          employee: emp._id,
          month: adjustedMonth,
          year,
          baseSalary: emp.baseSalary,
          allowances,
          bonuses: [],
          deductions,
          grossPay: gross,
          totalDeductions: totalDed,
          netPay: gross - totalDed,
          status: back === 0 ? 'processed' : 'paid',
          paidOn: back === 0 ? null : daysAgo(15 - back),
          paymentMethod: 'Bank Transfer',
          currency: emp.currency || 'USD'
        });
      }
    }
    await Payroll.insertMany(payrollDocs);
    console.log(`Created ${payrollDocs.length} payroll records`);

    // ---------- Performance Reviews ----------
    const reviews = await PerformanceReview.create([
      {
        employee: employees[3]._id, reviewer: managerUser._id, period: '2026-Q3',
        ratings: { goals: 4, communication: 4, teamwork: 5, punctuality: 4, productivity: 4 },
        overallScore: 4.2,
        strengths: 'Consistently delivers features on time, great team player',
        improvements: 'Could improve documentation habits',
        comments: 'Solid performer this quarter', status: 'shared'
      },
      {
        employee: employees[4]._id, reviewer: managerUser._id, period: '2026-Q3',
        ratings: { goals: 5, communication: 3, teamwork: 4, punctuality: 5, productivity: 5 },
        overallScore: 4.4,
        strengths: 'Excellent problem solving, very reliable',
        improvements: 'Share knowledge more proactively in team meetings',
        comments: 'Top contributor on backend services', status: 'shared'
      },
      {
        employee: employees[5]._id, reviewer: hrUser._id, period: '2026-Q3',
        ratings: { goals: 3, communication: 4, teamwork: 4, punctuality: 3, productivity: 3 },
        overallScore: 3.4,
        strengths: 'Creative campaigns, positive attitude',
        improvements: 'Punctuality needs improvement',
        comments: 'Good potential, keep it up', status: 'completed'
      }
    ]);
    console.log(`Created ${reviews.length} performance reviews`);

    // ---------- Notifications ----------
    const notifications = await Notification.create([
      { user: emp1._id, title: 'Leave Approved', message: 'Your casual leave (3 day(s)) has been approved', type: 'leave', link: '/leave' },
      { user: emp1._id, title: 'Payslip Ready', message: 'Your payslip for last month is now available', type: 'payroll', link: '/payroll/me' },
      { user: emp2._id, title: 'New Leave Request', message: 'A teammate applied for sick leave', type: 'leave', link: '/leave/approvals', isRead: true },
      { user: hrUser._id, title: 'New Leave Request', message: 'Emily Davis applied for 1 day(s) of sick leave', type: 'leave', link: '/leave/approvals' },
      { user: managerUser._id, title: 'New Leave Request', message: 'Michael Brown applied for 2 day(s) of casual leave', type: 'leave', link: '/leave/approvals' }
    ]);
    console.log(`Created ${notifications.length} notifications`);

    // ---------- Announcements ----------
    const announcements = await Announcement.create([
      {
        title: 'Q4 Company All-Hands Meeting',
        body: 'Join us this Friday at 3 PM in the main auditorium for the quarterly all-hands. We will cover company results, upcoming projects, and team highlights.',
        author: adminUser._id, audience: 'all', priority: 'high'
      },
      {
        title: 'New Health Insurance Policy',
        body: 'Updated health insurance coverage is now effective for all active employees. Check the HR portal for the detailed policy document.',
        author: hrUser._id, audience: 'all', priority: 'normal'
      },
      {
        title: 'Engineering Deploy Freeze',
        body: 'No production deploys between Dec 24 and Jan 2 except for critical security fixes. Plan your releases accordingly.',
        author: managerUser._id, audience: 'department', department: eng._id, priority: 'urgent'
      }
    ]);
    console.log(`Created ${announcements.length} announcements`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\nDemo accounts:');
    console.log('  Admin:    admin@staffsync.com    / admin123');
    console.log('  HR:       hr@staffsync.com      / hr12345');
    console.log('  Manager:  manager@staffsync.com / manager123');
    console.log('  Employee: emp1@staffsync.com    / employee123');

    await stopDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
