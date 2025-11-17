# Usage Guide - Blockchain Attendance Management System

## 🚀 Quick Start

### Accessing the Application

**Live Application URL:** https://3000-iasl58qf8iu5tt3uegwie-02b9cc79.sandbox.novita.ai

The system is pre-initialized with:
- 2 Departments (School of Computing, School of Software Engineering)
- 5 Classes per department (10 total)
- 5 Students per class (50 total)
- You can add more departments, classes, and students as needed

## 📚 Features Walkthrough

### 1. Dashboard

The dashboard provides:
- **System Statistics**: Real-time counts of departments, classes, students, and total blockchain blocks
- **3D Visualization**: Interactive 3D view of the blockchain hierarchy
  - Blue cubes = Departments
  - Green cubes = Classes
  - Orange cubes = Students
  - **Controls**: Drag to rotate, scroll to zoom
- **Blockchain Validation**: Click "Validate All Chains" to check integrity

### 2. Departments Management

Navigate to **Departments** section:

**Add Department:**
1. Enter department name in the form
2. Click "Add Department"
3. System creates a new department blockchain with genesis block

**View/Edit/Delete:**
- View: See complete blockchain with all blocks
- Edit: Updates add new blocks (immutable - no deletion)
- Delete: Soft delete - adds deletion block to chain
- Search: Find departments by name

**Example:**
```
Department Name: School of Engineering
→ Creates independent Layer 1 blockchain
→ Genesis block mined with PoW
→ Ready to host child class chains
```

### 3. Classes Management

Navigate to **Classes** section:

**Add Class:**
1. Enter class name
2. Select parent department
3. Click "Add Class"
4. System creates class blockchain linked to department's latest hash

**Key Feature:**
- Class genesis block inherits parent department's latest block hash
- This creates the Layer 2 → Layer 1 cryptographic link

**Example:**
```
Class: "CS101"
Department: "School of Computing"
→ Genesis block's prevHash = Department's latest hash
→ Validates parent-child relationship
```

### 4. Students Management

Navigate to **Students** section:

**Add Student:**
1. Enter student name
2. Enter unique roll number
3. Select parent class
4. Click "Add Student"
5. System creates personal student blockchain

**View Student Ledger:**
- Click "Ledger" button on any student
- See complete blockchain history:
  - Genesis block (linked to class)
  - All attendance records
  - Hash chains with nonces
  - Timestamps

**Key Feature:**
- Each student has their own personal blockchain
- Genesis block linked to class chain
- All attendance records become immutable blocks

### 5. Attendance Management

Navigate to **Attendance** section:

**Mark Attendance:**
1. Select a class
2. Choose date (defaults to today)
3. Mark each student as: Present / Absent / Leave
4. Click "Save Attendance"
5. System creates attendance blocks on each student's chain

**View Attendance:**

**Tab 1: Today by Class**
- Select a class
- View today's attendance status for all students

**Tab 2: Today by Department**
- Select a department
- View today's attendance for entire department

**Tab 3: Student History**
- Search for a student
- View complete attendance history
- See blockchain block details for each record

**Key Feature:**
- Each attendance record = new block on student's chain
- Cannot be modified or deleted
- Cryptographically secured with SHA-256

### 6. Blockchain Explorer

Navigate to **Blockchain Explorer** section:

**Features:**
- Tree view of entire hierarchy
- Visual Department → Class → Student relationships
- Block counts for each entity
- Validation status (✓/✗)
- Click any student to view their ledger

**Understanding the Structure:**
```
📘 Department (Blue)
  ├─ 📗 Class 1 (Green)
  │   ├─ 🔸 Student 1 (Orange)
  │   ├─ 🔸 Student 2
  │   └─ 🔸 Student 3
  └─ 📗 Class 2
      └─ 🔸 Student 4
```

### 7. Activity Logs

Navigate to **Activity Logs** section:

**Features:**
- Real-time system activity tracking
- Color-coded by operation type:
  - System (gray)
  - Department (blue)
  - Class (green)
  - Student (cyan)
  - Attendance (yellow)
  - Validation (red)
- Searchable and filterable
- Shows timestamps and entity IDs

## 🔍 Understanding Blockchain Concepts

### Block Structure

Each block contains:
```javascript
{
  index: 0,                    // Block number in chain
  timestamp: 1699999999999,    // When block was created
  transactions: [{...}],       // Data payload
  prevHash: "0000abc...",      // Links to previous block
  nonce: 12345,                // Proof of Work solution
  hash: "0007def..."          // This block's hash (starts with 000)
}
```

### Mining (Proof of Work)

When you create any entity or mark attendance:
1. System creates a block with data
2. Calculates hash = SHA256(timestamp + data + prevHash + nonce)
3. Keeps incrementing nonce until hash starts with "000"
4. This computational work proves legitimacy

**Example:**
```
Trying nonce: 1 → hash: a7b3c...  ❌
Trying nonce: 2 → hash: 9f2e1...  ❌
Trying nonce: 3 → hash: 000e4...  ✅ Found!
```

### Chain Validation

System validates:
1. **Hash Integrity**: Recalculate each block's hash
2. **Chain Linking**: Verify prevHash matches previous block's hash
3. **Proof of Work**: Check hash starts with required zeros
4. **Parent Linking**: Verify child genesis blocks link to parents

