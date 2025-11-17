const blockchainService = require('../services/BlockchainService');

/**
 * StudentController - Handles all student-related requests
 */
class StudentController {
  
  /**
   * Create a new student
   */
  static create(req, res) {
    try {
      const { name, rollNo, classId } = req.body;
      
      if (!name || !rollNo || !classId) {
        return res.status(400).json({ 
          error: 'Student name, roll number, and class ID are required' 
        });
      }

      const student = blockchainService.createStudent(name, rollNo, classId);
      
      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: student
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get all students (optionally filter by class or department)
   */
  static getAll(req, res) {
    try {
      const { classId, deptId } = req.query;
      const students = blockchainService.getAllStudents(
        classId || null, 
        deptId || null
      );
      
      res.json({
        success: true,
        count: students.length,
        data: students
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get student by ID
   */
  static getById(req, res) {
    try {
      const { id } = req.params;
      const student = blockchainService.getStudent(id);
      
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
      
      res.json({
        success: true,
        data: student
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Update student
   */
  static update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const student = blockchainService.updateStudent(id, updates);
      
      res.json({
        success: true,
        message: 'Student updated successfully',
        data: student
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Delete student
   */
  static delete(req, res) {
    try {
      const { id } = req.params;
      
      const student = blockchainService.deleteStudent(id);
      
      res.json({
        success: true,
        message: 'Student deleted successfully',
        data: student
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Search students
   */
  static search(req, res) {
    try {
      const { query, classId, deptId } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
      }
      
      const results = blockchainService.searchStudents(
        query, 
        classId || null, 
        deptId || null
      );
      
      res.json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get student's attendance history
   */
  static getAttendance(req, res) {
    try {
      const { id } = req.params;
      const attendance = blockchainService.getStudentAttendance(id);
      
      res.json({
        success: true,
        data: attendance
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = StudentController;
