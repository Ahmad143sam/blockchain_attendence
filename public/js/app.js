// API Base URL
const API_BASE = '/api';

// Global variables
let scene, camera, renderer, controls;
let currentSection = 'dashboard';

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    console.log('Blockchain Attendance Management System - Initializing...');
    
    // Set today's date for attendance
    document.getElementById('attendance-date').value = new Date().toISOString().split('T')[0];
    
    // Load initial data
    loadDashboard();
    loadDepartments();
    loadClasses();
    loadStudents();
    loadLogs();
    
    // Setup form handlers
    setupFormHandlers();
    
    // Initialize 3D visualization
    init3DVisualization();
    
    console.log('System initialized successfully');
});

// ==================== SECTION NAVIGATION ====================

function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(el => {
        el.style.display = 'none';
    });
    
    // Show selected section
    document.getElementById(`${section}-section`).style.display = 'block';
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    currentSection = section;
    
    // Load section-specific data
    switch(section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'departments':
            loadDepartments();
            break;
        case 'classes':
            loadClasses();
            break;
        case 'students':
            loadStudents();
            break;
        case 'attendance':
            loadAttendanceSection();
            break;
        case 'blockchain':
            loadBlockchainExplorer();
            break;
        case 'logs':
            loadLogs();
            break;
    }
}

// ==================== DASHBOARD ====================

async function loadDashboard() {
    try {
        // Load statistics
        const stats = await fetchAPI('/blockchain/stats');
        if (stats.success) {
            document.getElementById('stat-departments').textContent = stats.data.departments.active;
            document.getElementById('stat-classes').textContent = stats.data.classes.active;
            document.getElementById('stat-students').textContent = stats.data.students.active;
            document.getElementById('stat-blocks').textContent = stats.data.totalBlocks;
        }
        
        // Load and render 3D visualization
        render3DBlockchain();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard', 'danger');
    }
}

// ==================== DEPARTMENTS ====================

