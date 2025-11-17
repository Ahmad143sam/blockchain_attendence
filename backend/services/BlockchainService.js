const Blockchain = require('../models/Blockchain');
const ActivityLogger = require('../utils/ActivityLogger');

/**
 * BlockchainService - Manages all three layers of blockchain
 * Layer 1: Departments
 * Layer 2: Classes (children of Departments)
 * Layer 3: Students (children of Classes)
 */
class BlockchainService {
  constructor() {
    // Storage for all blockchains
    this.departments = new Map(); // dept_id -> Blockchain
    this.classes = new Map();      // class_id -> Blockchain
    this.students = new Map();     // student_id -> Blockchain
    
    // Metadata storage
    this.departmentMeta = new Map(); // dept_id -> { name, status, createdAt, ... }
    this.classMeta = new Map();      // class_id -> { name, deptId, status, ... }
    this.studentMeta = new Map();    // student_id -> { name, rollNo, classId, ... }
    
    // Activity logger
    this.logger = new ActivityLogger();
    
    // Initialize with default data
    this.initializeDefaultData();
  }

  /**
   * Initialize default departments, classes, and students
   */
  initializeDefaultData() {
    // Create two departments
    const dept1 = this.createDepartment('School of Computing');
    const dept2 = this.createDepartment('School of Software Engineering');

    // Create 5 classes for each department
    for (let i = 1; i <= 5; i++) {
      const class1 = this.createClass(`Class ${i}`, dept1.id);
      const class2 = this.createClass(`Class ${i}`, dept2.id);

      // Create 5 students for each class (can add more via UI)
      for (let j = 1; j <= 5; j++) {
        this.createStudent(
          `Student ${j}`,
          `${dept1.id.substring(0, 10)}-C${i}-S${j.toString().padStart(3, '0')}`,
          class1.id
        );
        
        this.createStudent(
          `Student ${j}`,
          `${dept2.id.substring(0, 10)}-C${i}-S${j.toString().padStart(3, '0')}`,
          class2.id
        );
      }
    }

    this.logger.log('System initialized with default data', 'system');
  }

  // ==================== DEPARTMENT OPERATIONS ====================

  /**
   * Create a new department (Layer 1)
   */
  createDepartment(name) {
    const deptId = `DEPT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create department blockchain
    const deptChain = new Blockchain(name, 'department', null);
    this.departments.set(deptId, deptChain);
    
    // Store metadata
    const metadata = {
      id: deptId,
      name: name,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.departmentMeta.set(deptId, metadata);
    
    // Add creation block
    deptChain.addBlock([{
      type: 'department_created',
      deptId: deptId,
      name: name,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Department created: ${name}`, 'department', deptId);
    
