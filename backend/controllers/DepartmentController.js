const blockchainService = require('../services/BlockchainService');

/**
 * DepartmentController - Handles all department-related requests
 */
class DepartmentController {
  
  /**
   * Create a new department
   */
  static create(req, res) {
    try {
      const { name } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: 'Department name is required' });
      }

      const department = blockchainService.createDepartment(name);
      
      res.status(201).json({
        success: true,
        message: 'Department created successfully',
        data: department
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get all departments
   */
  static getAll(req, res) {
    try {
      const departments = blockchainService.getAllDepartments();
      
      res.json({
        success: true,
        count: departments.length,
        data: departments
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get department by ID
   */
  static getById(req, res) {
    try {
      const { id } = req.params;
      const department = blockchainService.getDepartment(id);
      
      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }
      
      res.json({
        success: true,
        data: department
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Update department
   */
  static update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const department = blockchainService.updateDepartment(id, updates);
      
      res.json({
        success: true,
        message: 'Department updated successfully',
        data: department
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Delete department
   */
  static delete(req, res) {
    try {
      const { id } = req.params;
      
      const department = blockchainService.deleteDepartment(id);
      
      res.json({
        success: true,
        message: 'Department deleted successfully',
        data: department
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Search departments
   */
  static search(req, res) {
    try {
      const { query } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
      }
      
      const results = blockchainService.searchDepartments(query);
      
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

module.exports = DepartmentController;
