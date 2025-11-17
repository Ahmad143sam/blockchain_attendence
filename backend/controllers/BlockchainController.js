const blockchainService = require('../services/BlockchainService');

/**
 * BlockchainController - Handles blockchain validation and exploration
 */
class BlockchainController {
  
  /**
   * Validate all blockchains
   */
  static validateAll(req, res) {
    try {
      const report = blockchainService.validateAllChains();
      
      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get blockchain hierarchy for visualization
   */
  static getHierarchy(req, res) {
    try {
      const hierarchy = blockchainService.getBlockchainHierarchy();
      
      res.json({
        success: true,
        data: hierarchy
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get system statistics
   */
  static getStats(req, res) {
    try {
      const stats = blockchainService.getSystemStats();
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get activity logs
   */
  static getLogs(req, res) {
    try {
      const { limit } = req.query;
      const logs = blockchainService.getActivityLogs(
        limit ? parseInt(limit) : 100
      );
      
      res.json({
        success: true,
        count: logs.length,
        data: logs
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = BlockchainController;