**Try This:**
1. Go to Dashboard
2. Click "Validate All Chains"
3. See detailed validation report
4. All chains should show ✅ Valid

### Immutability

**Why can't we delete or modify blocks?**

If you change any data in a block:
- Block's hash changes
- Next block's prevHash no longer matches
- Chain becomes invalid
- All child chains also become invalid

**Example:**
```
Change Department name:
❌ Can't modify existing block
✅ Add new block with updated name
✅ System reads latest block for current state
```

## 🎯 Testing the System

### Test Scenario 1: Add New Student

1. Go to **Students** → Add Student
2. Name: "John Doe", Roll: "CS2024001", Class: "Class 1"
3. Click "Ledger" to see blockchain
4. Note: Genesis block hash links to class chain

### Test Scenario 2: Mark Attendance

1. Go to **Attendance** → Mark Attendance
2. Select "Class 1", Today's date
3. Mark some Present, some Absent
4. Click "Save Attendance"
5. Go to **Students** → Click "Ledger" on any student
6. See new attendance blocks added to their chain

### Test Scenario 3: Validate Blockchain

1. Go to **Dashboard**
2. Click "Validate All Chains"
3. See validation report:
   - All departments valid
   - All classes valid with parent links
   - All students valid with parent links
   - No errors

### Test Scenario 4: Search Functionality

1. Go to **Students**
2. Type student name in search box
3. See filtered results
4. Works for roll numbers too

### Test Scenario 5: View 3D Visualization

1. Go to **Dashboard**
2. See 3D blockchain visualization
3. Drag to rotate the view
4. Scroll to zoom in/out
5. Observe hierarchical structure

## 🔐 Security Features

### Cryptographic Security

**SHA-256 Hashing:**
- Industry standard cryptographic hash function
- One-way: Can't reverse hash to get original data
- Collision-resistant: Nearly impossible to find two inputs with same hash

**Proof of Work:**
- Computational cost to create blocks
- Prevents spam and unauthorized modifications
- Difficulty: 3 (hash must start with "000")

**Chain Linking:**
- Each block cryptographically linked to previous
- Parent-child relationships across layers
- Tampering detection

### Try to Break It!

**Scenario:** What if someone modifies the database directly?

1. System validates chains on demand
2. Modified block's hash won't match
3. Validation will fail
4. Integrity violation detected

**In Production:**
- Regular validation checks
- Audit trails via activity logs
- Immutable ledger for compliance

## 📊 API Testing

You can test the REST API directly:

```bash
# Get system stats
curl https://3000-iasl58qf8iu5tt3uegwie-02b9cc79.sandbox.novita.ai/api/blockchain/stats

# Get all departments
curl https://3000-iasl58qf8iu5tt3uegwie-02b9cc79.sandbox.novita.ai/api/departments

# Validate blockchain
curl https://3000-iasl58qf8iu5tt3uegwie-02b9cc79.sandbox.novita.ai/api/blockchain/validate

# Get hierarchy
curl https://3000-iasl58qf8iu5tt3uegwie-02b9cc79.sandbox.novita.ai/api/blockchain/hierarchy
```

See README.md for complete API documentation.

## 🎓 Assignment Coverage

This implementation covers ALL assignment requirements:

✅ **Basic Requirements:**
- Node.js backend (mandatory)
- Custom blockchain (no external libraries)
- Three hierarchical layers
- Full CRUD for all entities
- Attendance management

✅ **Blockchain Requirements:**
- Proper block structure (index, timestamp, transactions, prevHash, nonce, hash)
- SHA-256 hashing
- Proof of Work (difficulty 3)
- Multi-level validation
- Immutability via append-only blocks

✅ **Functional Requirements:**
- Complete CRUD operations
- Soft deletes (new blocks)
- Search functionality
- Attendance tracking
- Blockchain explorer

✅ **UI/UX Requirements:**
- Responsive frontend
- 3D visualization
- Student ledger view
- Activity logging
- Search across entities

## 💡 Tips & Tricks

1. **Performance**: Mining blocks takes time. Be patient when adding many entities.

2. **Testing**: Use the pre-initialized data to test features immediately.

3. **Understanding**: View student ledgers to see how attendance blocks accumulate.

4. **Validation**: Run validation after making changes to verify integrity.

5. **3D View**: The 3D visualization helps understand the hierarchical structure visually.

6. **Logs**: Check activity logs to see what's happening behind the scenes.

## 🐛 Troubleshooting

**Q: Validation shows "Invalid"?**
A: This shouldn't happen in normal use. If it does, it indicates tampering detection working correctly.

**Q: Mining too slow?**
A: Difficulty is set to 3 for demo. In production, adjust based on requirements.

**Q: Can I delete a student?**
A: Yes, but it's a "soft delete" - adds a deletion block. Chain remains intact.

**Q: Why can't I modify past attendance?**
A: By design - immutability ensures data integrity and prevents tampering.

## 📝 Next Steps

1. **Explore the Dashboard** - Get familiar with system statistics
2. **Add Test Data** - Create a few departments, classes, and students
3. **Mark Attendance** - Try marking attendance for a class
4. **View Ledgers** - Check student blockchain ledgers
5. **Validate** - Run blockchain validation
6. **Experiment** - Try updates and deletes to see how immutability works

---

**Happy Learning! 🎓**

For technical details, see [README.md](README.md)
