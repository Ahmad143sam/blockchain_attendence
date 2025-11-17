# Blockchain-Based Attendance Management System (BAMS)

A multi-layered blockchain implementation for managing student attendance with cryptographic security and immutability.

## 🏗️ Architecture

This system implements a **3-dimensional hierarchical blockchain** structure:

### Layer 1 - Department Blockchain
- Each department has its own independent blockchain
- Genesis block tied only to the department
- Serves as parent chain for all classes in that department

### Layer 2 - Class Blockchain (Child of Department)
- Each class spawns its own blockchain
- Genesis block uses department's latest block hash as `prev_hash`
- All classes depend on and extend their parent department chain

### Layer 3 - Student Blockchain (Child of Class)
- Each student has their personal blockchain ledger
- Genesis block uses class chain's latest block hash as `prev_hash`
- Attendance blocks attach sequentially to the student's personal chain

**Hierarchical Structure:**
```
Department → Class → Student → Attendance Blocks
```

This design ensures that altering any parent block invalidates all child chains cryptographically.

## ✨ Features

### Core Blockchain Features
- ✅ Custom blockchain implementation (no external libraries)
- ✅ SHA-256 hashing for block integrity
- ✅ Proof of Work (PoW) mining with difficulty 4 (hash must start with "0000")
- ✅ Multi-level chain validation
- ✅ Immutable ledger (no block deletion)
- ✅ Parent-child hash linking

### CRUD Operations
- ✅ **Departments**: Create, Read, Update, Delete (soft delete via new blocks)
- ✅ **Classes**: Full CRUD with parent chain linking
- ✅ **Students**: Full CRUD with blockchain ledger
- ✅ **Attendance**: Mark, view, and track attendance history

### Attendance Management
- ✅ Three status types: Present, Absent, Leave
- ✅ Bulk attendance marking
- ✅ Today's attendance by class/department
- ✅ Complete student attendance history
- ✅ Blockchain-backed immutable records

### UI/UX Features
- ✅ Responsive Bootstrap 5 interface
- ✅ 3D blockchain visualization with Three.js
- ✅ Blockchain explorer with tree view
- ✅ Student ledger modal with block details
- ✅ Search functionality across all entities
- ✅ Real-time activity logging
- ✅ System statistics dashboard

## 🚀 Technology Stack

**Backend:**
- Node.js
- Express.js
- Custom Blockchain Implementation
- SHA-256 (crypto module)

**Frontend:**
- HTML5/CSS3
- Bootstrap 5
- JavaScript (ES6+)
- Three.js (3D visualization)

## 📦 Installation

```bash
# Clone the repository
git clone <repository-url>
cd webapp

# Install dependencies
npm install

# Start the server
npm start
```

## 🎯 Usage

### Starting the Server

```bash
# Development
npm start

# With PM2 (for production)
pm2 start ecosystem.config.cjs
```

Access the application at: `http://localhost:3000`

### Default Data

The system initializes with:
- 2 Departments (School of Computing, School of Software Engineering)
- 5 Classes per department (10 total)
- 35 Students per class (350 total students)

## 📡 API Endpoints

### Departments
- `POST /api/departments` - Create department
- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department by ID
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department (soft)
- `GET /api/departments/search?query=<term>` - Search departments

### Classes
- `POST /api/classes` - Create class
- `GET /api/classes` - Get all classes
- `GET /api/classes/:id` - Get class by ID
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class (soft)
- `GET /api/classes/search?query=<term>` - Search classes

### Students
- `POST /api/students` - Create student
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `GET /api/students/:id/attendance` - Get student attendance history
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student (soft)
- `GET /api/students/search?query=<term>` - Search students

### Attendance
- `POST /api/attendance/mark` - Mark single attendance
- `POST /api/attendance/mark-bulk` - Mark bulk attendance
- `GET /api/attendance/today/class/:classId` - Today's attendance by class
- `GET /api/attendance/today/department/:deptId` - Today's attendance by department
- `GET /api/attendance/student/:studentId` - Student attendance history

### Blockchain
- `GET /api/blockchain/validate` - Validate all chains
- `GET /api/blockchain/hierarchy` - Get blockchain hierarchy
- `GET /api/blockchain/stats` - Get system statistics
- `GET /api/blockchain/logs` - Get activity logs

