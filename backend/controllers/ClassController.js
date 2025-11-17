const blockchainService = require('../services/BlockchainService');

/**
 * ClassController - Handles all class-related requests
 */
class ClassController {
  
  /**
   * Create a new class
   */
  static create(req, res) {
    try {
      const { name, deptId } = req.body;
      
      if (!name || !deptId) {
        return res.status(400).json({ error: 'Class name and department ID are required' });
      }

      const classData = blockchainService.createClass(name, deptId);
      
      res.status(201).json({
        success: true,
        message: 'Class created successfully',
        data: classData
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get all classes (optionally filter by department)
   */
  static getAll(req, res) {
    try {
      const { deptId } = req.query;
      const classes = blockchainService.getAllClasses(deptId || null);
      
      res.json({
        success: true,
        count: classes.length,
        data: classes
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get class by ID
   */
  static getById(req, res) {
    try {
      const { id } = req.params;
      const classData = blockchainService.getClass(id);
      
      if (!classData) {
        return res.status(404).json({ error: 'Class not found' });
      }
      
      res.json({
        success: true,
        data: classData
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Update class
   */
  static update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const classData = blockchainService.updateClass(id, updates);
      
      res.json({
        success: true,
        message: 'Class updated successfully',
        data: classData
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Delete class
   */
  static delete(req, res) {
    try {
      const { id } = req.params;
      
      const classData = blockchainService.deleteClass(id);
      
      res.json({
        success: true,
        message: 'Class deleted successfully',
        data: classData
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Search classes
   */
  static search(req, res) {
    try {
      const { query, deptId } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
      }
      
      const results = blockchainService.searchClasses(query, deptId || null);
      
      res.json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ClassController;
