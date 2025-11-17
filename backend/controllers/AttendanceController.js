const blockchainService = require('../services/BlockchainService');

/**
 * AttendanceController - Handles all attendance-related requests
 */
class AttendanceController {
  
  /**
   * Mark attendance for a student
   */
  static mark(req, res) {
    try {
      const { studentId, status, date } = req.body;
      
      if (!studentId || !status) {
        return res.status(400).json({ 
          error: 'Student ID and attendance status are required' 
        });
      }

      const result = blockchainService.markAttendance(
        studentId, 
        status, 
        date || null
      );
      
      res.status(201).json({
        success: true,
        message: 'Attendance marked successfully',
        data: result
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Mark attendance for multiple students (bulk)
   */
  static markBulk(req, res) {
    try {
      const { attendanceRecords } = req.body;
      
      if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
        return res.status(400).json({ 
          error: 'Attendance records array is required' 
        });
      }

      const results = [];
      const errors = [];

      for (const record of attendanceRecords) {
        try {
          const result = blockchainService.markAttendance(
            record.studentId,
            record.status,
            record.date || null
          );
          results.push(result);
        } catch (error) {
          errors.push({
            studentId: record.studentId,
            error: error.message
          });
        }
      }
      
      res.status(201).json({
        success: true,
        message: 'Bulk attendance marked',
        data: {
          successful: results.length,
          failed: errors.length,
          results: results,
          errors: errors
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get today's attendance for a class
   */
  static getTodayByClass(req, res) {
    try {
      const { classId } = req.params;
      const attendance = blockchainService.getTodayAttendanceByClass(classId);
      
      res.json({
        success: true,
        count: attendance.length,
        data: attendance
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get today's attendance for entire department
   */
  static getTodayByDepartment(req, res) {
    try {
      const { deptId } = req.params;
      const attendance = blockchainService.getTodayAttendanceByDepartment(deptId);
      
      res.json({
        success: true,
        count: attendance.length,
        data: attendance
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get attendance history for a student
   */
  static getStudentHistory(req, res) {
    try {
      const { studentId } = req.params;
      const attendance = blockchainService.getStudentAttendance(studentId);
      
      res.json({
        success: true,
        data: attendance
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = AttendanceController;