## 🔒 Blockchain Implementation Details

### Block Structure
```javascript
{
  index: Number,           // Block number
  timestamp: Number,       // Creation timestamp
  transactions: Array,     // Data payload
  prevHash: String,        // Previous block hash
  nonce: Number,           // Proof of Work nonce
  hash: String            // SHA-256 computed hash
}
```

### Hash Calculation
```javascript
hash = SHA256(timestamp + JSON.stringify(transactions) + prevHash + nonce)
```

### Proof of Work
- Mining difficulty: 4
- Target: Hash must start with "0000"
- Nonce incremented until target achieved

### Chain Validation
The system validates:
1. Each block's hash is correctly computed
2. Each block's `prevHash` matches previous block's `hash`
3. PoW requirement satisfied (hash starts with "0000")
4. Parent-child hash links are valid across all layers

### CRUD with Immutability
Instead of modifying/deleting blocks:
- **Update**: New block added with updated data
- **Delete**: New block added with `status: "deleted"`
- Original blocks remain in chain
- Latest block takes precedence for current state

## 🎨 User Interface

### Dashboard
- System statistics (departments, classes, students, blocks)
- 3D blockchain visualization
- Blockchain validation status

### Management Sections
- **Departments**: Add, view, update, delete departments
- **Classes**: Manage classes with department linking
- **Students**: Student management with roll numbers
- **Attendance**: Mark and view attendance records

### Blockchain Explorer
- Tree view of entire hierarchy
- Visual representation of Department → Class → Student links
- Block count and validation status for each entity

### Student Ledger
- Complete blockchain history for each student
- Genesis block visualization
- Attendance blocks with timestamps
- Hash and nonce details

### Activity Logs
- Real-time system activity tracking
- Color-coded by operation type
- Searchable and filterable

## 🔐 Security Features

- **Immutability**: Once written, blocks cannot be modified
- **Cryptographic Hashing**: SHA-256 ensures data integrity
- **Chain Linking**: Parent-child hash relationships
- **Proof of Work**: Computational cost for block creation
- **Validation**: Multi-level chain validation

## 📊 System Statistics

The system tracks:
- Total departments (active/inactive)
- Total classes (active/inactive)
- Total students (active/inactive)
- Total blockchain blocks across all layers
- Validation status of all chains

## 🛠️ Development

### Project Structure
```
webapp/
├── backend/
│   ├── controllers/      # Request handlers
│   ├── models/          # Blockchain & Block classes
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   └── utils/           # Helper utilities
├── public/
│   ├── css/            # Stylesheets
│   ├── js/             # Frontend JavaScript
│   └── index.html      # Main HTML
├── server.js           # Express server
├── package.json        # Dependencies
└── README.md          # Documentation
```

### Adding New Features

1. **Backend**: Add controller, update routes, modify service
2. **Frontend**: Update HTML, add functions to `app.js`
3. **Blockchain**: Extend `BlockchainService` for new operations

## 🎓 Assignment Requirements Met

- ✅ Node.js Backend (mandatory)
- ✅ Custom blockchain logic (no external libraries)
- ✅ Three hierarchical blockchain layers
- ✅ SHA-256 hashing implementation
- ✅ Proof of Work (difficulty 4)
- ✅ Multi-level validation
- ✅ CRUD for Departments/Classes/Students
- ✅ Attendance marking and tracking
- ✅ Immutable blockchain (soft deletes)
- ✅ Frontend UI with search
- ✅ Blockchain explorer
- ✅ Student attendance ledger
- ✅ Activity logging
- ✅ 3D visualization

## 📝 Notes

- All operations are logged for audit trail
- Blockchain validation can be performed at any time
- System automatically initializes with sample data
- Attendance records are immutable once created
- Parent chain modifications invalidate all child chains

## 🐛 Troubleshooting

**Issue**: Validation fails after updating parent chain
- **Solution**: This is expected behavior - child chains need genesis block regeneration

**Issue**: Mining takes too long
- **Solution**: Reduce difficulty in `Blockchain.js` (not recommended for production)

## 📄 License

ISC

## 👥 Contributors

Assignment submission for Blockchain-Based Attendance Management System

---

**Built with ❤️ using Node.js and Custom Blockchain Implementation**