async function loadDepartments() {
    try {
        const response = await fetchAPI('/departments');
        if (response.success) {
            renderDepartmentsList(response.data);
            populateDepartmentSelects(response.data);
        }
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

function renderDepartmentsList(departments) {
    const container = document.getElementById('departments-list');
    if (!container) return;
    
    if (departments.length === 0) {
        container.innerHTML = '<p class="text-muted">No departments found</p>';
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-hover">';
    html += '<thead><tr><th>Name</th><th>Blocks</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    
    departments.forEach(dept => {
        html += `
            <tr>
                <td><strong>${dept.name}</strong></td>
                <td><span class="badge bg-secondary">${dept.blockCount} blocks</span></td>
                <td>
                    ${dept.isValid ? 
                        '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Valid</span>' : 
                        '<span class="badge bg-danger"><i class="bi bi-x-circle"></i> Invalid</span>'}
                </td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewDepartmentDetails('${dept.id}')">
                        <i class="bi bi-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="editDepartment('${dept.id}', '${dept.name}')">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteDepartment('${dept.id}')">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

function populateDepartmentSelects(departments) {
    const selects = ['class-dept', 'view-dept'];
    selects.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            let options = '<option value="">Select Department</option>';
            departments.forEach(dept => {
                options += `<option value="${dept.id}">${dept.name}</option>`;
            });
            select.innerHTML = options;
        }
    });
}

async function searchDepartments() {
    const query = document.getElementById('search-departments').value;
    if (!query) {
        loadDepartments();
        return;
    }
    
    try {
        const response = await fetchAPI(`/departments/search?query=${encodeURIComponent(query)}`);
        if (response.success) {
            renderDepartmentsList(response.data);
        }
    } catch (error) {
        console.error('Error searching departments:', error);
    }
}

async function editDepartment(id, currentName) {
    const newName = prompt('Enter new department name:', currentName);
    if (!newName || newName === currentName) return;
    
    try {
        const response = await fetchAPI(`/departments/${id}`, 'PUT', { name: newName });
        if (response.success) {
            showToast('Department updated successfully', 'success');
            loadDepartments();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error updating department', 'danger');
    }
}

async function deleteDepartment(id) {
    if (!confirm('Are you sure you want to delete this department? A deletion block will be added to the blockchain.')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/departments/${id}`, 'DELETE');
        if (response.success) {
            showToast('Department deleted successfully', 'success');
            loadDepartments();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error deleting department', 'danger');
    }
}

async function viewDepartmentDetails(id) {
    try {
        const response = await fetchAPI(`/departments/${id}`);
        if (response.success) {
            const dept = response.data;
            let html = `
                <div class="card">
                    <div class="card-header bg-primary text-white">
                        <h5>${dept.name}</h5>
                    </div>
                    <div class="card-body">
                        <p><strong>ID:</strong> ${dept.id}</p>
                        <p><strong>Status:</strong> ${dept.status}</p>
                        <p><strong>Block Count:</strong> ${dept.blockCount}</p>
                        <p><strong>Valid:</strong> ${dept.isValid ? 'Yes' : 'No'}</p>
                        <p><strong>Latest Hash:</strong> <code>${dept.latestHash}</code></p>
                        
                        <h6 class="mt-3">Blockchain Blocks:</h6>
                        <div style="max-height: 400px; overflow-y: auto;">
            `;
            
            dept.blockchain.blocks.forEach(block => {
                html += renderBlockDetail(block);
            });
            
            html += '</div></div></div>';
            
            // Show in modal or alert
            alert('Department Details:\n\n' + JSON.stringify(dept, null, 2));
        }
    } catch (error) {
        showToast('Error loading department details', 'danger');
    }
}

// ==================== CLASSES ====================

async function loadClasses() {
    try {
        const response = await fetchAPI('/classes');
        if (response.success) {
            renderClassesList(response.data);
            populateClassSelects(response.data);
        }
    } catch (error) {
        console.error('Error loading classes:', error);
    }
}

function renderClassesList(classes) {
    const container = document.getElementById('classes-list');
    if (!container) return;
    
    if (classes.length === 0) {
        container.innerHTML = '<p class="text-muted">No classes found</p>';
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-hover">';
    html += '<thead><tr><th>Name</th><th>Department</th><th>Blocks</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    
    classes.forEach(cls => {
        html += `
            <tr>
                <td><strong>${cls.name}</strong></td>
                <td><span class="badge bg-primary">${cls.deptId}</span></td>
                <td><span class="badge bg-secondary">${cls.blockCount} blocks</span></td>
                <td>
                    ${cls.isValid ? 
                        '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Valid</span>' : 
                        '<span class="badge bg-danger"><i class="bi bi-x-circle"></i> Invalid</span>'}
                </td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewClassDetails('${cls.id}')">
                        <i class="bi bi-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="editClass('${cls.id}', '${cls.name}')">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteClass('${cls.id}')">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

function populateClassSelects(classes) {
    const selects = ['student-class', 'attendance-class', 'view-class', 'filter-students-class'];
    selects.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            let options = id.includes('filter') ? 
                '<option value="">All Classes</option>' : 
                '<option value="">Select Class</option>';
            classes.forEach(cls => {
                options += `<option value="${cls.id}">${cls.name}</option>`;
            });
            select.innerHTML = options;
        }
    });
}

async function searchClasses() {
    const query = document.getElementById('search-classes').value;
    if (!query) {
        loadClasses();
        return;
    }
    
    try {
        const response = await fetchAPI(`/classes/search?query=${encodeURIComponent(query)}`);
        if (response.success) {
            renderClassesList(response.data);
        }
    } catch (error) {
        console.error('Error searching classes:', error);
    }
}

async function editClass(id, currentName) {
    const newName = prompt('Enter new class name:', currentName);
    if (!newName || newName === currentName) return;
    
    try {
        const response = await fetchAPI(`/classes/${id}`, 'PUT', { name: newName });
        if (response.success) {
            showToast('Class updated successfully', 'success');
            loadClasses();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error updating class', 'danger');
    }
}

async function deleteClass(id) {
    if (!confirm('Are you sure you want to delete this class? A deletion block will be added to the blockchain.')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/classes/${id}`, 'DELETE');
        if (response.success) {
            showToast('Class deleted successfully', 'success');
            loadClasses();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error deleting class', 'danger');
    }
}

async function viewClassDetails(id) {
    try {
        const response = await fetchAPI(`/classes/${id}`);
        if (response.success) {
            alert('Class Details:\n\n' + JSON.stringify(response.data, null, 2));
        }
    } catch (error) {
        showToast('Error loading class details', 'danger');
    }
}

// ==================== STUDENTS ====================

async function loadStudents() {
    const classId = document.getElementById('filter-students-class')?.value || null;
    
    try {
        let url = '/students';
        if (classId) url += `?classId=${classId}`;
        
        const response = await fetchAPI(url);
        if (response.success) {
            renderStudentsList(response.data);
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

function renderStudentsList(students) {
    const container = document.getElementById('students-list');
    if (!container) return;
    
    if (students.length === 0) {
        container.innerHTML = '<p class="text-muted">No students found</p>';
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-hover">';
    html += '<thead><tr><th>Name</th><th>Roll No</th><th>Blocks</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    
    students.forEach(student => {
        html += `
            <tr>
                <td><strong>${student.name}</strong></td>
                <td><code>${student.rollNo}</code></td>
                <td><span class="badge bg-secondary">${student.blockCount} blocks</span></td>
                <td>
                    ${student.isValid ? 
                        '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Valid</span>' : 
                        '<span class="badge bg-danger"><i class="bi bi-x-circle"></i> Invalid</span>'}
                </td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewStudentLedger('${student.id}')">
                        <i class="bi bi-book"></i> Ledger
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="editStudent('${student.id}', '${student.name}', '${student.rollNo}')">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.id}')">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

async function searchStudents() {
    const query = document.getElementById('search-students').value;
    if (!query) {
        loadStudents();
        return;
    }
    
    try {
        const response = await fetchAPI(`/students/search?query=${encodeURIComponent(query)}`);
        if (response.success) {
            renderStudentsList(response.data);
        }
    } catch (error) {
        console.error('Error searching students:', error);
    }
}

async function editStudent(id, currentName, currentRoll) {
    const newName = prompt('Enter new student name:', currentName);
    if (!newName) return;
    
    const newRoll = prompt('Enter new roll number:', currentRoll);
    if (!newRoll) return;
    
    try {
        const response = await fetchAPI(`/students/${id}`, 'PUT', { name: newName, rollNo: newRoll });
        if (response.success) {
            showToast('Student updated successfully', 'success');
            loadStudents();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error updating student', 'danger');
    }
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student? A deletion block will be added to the blockchain.')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/students/${id}`, 'DELETE');
        if (response.success) {
            showToast('Student deleted successfully', 'success');
            loadStudents();
            loadDashboard();
        }
    } catch (error) {
        showToast('Error deleting student', 'danger');
    }
}

async function viewStudentLedger(studentId) {
    try {
        const response = await fetchAPI(`/students/${studentId}`);
        if (response.success) {
            const student = response.data;
            
            let html = `
                <div class="mb-3">
                    <h5>${student.name} (${student.rollNo})</h5>
                    <p><strong>Total Blocks:</strong> ${student.blockCount}</p>
                    <p><strong>Blockchain Status:</strong> 
                        ${student.isValid ? 
                            '<span class="badge bg-success">Valid</span>' : 
                            '<span class="badge bg-danger">Invalid</span>'}
                    </p>
                </div>
                <hr>
                <h6>Blockchain Ledger:</h6>
                <div style="max-height: 500px; overflow-y: auto;">
            `;
            
            student.blockchain.blocks.forEach((block, index) => {
                const isGenesis = block.transactions[0]?.type === 'genesis';
                const isAttendance = block.transactions[0]?.type === 'attendance';
                const blockClass = isGenesis ? 'genesis' : (isAttendance ? 'attendance' : '');
                
                html += `
                    <div class="ledger-block ${blockClass}">
                        <div class="block-index">
                            <i class="bi bi-box"></i> Block #${block.index} 
                            ${isGenesis ? '<span class="badge bg-light text-dark">GENESIS</span>' : ''}
                            ${isAttendance ? '<span class="badge bg-light text-dark">ATTENDANCE</span>' : ''}
                        </div>
                        <div class="block-info">
                            <strong>Timestamp:</strong> ${new Date(block.timestamp).toLocaleString()}<br>
                            <strong>Nonce:</strong> ${block.nonce}<br>
                `;
                
                if (isAttendance) {
                    const tx = block.transactions[0];
                    html += `
                        <strong>Date:</strong> ${tx.date}<br>
                        <strong>Status:</strong> <span class="badge bg-${getStatusColor(tx.status)}">${tx.status}</span><br>
                    `;
                }
                
                html += `
                            <div class="block-hash-display">
                                <strong>Hash:</strong><br>${block.hash}<br>
                                <strong>Prev:</strong><br>${block.prevHash}
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
            
            document.getElementById('student-detail-content').innerHTML = html;
            const modal = new bootstrap.Modal(document.getElementById('studentDetailModal'));
            modal.show();
        }
    } catch (error) {
        showToast('Error loading student ledger', 'danger');
    }
}

function getStatusColor(status) {
    switch(status) {
        case 'Present': return 'success';
        case 'Absent': return 'danger';
        case 'Leave': return 'warning';
        default: return 'secondary';
    }
}

// ==================== ATTENDANCE ====================

async function loadAttendanceSection() {
    loadClasses();
}

async function loadAttendanceStudents() {
    const classId = document.getElementById('attendance-class').value;
    if (!classId) {
        document.getElementById('attendance-students-list').innerHTML = '';
        return;
    }
    
    try {
        const response = await fetchAPI(`/students?classId=${classId}`);
        if (response.success) {
            renderAttendanceStudents(response.data);
        }
    } catch (error) {
        console.error('Error loading students for attendance:', error);
    }
}

function renderAttendanceStudents(students) {
    const container = document.getElementById('attendance-students-list');
    if (!container) return;
    
    if (students.length === 0) {
        container.innerHTML = '<p class="text-muted">No students found in this class</p>';
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-bordered attendance-table">';
    html += '<thead><tr><th>Roll No</th><th>Name</th><th>Present</th><th>Absent</th><th>Leave</th></tr></thead><tbody>';
    
    students.forEach(student => {
        html += `
            <tr>
                <td><code>${student.rollNo}</code></td>
                <td><strong>${student.name}</strong></td>
                <td>
                    <input type="radio" name="attendance_${student.id}" value="Present" 
                           class="form-check-input" checked>
                </td>
                <td>
                    <input type="radio" name="attendance_${student.id}" value="Absent" 
                           class="form-check-input">
                </td>
                <td>
                    <input type="radio" name="attendance_${student.id}" value="Leave" 
                           class="form-check-input">
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

async function markBulkAttendance() {
    const classId = document.getElementById('attendance-class').value;
    const date = document.getElementById('attendance-date').value;
    
    if (!classId) {
        showToast('Please select a class', 'warning');
        return;
    }
    
    try {
        const response = await fetchAPI(`/students?classId=${classId}`);
        if (!response.success) return;
        
        const students = response.data;
        const attendanceRecords = [];
        
        students.forEach(student => {
            const statusElement = document.querySelector(`input[name="attendance_${student.id}"]:checked`);
            if (statusElement) {
                attendanceRecords.push({
                    studentId: student.id,
                    status: statusElement.value,
                    date: date
                });
            }
        });
        
        const result = await fetchAPI('/attendance/mark-bulk', 'POST', { attendanceRecords });
        if (result.success) {
            showToast(`Attendance marked for ${result.data.successful} students`, 'success');
            loadDashboard();
        }
    } catch (error) {
        showToast('Error marking attendance', 'danger');
    }
}

async function viewTodayByClass() {
    const classId = document.getElementById('view-class').value;
    if (!classId) return;
    
    try {
        const response = await fetchAPI(`/attendance/today/class/${classId}`);
        if (response.success) {
            renderAttendanceList(response.data, 'today-class-result');
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
    }
}

async function viewTodayByDept() {
    const deptId = document.getElementById('view-dept').value;
    if (!deptId) return;
    
    try {
        const response = await fetchAPI(`/attendance/today/department/${deptId}`);
        if (response.success) {
            renderAttendanceList(response.data, 'today-dept-result');
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
    }
}

function renderAttendanceList(data, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (data.length === 0) {
        container.innerHTML = '<p class="text-muted">No attendance records found</p>';
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-striped">';
    html += '<thead><tr><th>Roll No</th><th>Name</th><th>Status</th></tr></thead><tbody>';
    
    data.forEach(record => {
        const statusClass = `status-${record.attendance.toLowerCase()}`;
        html += `
            <tr>
                <td><code>${record.rollNo}</code></td>
                <td>${record.name}</td>
                <td><span class="attendance-status ${statusClass}">${record.attendance}</span></td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

async function searchStudentForAttendance() {
    const query = document.getElementById('search-student-attendance').value;
    if (!query) {
        showToast('Please enter a search query', 'warning');
        return;
    }
    
    try {
        const response = await fetchAPI(`/students/search?query=${encodeURIComponent(query)}`);
        if (response.success && response.data.length > 0) {
            const student = response.data[0];
            viewStudentAttendanceHistory(student.id);
        } else {
            showToast('No students found', 'warning');
        }
    } catch (error) {
        showToast('Error searching student', 'danger');
    }
}

async function viewStudentAttendanceHistory(studentId) {
    try {
        const response = await fetchAPI(`/students/${studentId}/attendance`);
        if (response.success) {
            const container = document.getElementById('student-history-result');
            
            let html = `
                <h6>${response.data.student.name} (${response.data.student.rollNo})</h6>
                <p>Total Records: ${response.data.totalRecords}</p>
            `;
            
            if (response.data.records.length === 0) {
                html += '<p class="text-muted">No attendance records found</p>';
            } else {
                html += '<div class="table-responsive"><table class="table table-striped">';
                html += '<thead><tr><th>Date</th><th>Status</th><th>Block</th></tr></thead><tbody>';
                
                response.data.records.forEach(record => {
                    const statusClass = `status-${record.data.status.toLowerCase()}`;
                    html += `
                        <tr>
                            <td>${record.data.date}</td>
                            <td><span class="attendance-status ${statusClass}">${record.data.status}</span></td>
                            <td><span class="badge bg-secondary">Block #${record.index}</span></td>
                        </tr>
                    `;
                });
                
                html += '</tbody></table></div>';
            }
            
            container.innerHTML = html;
        }
    } catch (error) {
        showToast('Error loading attendance history', 'danger');
    }
}

// ==================== BLOCKCHAIN EXPLORER ====================

async function loadBlockchainExplorer() {
    try {
        const response = await fetchAPI('/blockchain/hierarchy');
        if (response.success) {
            renderBlockchainHierarchy(response.data);
        }
    } catch (error) {
        console.error('Error loading blockchain hierarchy:', error);
    }
}

function renderBlockchainHierarchy(hierarchy) {
    const container = document.getElementById('blockchain-explorer');
    if (!container) return;
    
    let html = '<div class="blockchain-tree">';
    
    hierarchy.departments.forEach(dept => {
        html += `
            <div class="tree-node department">
                <i class="bi bi-building"></i> <strong>${dept.name}</strong>
                <span class="status">${dept.isValid ? '✓' : '✗'}</span>
                <div class="hash">Hash: ${dept.latestHash}</div>
                <div class="hash">Blocks: ${dept.blockCount}</div>
            </div>
        `;
        
        dept.classes.forEach(cls => {
            html += `
                <div class="tree-node class">
                    <i class="bi bi-people"></i> <strong>${cls.name}</strong>
                    <span class="status">${cls.isValid ? '✓' : '✗'}</span>
                    <div class="hash">Hash: ${cls.latestHash}</div>
                    <div class="hash">Blocks: ${cls.blockCount}</div>
                </div>
            `;
            
            cls.students.forEach(student => {
                html += `
                    <div class="tree-node student" onclick="viewStudentLedger('${student.id}')">
                        <i class="bi bi-person"></i> <strong>${student.name}</strong> (${student.rollNo})
                        <span class="status">${student.isValid ? '✓' : '✗'}</span>
                        <div class="hash">Hash: ${student.latestHash}</div>
                        <div class="hash">Blocks: ${student.blockCount}</div>
                    </div>
                `;
            });
        });
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// ==================== BLOCKCHAIN VALIDATION ====================

async function validateBlockchain() {
    try {
        const response = await fetchAPI('/blockchain/validate');
        if (response.success) {
            renderValidationResult(response.data);
        }
    } catch (error) {
        showToast('Error validating blockchain', 'danger');
    }
}

function renderValidationResult(report) {
    const container = document.getElementById('validation-result');
    if (!container) return;
    
    let html = `
        <div class="${report.overallValid ? 'validation-success' : 'validation-error'}">
            <h5>
                <i class="bi bi-${report.overallValid ? 'check-circle' : 'x-circle'}"></i>
                Overall Status: ${report.overallValid ? 'VALID' : 'INVALID'}
            </h5>
            <p>Validation performed at: ${new Date(report.timestamp).toLocaleString()}</p>
        </div>
    `;
    
    html += '<h6 class="mt-3">Department Chains:</h6>';
    html += '<div class="table-responsive"><table class="table table-sm">';
    html += '<thead><tr><th>Name</th><th>Blocks</th><th>Status</th></tr></thead><tbody>';
    report.departments.forEach(dept => {
        html += `
            <tr>
                <td>${dept.name}</td>
                <td>${dept.blockCount}</td>
                <td>${dept.isValid ? '✓ Valid' : '✗ Invalid'}</td>
            </tr>
        `;
    });
    html += '</tbody></table></div>';
    
    html += '<h6 class="mt-3">Class Chains:</h6>';
    html += '<div class="table-responsive"><table class="table table-sm">';
    html += '<thead><tr><th>Name</th><th>Blocks</th><th>Parent Valid</th><th>Status</th></tr></thead><tbody>';
    report.classes.forEach(cls => {
        html += `
            <tr>
                <td>${cls.name}</td>
                <td>${cls.blockCount}</td>
                <td>${cls.parentHashValid ? '✓' : '✗'}</td>
                <td>${cls.isValid ? '✓ Valid' : '✗ Invalid'}</td>
            </tr>
        `;
    });
    html += '</tbody></table></div>';
    
    html += '<h6 class="mt-3">Student Chains Summary:</h6>';
    const validStudents = report.students.filter(s => s.isValid).length;
    html += `<p>${validStudents} / ${report.students.length} student chains are valid</p>`;
    
    if (report.errors.length > 0) {
        html += '<h6 class="mt-3 text-danger">Errors:</h6><ul>';
        report.errors.forEach(error => {
            html += `<li>${error}</li>`;
        });
        html += '</ul>';
    }
    
    container.innerHTML = html;
}

// ==================== ACTIVITY LOGS ====================

async function loadLogs() {
    try {
        const response = await fetchAPI('/blockchain/logs?limit=50');
        if (response.success) {
            renderLogs(response.data);
        }
    } catch (error) {
        console.error('Error loading logs:', error);
    }
}

function renderLogs(logs) {
    const container = document.getElementById('activity-logs');
    if (!container) return;
    
    if (logs.length === 0) {
        container.innerHTML = '<p class="text-muted">No activity logs found</p>';
        return;
    }
    
    let html = '';
    logs.forEach(log => {
        html += `
            <div class="log-entry ${log.type}">
                <div class="log-timestamp">${new Date(log.timestamp).toLocaleString()}</div>
                <div><strong>[${log.type.toUpperCase()}]</strong> ${log.message}</div>
                ${log.entityId ? `<div class="text-muted"><small>Entity: ${log.entityId}</small></div>` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// ==================== 3D VISUALIZATION ====================

function init3DVisualization() {
    const container = document.getElementById('blockchain-3d-container');
    if (!container) return;
    
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f9fa);
    
    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);
    
    // Mouse controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    
    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });
    
    container.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        
        scene.rotation.y += deltaX * 0.01;
        scene.rotation.x += deltaY * 0.01;
        
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });
    
    container.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        camera.position.z += e.deltaY * 0.01;
        camera.position.z = Math.max(5, Math.min(30, camera.position.z));
    });
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    }
    animate();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        if (container.clientWidth > 0) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    });
}

async function render3DBlockchain() {
    if (!scene) return;
    
    // Clear existing objects (except lights and camera)
    while(scene.children.length > 0) {
        scene.remove(scene.children[0]);
    }
    
    // Re-add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);
    
    try {
        const response = await fetchAPI('/blockchain/hierarchy');
        if (!response.success) return;
        
        const hierarchy = response.data;
        let yOffset = 0;
        
        hierarchy.departments.forEach((dept, deptIndex) => {
            // Create department block
            const deptGeometry = new THREE.BoxGeometry(2, 1, 1);
            const deptMaterial = new THREE.MeshPhongMaterial({ 
                color: 0x007bff,
                transparent: true,
                opacity: 0.8
            });
            const deptMesh = new THREE.Mesh(deptGeometry, deptMaterial);
            deptMesh.position.set(-8, yOffset, deptIndex * 3);
            scene.add(deptMesh);
            
            // Add department label
            // (In production, use THREE.TextGeometry or CSS3DRenderer for labels)
            
            let classYOffset = yOffset;
            dept.classes.forEach((cls, clsIndex) => {
                // Create class block
                const clsGeometry = new THREE.BoxGeometry(1.5, 0.8, 0.8);
                const clsMaterial = new THREE.MeshPhongMaterial({ 
                    color: 0x28a745,
                    transparent: true,
                    opacity: 0.8
                });
                const clsMesh = new THREE.Mesh(clsGeometry, clsMaterial);
                clsMesh.position.set(-4, classYOffset, deptIndex * 3);
                scene.add(clsMesh);
                
                // Connection line from department to class
                const deptToClass = new THREE.LineDashedMaterial({ color: 0x999999 });
                const points = [];
                points.push(new THREE.Vector3(deptMesh.position.x + 1, deptMesh.position.y, deptMesh.position.z));
                points.push(new THREE.Vector3(clsMesh.position.x - 0.75, clsMesh.position.y, clsMesh.position.z));
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const line = new THREE.Line(geometry, deptToClass);
                scene.add(line);
                
                // Add some students (limit to avoid overcrowding)
                const studentsToShow = Math.min(cls.students.length, 5);
                for (let i = 0; i < studentsToShow; i++) {
                    const stuGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
                    const stuMaterial = new THREE.MeshPhongMaterial({ 
                        color: 0xffa500,
                        transparent: true,
                        opacity: 0.8
                    });
                    const stuMesh = new THREE.Mesh(stuGeometry, stuMaterial);
                    stuMesh.position.set(
                        0 + i * 0.8,
                        classYOffset + (i % 2 === 0 ? 0.5 : -0.5),
                        deptIndex * 3
                    );
                    scene.add(stuMesh);
                    
                    // Connection line from class to student
                    const clsToStu = new THREE.LineDashedMaterial({ color: 0xcccccc });
                    const stuPoints = [];
                    stuPoints.push(new THREE.Vector3(clsMesh.position.x + 0.75, clsMesh.position.y, clsMesh.position.z));
                    stuPoints.push(new THREE.Vector3(stuMesh.position.x - 0.25, stuMesh.position.y, stuMesh.position.z));
                    const stuGeom = new THREE.BufferGeometry().setFromPoints(stuPoints);
                    const stuLine = new THREE.Line(stuGeom, clsToStu);
                    scene.add(stuLine);
                }
                
                classYOffset += 1.5;
            });
            
            yOffset += (dept.classes.length * 1.5) + 2;
        });
        
    } catch (error) {
        console.error('Error rendering 3D blockchain:', error);
    }
}

// ==================== FORM HANDLERS ====================

function setupFormHandlers() {
    // Add Department Form
    document.getElementById('add-department-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('dept-name').value;
        
        try {
            const response = await fetchAPI('/departments', 'POST', { name });
            if (response.success) {
                showToast('Department added successfully', 'success');
                document.getElementById('dept-name').value = '';
                loadDepartments();
                loadDashboard();
            }
        } catch (error) {
            showToast('Error adding department', 'danger');
        }
    });
    
    // Add Class Form
    document.getElementById('add-class-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('class-name').value;
        const deptId = document.getElementById('class-dept').value;
        
        if (!deptId) {
            showToast('Please select a department', 'warning');
            return;
        }
        
        try {
            const response = await fetchAPI('/classes', 'POST', { name, deptId });
            if (response.success) {
                showToast('Class added successfully', 'success');
                document.getElementById('class-name').value = '';
                loadClasses();
                loadDashboard();
            }
        } catch (error) {
            showToast('Error adding class', 'danger');
        }
    });
    
    // Add Student Form
    document.getElementById('add-student-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('student-name').value;
        const rollNo = document.getElementById('student-roll').value;
        const classId = document.getElementById('student-class').value;
        
        if (!classId) {
            showToast('Please select a class', 'warning');
            return;
        }
        
        try {
            const response = await fetchAPI('/students', 'POST', { name, rollNo, classId });
            if (response.success) {
                showToast('Student added successfully', 'success');
                document.getElementById('student-name').value = '';
                document.getElementById('student-roll').value = '';
                loadStudents();
                loadDashboard();
            }
        } catch (error) {
            showToast('Error adding student', 'danger');
        }
    });
}

// ==================== UTILITY FUNCTIONS ====================

async function fetchAPI(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    const response = await fetch(API_BASE + endpoint, options);
    return await response.json();
}

function showToast(message, type = 'info') {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
    toast.style.zIndex = '9999';
    toast.innerHTML = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function renderBlockDetail(block) {
    const isGenesis = block.transactions[0]?.type === 'genesis';
    const blockClass = isGenesis ? 'genesis-block' : 'blockchain-block';
    
    return `
        <div class="${blockClass}">
            <div><strong>Block #${block.index}</strong></div>
            <div>Timestamp: ${new Date(block.timestamp).toLocaleString()}</div>
            <div>Nonce: ${block.nonce}</div>
            <div class="block-hash">Hash: ${block.hash}</div>
            <div class="block-hash">Prev: ${block.prevHash}</div>
        </div>
    `;
}
