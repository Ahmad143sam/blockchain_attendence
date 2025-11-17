const express = require('express');
const DepartmentController = require('../controllers/DepartmentController');
const ClassController = require('../controllers/ClassController');
const StudentController = require('../controllers/StudentController');
const AttendanceController = require('../controllers/AttendanceController');
const BlockchainController = require('../controllers/BlockchainController');

const router = express.Router();

// ==================== DEPARTMENT ROUTES ====================
router.post('/departments', DepartmentController.create);
router.get('/departments', DepartmentController.getAll);
router.get('/departments/search', DepartmentController.search);
router.get('/departments/:id', DepartmentController.getById);
router.put('/departments/:id', DepartmentController.update);
router.delete('/departments/:id', DepartmentController.delete);

// ==================== CLASS ROUTES ====================
router.post('/classes', ClassController.create);
router.get('/classes', ClassController.getAll);
router.get('/classes/search', ClassController.search);
router.get('/classes/:id', ClassController.getById);
router.put('/classes/:id', ClassController.update);
router.delete('/classes/:id', ClassController.delete);

// ==================== STUDENT ROUTES ====================
router.post('/students', StudentController.create);
router.get('/students', StudentController.getAll);
router.get('/students/search', StudentController.search);
router.get('/students/:id', StudentController.getById);
router.get('/students/:id/attendance', StudentController.getAttendance);
router.put('/students/:id', StudentController.update);
router.delete('/students/:id', StudentController.delete);

// ==================== ATTENDANCE ROUTES ====================
router.post('/attendance/mark', AttendanceController.mark);
router.post('/attendance/mark-bulk', AttendanceController.markBulk);
router.get('/attendance/today/class/:classId', AttendanceController.getTodayByClass);
router.get('/attendance/today/department/:deptId', AttendanceController.getTodayByDepartment);
router.get('/attendance/student/:studentId', AttendanceController.getStudentHistory);

// ==================== BLOCKCHAIN ROUTES ====================
router.get('/blockchain/validate', BlockchainController.validateAll);
router.get('/blockchain/hierarchy', BlockchainController.getHierarchy);
router.get('/blockchain/stats', BlockchainController.getStats);
router.get('/blockchain/logs', BlockchainController.getLogs);

module.exports = router;
