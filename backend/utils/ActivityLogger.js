/**
 * ActivityLogger - Tracks all system operations
 * Logs all CRUD operations, blockchain actions, and validations
 */
class ActivityLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs
  }

  /**
   * Log an activity
   */
  log(message, type = 'info', entityId = null) {
    const logEntry = {
      id: `LOG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type: type,
      message: message,
      entityId: entityId
    };

    this.logs.unshift(logEntry); // Add to beginning

    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Also console log
    console.log(`[${logEntry.timestamp}] [${type.toUpperCase()}] ${message}`);

    return logEntry;
  }

  /**
   * Get recent logs
   */
  getLogs(limit = 100) {
    return this.logs.slice(0, limit);
  }

  /**
   * Get logs by type
   */
  getLogsByType(type, limit = 100) {
    return this.logs
      .filter(log => log.type === type)
      .slice(0, limit);
  }

  /**
   * Get logs by entity
   */
  getLogsByEntity(entityId, limit = 100) {
    return this.logs
      .filter(log => log.entityId === entityId)
      .slice(0, limit);
  }

  /**
   * Search logs
   */
  searchLogs(query, limit = 100) {
    const lowerQuery = query.toLowerCase();
    return this.logs
      .filter(log => 
        log.message.toLowerCase().includes(lowerQuery) ||
        log.type.toLowerCase().includes(lowerQuery)
      )
      .slice(0, limit);
  }

  /**
   * Clear all logs
   */
  clearLogs() {
    this.logs = [];
    this.log('Logs cleared', 'system');
  }
}

module.exports = ActivityLogger;