    return metadata;
  }

  /**
   * Update department - adds new block (no modification)
   */
  updateDepartment(deptId, updates) {
    const deptChain = this.departments.get(deptId);
    const metadata = this.departmentMeta.get(deptId);
    
    if (!deptChain || !metadata) {
      throw new Error('Department not found');
    }

    // Update metadata
    Object.assign(metadata, updates, { updatedAt: new Date().toISOString() });
    
    // Add update block to blockchain
    deptChain.addBlock([{
      type: 'department_updated',
      deptId: deptId,
      updates: updates,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Department updated: ${metadata.name}`, 'department', deptId);
    
    return metadata;
  }

  /**
   * Delete department - adds deletion block (no actual deletion)
   */
  deleteDepartment(deptId) {
    const deptChain = this.departments.get(deptId);
    const metadata = this.departmentMeta.get(deptId);
    
    if (!deptChain || !metadata) {
      throw new Error('Department not found');
    }

    // Mark as deleted in metadata
    metadata.status = 'deleted';
    metadata.deletedAt = new Date().toISOString();
    
    // Add deletion block
    deptChain.addBlock([{
      type: 'department_deleted',
      deptId: deptId,
      name: metadata.name,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Department deleted: ${metadata.name}`, 'department', deptId);
    
    return metadata;
  }

  /**
   * Get all active departments
   */
  getAllDepartments() {
    const departments = [];
    
    for (const [id, metadata] of this.departmentMeta.entries()) {
      if (metadata.status === 'active') {
        const chain = this.departments.get(id);
        departments.push({
          ...metadata,
          blockCount: chain.chain.length,
          isValid: chain.isValid(),
          latestHash: chain.getLatestBlock().hash
        });
      }
    }
    
    return departments;
  }

  /**
   * Get department by ID
   */
  getDepartment(deptId) {
    const metadata = this.departmentMeta.get(deptId);
    const chain = this.departments.get(deptId);
    
    if (!metadata || !chain) {
      return null;
    }
    
    return {
      ...metadata,
      blockCount: chain.chain.length,
      isValid: chain.isValid(),
      latestHash: chain.getLatestBlock().hash,
      blockchain: chain.toJSON()
    };
  }

  /**
   * Search departments by name
   */
  searchDepartments(query) {
    const results = [];
    
    for (const [id, metadata] of this.departmentMeta.entries()) {
      if (metadata.status === 'active' && 
          metadata.name.toLowerCase().includes(query.toLowerCase())) {
        const chain = this.departments.get(id);
        results.push({
          ...metadata,
          blockCount: chain.chain.length,
          isValid: chain.isValid()
        });
      }
    }
    
    return results;
  }

  // ==================== CLASS OPERATIONS ====================

  /**
   * Create a new class (Layer 2 - child of Department)
   */
  createClass(name, deptId) {
    const deptChain = this.departments.get(deptId);
    
    if (!deptChain) {
      throw new Error('Department not found');
    }

    const classId = `CLASS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Get parent department's latest hash
    const parentHash = deptChain.getLatestBlock().hash;
    
    // Create class blockchain with parent hash
    const classChain = new Blockchain(name, 'class', parentHash);
    this.classes.set(classId, classChain);
    
    // Store metadata
    const metadata = {
      id: classId,
      name: name,
      deptId: deptId,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.classMeta.set(classId, metadata);
    
    // Add creation block
    classChain.addBlock([{
      type: 'class_created',
      classId: classId,
      name: name,
      deptId: deptId,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Class created: ${name} in dept ${deptId}`, 'class', classId);
    
    return metadata;
  }

  /**
   * Update class - adds new block
   */
  updateClass(classId, updates) {
    const classChain = this.classes.get(classId);
    const metadata = this.classMeta.get(classId);
    
    if (!classChain || !metadata) {
      throw new Error('Class not found');
    }

    // Update metadata
    Object.assign(metadata, updates, { updatedAt: new Date().toISOString() });
    
    // Add update block
    classChain.addBlock([{
      type: 'class_updated',
      classId: classId,
      updates: updates,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Class updated: ${metadata.name}`, 'class', classId);
    
    return metadata;
  }

  /**
   * Delete class - adds deletion block
   */
  deleteClass(classId) {
    const classChain = this.classes.get(classId);
    const metadata = this.classMeta.get(classId);
    
    if (!classChain || !metadata) {
      throw new Error('Class not found');
    }

    // Mark as deleted
    metadata.status = 'deleted';
    metadata.deletedAt = new Date().toISOString();
    
    // Add deletion block
    classChain.addBlock([{
      type: 'class_deleted',
      classId: classId,
      name: metadata.name,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Class deleted: ${metadata.name}`, 'class', classId);
    
    return metadata;
  }

  /**
   * Get all active classes (optionally filter by department)
   */
  getAllClasses(deptId = null) {
    const classes = [];
    
    for (const [id, metadata] of this.classMeta.entries()) {
      if (metadata.status === 'active') {
        if (!deptId || metadata.deptId === deptId) {
          const chain = this.classes.get(id);
          classes.push({
            ...metadata,
            blockCount: chain.chain.length,
            isValid: chain.isValid(),
            latestHash: chain.getLatestBlock().hash
          });
        }
      }
    }
    
    return classes;
  }

  /**
   * Get class by ID
   */
  getClass(classId) {
    const metadata = this.classMeta.get(classId);
    const chain = this.classes.get(classId);
    
    if (!metadata || !chain) {
      return null;
    }
    
    return {
      ...metadata,
      blockCount: chain.chain.length,
      isValid: chain.isValid(),
      latestHash: chain.getLatestBlock().hash,
      blockchain: chain.toJSON()
    };
  }

  /**
   * Search classes by name
   */
  searchClasses(query, deptId = null) {
    const results = [];
    
    for (const [id, metadata] of this.classMeta.entries()) {
      if (metadata.status === 'active' && 
          metadata.name.toLowerCase().includes(query.toLowerCase())) {
        if (!deptId || metadata.deptId === deptId) {
          const chain = this.classes.get(id);
          results.push({
            ...metadata,
            blockCount: chain.chain.length,
            isValid: chain.isValid()
          });
        }
      }
    }
    
    return results;
  }

  // ==================== STUDENT OPERATIONS ====================

  /**
   * Create a new student (Layer 3 - child of Class)
   */
  createStudent(name, rollNo, classId) {
    const classChain = this.classes.get(classId);
    const classMeta = this.classMeta.get(classId);
    
    if (!classChain || !classMeta) {
      throw new Error('Class not found');
    }

    const studentId = `STU_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Get parent class's latest hash
    const parentHash = classChain.getLatestBlock().hash;
    
    // Create student blockchain with parent hash
    const studentChain = new Blockchain(`${name} (${rollNo})`, 'student', parentHash);
    this.students.set(studentId, studentChain);
    
    // Store metadata
    const metadata = {
      id: studentId,
      name: name,
      rollNo: rollNo,
      classId: classId,
      deptId: classMeta.deptId,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.studentMeta.set(studentId, metadata);
    
    // Add creation block
    studentChain.addBlock([{
      type: 'student_created',
      studentId: studentId,
      name: name,
      rollNo: rollNo,
      classId: classId,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Student created: ${name} (${rollNo})`, 'student', studentId);
    
    return metadata;
  }

  /**
   * Update student - adds new block
   */
  updateStudent(studentId, updates) {
    const studentChain = this.students.get(studentId);
    const metadata = this.studentMeta.get(studentId);
    
    if (!studentChain || !metadata) {
      throw new Error('Student not found');
    }

    // Update metadata
    Object.assign(metadata, updates, { updatedAt: new Date().toISOString() });
    
    // Add update block
    studentChain.addBlock([{
      type: 'student_updated',
      studentId: studentId,
      updates: updates,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Student updated: ${metadata.name}`, 'student', studentId);
    
    return metadata;
  }

  /**
   * Delete student - adds deletion block
   */
  deleteStudent(studentId) {
    const studentChain = this.students.get(studentId);
    const metadata = this.studentMeta.get(studentId);
    
    if (!studentChain || !metadata) {
      throw new Error('Student not found');
    }

    // Mark as deleted
    metadata.status = 'deleted';
    metadata.deletedAt = new Date().toISOString();
    
    // Add deletion block
    studentChain.addBlock([{
      type: 'student_deleted',
      studentId: studentId,
      name: metadata.name,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(`Student deleted: ${metadata.name}`, 'student', studentId);
    
    return metadata;
  }

  /**
   * Get all active students (optionally filter by class or department)
   */
  getAllStudents(classId = null, deptId = null) {
    const students = [];
    
    for (const [id, metadata] of this.studentMeta.entries()) {
      if (metadata.status === 'active') {
        let include = true;
        
        if (classId && metadata.classId !== classId) include = false;
        if (deptId && metadata.deptId !== deptId) include = false;
        
        if (include) {
          const chain = this.students.get(id);
          students.push({
            ...metadata,
            blockCount: chain.chain.length,
            isValid: chain.isValid(),
            latestHash: chain.getLatestBlock().hash
          });
        }
      }
    }
    
    return students;
  }

  /**
   * Get student by ID
   */
  getStudent(studentId) {
    const metadata = this.studentMeta.get(studentId);
    const chain = this.students.get(studentId);
    
    if (!metadata || !chain) {
      return null;
    }
    
    return {
      ...metadata,
      blockCount: chain.chain.length,
      isValid: chain.isValid(),
      latestHash: chain.getLatestBlock().hash,
      blockchain: chain.toJSON()
    };
  }

  /**
   * Search students by name or roll number
   */
  searchStudents(query, classId = null, deptId = null) {
    const results = [];
    const lowerQuery = query.toLowerCase();
    
    for (const [id, metadata] of this.studentMeta.entries()) {
      if (metadata.status === 'active') {
        const matchesQuery = 
          metadata.name.toLowerCase().includes(lowerQuery) ||
          metadata.rollNo.toLowerCase().includes(lowerQuery);
        
        if (matchesQuery) {
          let include = true;
          
          if (classId && metadata.classId !== classId) include = false;
          if (deptId && metadata.deptId !== deptId) include = false;
          
          if (include) {
            const chain = this.students.get(id);
            results.push({
              ...metadata,
              blockCount: chain.chain.length,
              isValid: chain.isValid()
            });
          }
        }
      }
    }
    
    return results;
  }

  // ==================== ATTENDANCE OPERATIONS ====================

  /**
   * Mark attendance for a student
   * Adds attendance block to student's blockchain
   */
  markAttendance(studentId, status, date = null) {
    const studentChain = this.students.get(studentId);
    const studentMeta = this.studentMeta.get(studentId);
    
    if (!studentChain || !studentMeta) {
      throw new Error('Student not found');
    }

    if (!['Present', 'Absent', 'Leave'].includes(status)) {
      throw new Error('Invalid attendance status');
    }

    const attendanceDate = date || new Date().toISOString().split('T')[0];
    
    // Add attendance block
    studentChain.addBlock([{
      type: 'attendance',
      studentId: studentId,
      studentName: studentMeta.name,
      rollNo: studentMeta.rollNo,
      classId: studentMeta.classId,
      deptId: studentMeta.deptId,
      status: status,
      date: attendanceDate,
      timestamp: new Date().toISOString()
    }]);
    
    this.logger.log(
      `Attendance marked: ${studentMeta.name} - ${status} on ${attendanceDate}`,
      'attendance',
      studentId
    );
    
    return {
      studentId,
      status,
      date: attendanceDate,
      blockIndex: studentChain.chain.length - 1
    };
  }

  /**
   * Get attendance history for a student
   */
  getStudentAttendance(studentId) {
    const studentChain = this.students.get(studentId);
    const studentMeta = this.studentMeta.get(studentId);
    
    if (!studentChain || !studentMeta) {
      throw new Error('Student not found');
    }

    const attendanceBlocks = studentChain.chain
      .filter(block => {
        return block.transactions.some(tx => tx.type === 'attendance');
      })
      .map(block => ({
        index: block.index,
        timestamp: block.timestamp,
        hash: block.hash,
        prevHash: block.prevHash,
        nonce: block.nonce,
        data: block.transactions[0]
      }));
    
    return {
      student: studentMeta,
      totalRecords: attendanceBlocks.length,
      records: attendanceBlocks
    };
  }

  /**
   * Get today's attendance for a class
   */
  getTodayAttendanceByClass(classId) {
    const today = new Date().toISOString().split('T')[0];
    const classStudents = this.getAllStudents(classId);
    
    const attendance = classStudents.map(student => {
      const chain = this.students.get(student.id);
      const todayAttendance = chain.chain
        .filter(block => {
          return block.transactions.some(tx => 
            tx.type === 'attendance' && tx.date === today
          );
        })
        .map(block => block.transactions[0]);
      
      return {
        ...student,
        attendance: todayAttendance.length > 0 ? todayAttendance[0].status : 'Not Marked'
      };
    });
    
    return attendance;
  }

  /**
   * Get today's attendance for entire department
   */
  getTodayAttendanceByDepartment(deptId) {
    const today = new Date().toISOString().split('T')[0];
    const deptStudents = this.getAllStudents(null, deptId);
    
    const attendance = deptStudents.map(student => {
      const chain = this.students.get(student.id);
      const todayAttendance = chain.chain
        .filter(block => {
          return block.transactions.some(tx => 
            tx.type === 'attendance' && tx.date === today
          );
        })
        .map(block => block.transactions[0]);
      
      return {
        ...student,
        attendance: todayAttendance.length > 0 ? todayAttendance[0].status : 'Not Marked'
      };
    });
    
    return attendance;
  }

  // ==================== VALIDATION OPERATIONS ====================

  /**
   * Validate entire system - all three layers
   * Returns detailed validation report
   */
  validateAllChains() {
    const report = {
      timestamp: new Date().toISOString(),
      overallValid: true,
      departments: [],
      classes: [],
      students: [],
      errors: []
    };

    // Validate all department chains
    for (const [deptId, deptChain] of this.departments.entries()) {
      const deptMeta = this.departmentMeta.get(deptId);
      const isValid = deptChain.isValid();
      
      report.departments.push({
        id: deptId,
        name: deptMeta.name,
        isValid: isValid,
        blockCount: deptChain.chain.length
      });
      
      if (!isValid) {
        report.overallValid = false;
        report.errors.push(`Department chain invalid: ${deptMeta.name}`);
      }
    }

    // Validate all class chains
    for (const [classId, classChain] of this.classes.entries()) {
      const classMeta = this.classMeta.get(classId);
      const isValid = classChain.isValid();
      
      // Check parent link
      const deptChain = this.departments.get(classMeta.deptId);
      const parentHashValid = classChain.chain[0].prevHash === deptChain.getLatestBlock().hash;
      
      report.classes.push({
        id: classId,
        name: classMeta.name,
        deptId: classMeta.deptId,
        isValid: isValid && parentHashValid,
        blockCount: classChain.chain.length,
        parentHashValid: parentHashValid
      });
      
      if (!isValid || !parentHashValid) {
        report.overallValid = false;
        report.errors.push(`Class chain invalid: ${classMeta.name}`);
      }
    }

    // Validate all student chains
    for (const [studentId, studentChain] of this.students.entries()) {
      const studentMeta = this.studentMeta.get(studentId);
      const isValid = studentChain.isValid();
      
      // Check parent link
      const classChain = this.classes.get(studentMeta.classId);
      const parentHashValid = studentChain.chain[0].prevHash === classChain.getLatestBlock().hash;
      
      report.students.push({
        id: studentId,
        name: studentMeta.name,
        rollNo: studentMeta.rollNo,
        classId: studentMeta.classId,
        isValid: isValid && parentHashValid,
        blockCount: studentChain.chain.length,
        parentHashValid: parentHashValid
      });
      
      if (!isValid || !parentHashValid) {
        report.overallValid = false;
        report.errors.push(`Student chain invalid: ${studentMeta.name}`);
      }
    }

    this.logger.log(
      `Full validation: ${report.overallValid ? 'PASSED' : 'FAILED'}`,
      'validation'
    );

    return report;
  }

  /**
   * Get complete blockchain hierarchy for visualization
   */
  getBlockchainHierarchy() {
    const hierarchy = {
      departments: []
    };

    for (const [deptId, deptChain] of this.departments.entries()) {
      const deptMeta = this.departmentMeta.get(deptId);
      
      if (deptMeta.status !== 'active') continue;

      const deptNode = {
        id: deptId,
        name: deptMeta.name,
        type: 'department',
        blockCount: deptChain.chain.length,
        isValid: deptChain.isValid(),
        latestHash: deptChain.getLatestBlock().hash,
        classes: []
      };

      // Get all classes for this department
      for (const [classId, classChain] of this.classes.entries()) {
        const classMeta = this.classMeta.get(classId);
        
        if (classMeta.status !== 'active' || classMeta.deptId !== deptId) continue;

        const classNode = {
          id: classId,
          name: classMeta.name,
          type: 'class',
          blockCount: classChain.chain.length,
          isValid: classChain.isValid(),
          latestHash: classChain.getLatestBlock().hash,
          students: []
        };

        // Get all students for this class
        for (const [studentId, studentChain] of this.students.entries()) {
          const studentMeta = this.studentMeta.get(studentId);
          
          if (studentMeta.status !== 'active' || studentMeta.classId !== classId) continue;

          const studentNode = {
            id: studentId,
            name: studentMeta.name,
            rollNo: studentMeta.rollNo,
            type: 'student',
            blockCount: studentChain.chain.length,
            isValid: studentChain.isValid(),
            latestHash: studentChain.getLatestBlock().hash
          };

          classNode.students.push(studentNode);
        }

        deptNode.classes.push(classNode);
      }

      hierarchy.departments.push(deptNode);
    }

    return hierarchy;
  }

  /**
   * Get activity logs
   */
  getActivityLogs(limit = 100) {
    return this.logger.getLogs(limit);
  }

  /**
   * Get system statistics
   */
  getSystemStats() {
    return {
      departments: {
        total: this.departmentMeta.size,
        active: Array.from(this.departmentMeta.values()).filter(m => m.status === 'active').length
      },
      classes: {
        total: this.classMeta.size,
        active: Array.from(this.classMeta.values()).filter(m => m.status === 'active').length
      },
      students: {
        total: this.studentMeta.size,
        active: Array.from(this.studentMeta.values()).filter(m => m.status === 'active').length
      },
      totalBlocks: 
        Array.from(this.departments.values()).reduce((sum, chain) => sum + chain.chain.length, 0) +
        Array.from(this.classes.values()).reduce((sum, chain) => sum + chain.chain.length, 0) +
        Array.from(this.students.values()).reduce((sum, chain) => sum + chain.chain.length, 0)
    };
  }
}

// Singleton instance
const blockchainService = new BlockchainService();

module.exports = blockchainService;
