# AimerS - Educational Management System
## Complete Workflow Documentation

---

## 1. SYSTEM OVERVIEW

### Architecture Layers
```
┌─────────────────────────────────────────────────────────┐
│           FRONTEND (React)                               │
│     - Components, Pages, Context, Styling                │
└──────────────────┬──────────────────────────────────────┘
                   │ HTTP API Calls (Fetch/JSON)
┌──────────────────▼──────────────────────────────────────┐
│           BACKEND (Node.js/Express)                      │
│     - Routes, Controllers, Middleware, Validation        │
└──────────────────┬──────────────────────────────────────┘
                   │ MongoDB Operations (Mongoose)
┌──────────────────▼──────────────────────────────────────┐
│           DATABASE (MongoDB)                             │
│     - Collections, Schemas, Indexes                      │
└─────────────────────────────────────────────────────────┘
```

---

## 2. DATABASE LAYER

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String (hashed),
  profilePic: String (base64 image or empty),
  role: String (Student|Faculty|Admin|HOD|Accountant),
  timestamps: { createdAt, updatedAt }
}
```

### Announcement Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  author: ObjectId (ref: User),
  authorRole: String (Faculty|Admin|HOD),
  priority: String (low|medium|high),
  createdAt: Date,
  updatedAt: Date
}
```

### Related Collections (Pre-existing)
- **StudentProfile**: Links to User (Student role)
- **TeacherProfile**: Links to User (Faculty role)
- **AdminProfile**: Links to User (Admin role)
- **Course**: Course details, faculty assignment
- **Enrollment**: Student-Course relationships
- **StudentAttendance**: Attendance records

---

## 3. USER AUTHENTICATION FLOW

### Login/Register Flow
```
USER INPUT (Email/Password/Name)
         ↓
    FRONTEND (Login.jsx)
         ↓
    POST /api/auth/login or /api/auth/register
         ↓
    BACKEND (authController.js)
         ├─ Check existing user
         ├─ Hash password (bcrypt)
         ├─ Create User document
         ├─ Create role-specific profile (Student/Teacher/Admin)
         ├─ Generate JWT token
         └─ Return user data + token
         ↓
    FRONTEND (AuthContext)
         ├─ Store user data in context
         ├─ Store JWT token in localStorage
         └─ Redirect to dashboard
```

### Token Storage & Usage
```
localStorage: {
  user: {
    _id: "user123",
    name: "John Doe",
    email: "john@example.com",
    role: "Student",
    profilePic: "data:image/png;base64,...",
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}

Every API Request:
Authorization: Bearer <token>
```

---

## 4. PROFILE PICTURE FEATURE WORKFLOW

### Component: ProfilePicture.jsx
```
┌─────────────────────────────────────────┐
│     ProfilePicture Component            │
├─────────────────────────────────────────┤
│ Props:                                  │
│  - user: User object                    │
│  - size: "small"|"medium"|"large"       │
│  - showUpload: boolean                  │
│  - onUploadSuccess: callback            │
├─────────────────────────────────────────┤
│ Display Logic:                          │
│  IF user.profilePic exists:             │
│    → Show <img> with picture            │
│  ELSE:                                  │
│    → Show initials (e.g., "JD")         │
│    → Background color from name hash    │
└─────────────────────────────────────────┘
```

### Upload Workflow
```
USER CLICKS CAMERA ICON
         ↓
FILE INPUT DIALOG
         ↓
USER SELECTS IMAGE FILE
         ↓
handleImageUpload() function
         ├─ Validate: is image? (image/*)
         ├─ Validate: size < 2MB?
         └─ Convert to Base64 (FileReader API)
         ↓
   PUT /api/auth/profile-pic
   {
     profilePic: "data:image/png;base64,iVBORw0KG..."
   }
         ↓
BACKEND (authController.updateProfilePic)
         ├─ Find user by req.user._id
         ├─ Update profilePic field
         ├─ Save to database
         └─ Return updated user
         ↓
FRONTEND
         ├─ Call login(updatedUserData) → Updates AuthContext
         ├─ Component re-renders with new image
         └─ Show success message
```

### Initials & Color System
```
GET INITIALS:
  "John Doe" → "JD"
  "Alice"    → "A"

GET BACKGROUND COLOR:
  1. Hash the user's name
  2. Use hash % colorArray.length
  3. Select color from array
  
Color Arrays:
  Dark Mode:  [#6366f1, #8b5cf6, #d946ef, #ec4899, ...]
  Light Mode: [#818cf8, #a78bfa, #e879f9, #f472b6, ...]
  
Result: Consistent, theme-aware color per user
```

---

## 5. ANNOUNCEMENTS FEATURE WORKFLOW

### Component: Announcements.jsx
```
┌──────────────────────────────────────────┐
│     Announcements Component              │
├──────────────────────────────────────────┤
│ Props:                                   │
│  - showCreateForm: boolean               │
│  - onAnnouncementCreated: callback       │
├──────────────────────────────────────────┤
│ Features:                                │
│  1. Display all announcements (feed)     │
│  2. Create form (teachers/admins only)   │
│  3. Edit own announcements               │
│  4. Delete own announcements             │
│  5. Admin can delete any announcement    │
└──────────────────────────────────────────┘
```

### View All Announcements (Students)
```
PAGE LOADS
         ↓
useEffect() triggered (called once)
         ↓
GET /api/student/announcements
         ↓
BACKEND (announcementController.getAnnouncements)
         ├─ Find all Announcements
         ├─ Populate author field (User data)
         ├─ Sort by createdAt descending
         └─ Return array (limit 20)
         ↓
FRONTEND
         ├─ setState(announcements)
         ├─ Map and render <announcement-card> for each
         └─ Show "No announcements" if empty
```

### Create Announcement (Teachers/Admins)
```
USER CLICKS "+ New Announcement"
         ↓
showCreateForm = true
         ↓
FORM DISPLAYS:
  ├─ Title (text input)
  ├─ Description (textarea)
  └─ Priority (dropdown: low/medium/high)
         ↓
USER SUBMITS FORM
         ↓
POST /api/faculty/announcements  (if Faculty)
OR
POST /api/admin/announcements    (if Admin)

Request Body:
{
  title: "Midterm Exam Notice",
  description: "Exams scheduled for next week",
  priority: "high"
}
         ↓
BACKEND (announcementController.createAnnouncement)
         ├─ Validate: title & description required
         ├─ Create new Announcement document
         ├─ Set author = req.user._id
         ├─ Set authorRole = req.user.role
         ├─ Save to database
         ├─ Populate author field
         └─ Return created announcement
         ↓
FRONTEND
         ├─ Add to announcements array (top of list)
         ├─ Clear form inputs
         ├─ Hide form
         └─ Re-render with new announcement
```

### Edit Announcement (Author/Admin only)
```
USER CLICKS EDIT ICON (on their announcement)
         ↓
setEditingId = announcement._id
         ↓
FORM PREFILLS with current values
         ↓
USER MODIFIES FIELDS
         ↓
USER SUBMITS
         ↓
PUT /api/faculty/announcements/:id
OR
PUT /api/admin/announcements/:id

Request Body:
{
  title: "Updated Title",
  description: "Updated description",
  priority: "medium"
}
         ↓
BACKEND
         ├─ Find announcement by id
         ├─ Check authorization:
         │  └─ author === currentUser OR role === Admin?
         ├─ Update fields
         ├─ Save to database
         └─ Return updated announcement
         ↓
FRONTEND
         ├─ Update announcement in array
         ├─ Clear editing state
         └─ Hide form
```

### Delete Announcement (Author/Admin only)
```
USER CLICKS DELETE ICON
         ↓
CONFIRM DIALOG: "Are you sure?"
         ↓
USER CONFIRMS
         ↓
DELETE /api/faculty/announcements/:id
OR
DELETE /api/admin/announcements/:id
         ↓
BACKEND
         ├─ Find announcement by id
         ├─ Check authorization
         ├─ Delete from database
         └─ Return success message
         ↓
FRONTEND
         ├─ Remove announcement from array
         └─ Re-render
```

---

## 6. API ENDPOINTS REFERENCE

### Authentication
```
POST /api/auth/register
  Body: { name, email, password, role }
  Returns: User object + token

POST /api/auth/login
  Body: { email, password }
  Returns: User object + token

PUT /api/auth/profile-pic
  Headers: Authorization: Bearer <token>
  Body: { profilePic: "data:image/..." }
  Returns: Updated user object
```

### Student Endpoints
```
GET /api/student/announcements
  Headers: Authorization: Bearer <token>
  Returns: Array of announcements

GET /api/student/courses
  Returns: Array of enrolled courses

GET /api/student/catalog
  Returns: All available courses

POST /api/student/enroll
  Body: { courseId }

GET /api/student/results
  Returns: Exam results

GET /api/student/attendance
  Returns: Attendance records
```

### Faculty Endpoints
```
POST /api/faculty/announcements
  Body: { title, description, priority }
  Middleware: protect, faculty role check

PUT /api/faculty/announcements/:id
  Body: { title, description, priority }
  Check: author or admin?

DELETE /api/faculty/announcements/:id
  Check: author or admin?

GET /api/faculty/courses
  Returns: Assigned courses

GET /api/faculty/dashboard-stats
  Returns: { coursesHandled, myStudents }
```

### Admin Endpoints
```
POST /api/admin/announcements
  Body: { title, description, priority }

PUT /api/admin/announcements/:id
  Body: { title, description, priority }

DELETE /api/admin/announcements/:id

GET /api/admin/courses
  Returns: All courses

POST /api/admin/courses
  Body: { title, code, credits, description }

GET /api/admin/faculty
  Returns: All faculty members

GET /api/admin/dashboard-stats
  Returns: { students, courses }
```

---

## 7. MIDDLEWARE & SECURITY

### Authentication Middleware
```javascript
// protect middleware (authMiddleware.js)
GET token from Authorization header
     ↓
Verify JWT signature
     ↓
Decode token → extract userId & role
     ↓
Find user in database
     ↓
Attach user to req.user
     ↓
Continue to next middleware/route
     
IF any step fails → Return 401 Unauthorized
```

### Role-Based Access Control (RBAC)
```javascript
// Faculty Middleware
IF req.user.role === 'Faculty' → Allow
ELSE → Return 403 Forbidden

// Admin Middleware
IF req.user.role === 'Admin' → Allow
ELSE → Return 403 Forbidden
```

---

## 8. FRONTEND PAGES & COMPONENTS

### File Structure
```
frontend/src/
├── components/
│   ├── Layout.jsx          (Header, Navigation)
│   ├── ProfilePicture.jsx  (Profile pic display + upload)
│   ├── Announcements.jsx   (All announcement logic)
│   ├── ProfilePicture.css
│   └── Announcements.css
├── pages/
│   ├── Dashboard.jsx       (Main dashboard - all roles)
│   ├── Login.jsx           (Auth page)
│   ├── student/
│   │   ├── CourseCatalog.jsx
│   │   ├── CourseDetails.jsx
│   │   ├── MyAttendance.jsx
│   │   └── ExamResults.jsx
│   ├── faculty/
│   │   ├── TeacherDashboard.jsx
│   │   ├── TakeAttendance.jsx
│   │   └── GradeStudents.jsx
│   └── admin/
│       ├── ManageCourses.jsx
│       └── ManageTeacherAttendance.jsx
├── context/
│   ├── AuthContext.jsx     (Auth state + login/logout)
│   └── ThemeContext.jsx    (Dark/Light mode)
└── App.jsx                 (Router setup)
```

### Component Flow
```
App.jsx
  ├─ AuthContext Provider
  └─ Router (React Router)
      ├─ Login page
      └─ Protected Routes (require token)
          ├─ Layout (Header + Navigation)
          └─ Conditional Pages based on user.role
              ├─ Dashboard (all roles)
              │   ├─ ProfilePicture component
              │   └─ Announcements component
              ├─ Student pages
              │   ├─ CourseCatalog
              │   └─ etc.
              ├─ Faculty pages
              │   ├─ TeacherDashboard
              │   └─ etc.
              └─ Admin pages
                  └─ (as needed)
```

---

## 9. CONTEXT STATE MANAGEMENT

### AuthContext
```javascript
// AuthContext.jsx

Context Data:
{
  user: {
    _id: "user123",
    name: "John Doe",
    email: "john@example.com",
    profilePic: "data:image/...",
    role: "Student",
    token: "eyJhbGc..."
  },
  
  login: (userData) => {
    // Save to localStorage
    // Update context state
  },
  
  logout: () => {
    // Clear localStorage
    // Clear context state
  }
}

Usage in Components:
const { user, login, logout } = useContext(AuthContext);
```

### ThemeContext
```javascript
// ThemeContext.jsx

Context Data:
{
  isDark: boolean,
  toggleTheme: () => { ... }
}

CSS Variables (changes based on isDark):
--primary: color
--bg-light: background color
--text-primary: text color
--text-muted: muted text color
etc.
```

---

## 10. COMPLETE USER JOURNEY

### Student Journey
```
1. SIGNUP/LOGIN
   ├─ Register with name, email, password, role=Student
   └─ Or login with email & password

2. LAND ON DASHBOARD
   ├─ Display Profile Picture
   │  ├─ If exists: Show image
   │  └─ If not: Show initials + themed background
   ├─ Display Announcements
   │  ├─ Fetch from /api/student/announcements
   │  ├─ Show feed (newest first)
   │  └─ View announcements from teachers/admins
   └─ Display Stats (enrolled courses)

3. BROWSE COURSES
   ├─ Click "Course Catalog"
   ├─ Fetch from /api/student/catalog
   ├─ See all available courses
   └─ Click "Enroll Now"

4. UPLOAD PROFILE PICTURE (Optional)
   ├─ Click camera icon on profile picture
   ├─ Select image file
   ├─ Upload to /api/auth/profile-pic
   └─ See profile picture updated everywhere

5. MANAGE COURSES
   ├─ View enrolled courses
   ├─ View grades
   └─ View attendance

6. LOGOUT
   └─ Clear token & user data
```

### Teacher/Faculty Journey
```
1. SIGNUP/LOGIN
   └─ Register with role=Faculty

2. LAND ON FACULTY DASHBOARD
   ├─ Display Profile Picture (with upload)
   ├─ Display Announcements (with create form)
   └─ View assigned courses

3. CREATE ANNOUNCEMENT
   ├─ Click "+ New Announcement"
   ├─ Fill form (title, description, priority)
   ├─ Submit to /api/faculty/announcements
   └─ Announcement appears at top of feed

4. MANAGE ANNOUNCEMENTS
   ├─ Click edit (pencil icon) on own announcement
   ├─ Modify form
   ├─ Submit PUT request
   ├─ Or click delete (trash icon)
   └─ Confirm deletion

5. MANAGE COURSES
   ├─ View course list
   ├─ Take attendance
   └─ Grade students

6. LOGOUT
```

### Admin Journey
```
1. Similar to Teacher, but:
   ├─ Can manage all courses
   ├─ Can manage all users
   ├─ Can create/edit/delete any announcement
   └─ Access to more admin features

2. Announcement Permissions:
   ├─ Create announces: ✓
   ├─ Edit own: ✓
   ├─ Edit others: ✓
   ├─ Delete own: ✓
   └─ Delete others: ✓
```

---

## 11. ERROR HANDLING

### Frontend Error Handling
```javascript
try {
  const response = await fetch('/api/endpoint', options);
  
  if (!response.ok) {
    const error = await response.json();
    setError(error.message); // Show error to user
    return;
  }
  
  const data = await response.json();
  // Process data
} catch (error) {
  setError('Failed to connect to server');
  console.error(error);
}
```

### Backend Error Handling
```javascript
// Each endpoint returns appropriate status codes:

200 OK - Success
201 Created - Resource created
400 Bad Request - Validation failed
401 Unauthorized - Token missing/invalid
403 Forbidden - Not authorized for this action
404 Not Found - Resource doesn't exist
500 Internal Server Error - Server error

Response Format:
{
  message: "Error description",
  data: { ... }
}
```

---

## 12. DATA VALIDATION FLOW

### Frontend Validation (First Line)
```javascript
if (!formData.title.trim()) {
  setError('Title is required');
  return;
}

if (formData.description.length < 10) {
  setError('Description must be at least 10 characters');
  return;
}

// If passes, send to backend
```

### Backend Validation (Second Line)
```javascript
const { title, description, priority } = req.body;

if (!title || !description) {
  return res.status(400).json({ 
    message: 'Title and description are required' 
  });
}

// Additional business logic validation
```

---

## 13. REQUEST/RESPONSE EXAMPLES

### Example: Create Announcement

**Frontend Request:**
```javascript
const response = await fetch(
  'http://localhost:5000/api/faculty/announcements',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${user.token}`
    },
    body: JSON.stringify({
      title: 'Midterm Exam',
      description: 'Exams will be held next week',
      priority: 'high'
    })
  }
);
```

**Backend Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Midterm Exam",
  "description": "Exams will be held next week",
  "author": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Dr. Smith",
    "email": "smith@example.com"
  },
  "authorRole": "Faculty",
  "priority": "high",
  "createdAt": "2024-04-15T10:30:00Z",
  "updatedAt": "2024-04-15T10:30:00Z"
}
```

**Frontend Handle Response:**
```javascript
if (response.ok) {
  const newAnnouncement = await response.json();
  setAnnouncements([newAnnouncement, ...announcements]); // Add to top
  setFormData({ title: '', description: '', priority: 'medium' });
  setShowForm(false);
}
```

---

## 14. PERFORMANCE CONSIDERATIONS

### Frontend
```
1. Component Re-rendering
   - Use useCallback for stable function references
   - Use useMemo for expensive calculations
   - Only render when necessary

2. API Calls
   - Fetch once on component mount (useEffect cleanup)
   - Cache data when possible
   - Show loading state while fetching

3. Image Optimization
   - Use base64 for small profile pictures
   - Could optimize with image compression in future
```

### Backend
```
1. Database Queries
   - Populate only needed fields
   - Use indexes on frequently queried fields (email, userId)
   - Limit results (announcements: limit 20)

2. Authentication
   - Cache token verification where possible
   - Set appropriate token expiry (30 days)

3. Caching
   - Could implement Redis for session caching
   - Cache faculty/course lists
```

---

## 15. SECURITY CHECKLIST

```
✓ Authentication
  - JWT tokens for API authentication
  - Password hashing with bcrypt
  - Token expiry (30 days)

✓ Authorization
  - Role-based access control (Student/Faculty/Admin)
  - Protect routes with middleware
  - Users can only edit/delete their own items (or admins)

✓ Input Validation
  - Frontend & backend validation
  - File type & size checking for uploads
  - Sanitize & validate all inputs

✓ Data Protection
  - HTTPS in production (not shown in dev setup)
  - JWT tokens in Authorization header
  - No passwords in responses
  - SQL injection not applicable (using MongoDB)

✗ Future Improvements
  - CORS configuration
  - Rate limiting
  - Request size limits
  - Image compression for profile pictures
```

---

## 16. DEPLOYMENT STRUCTURE

### Backend Deployment
```
Production Server (e.g., Heroku, AWS, Digital Ocean)
│
├─ Node.js Runtime
├─ Express Server (PORT: 5000 or from env)
├─ MongoDB Connection (Database URL from env)
├─ Environment Variables:
│  ├─ JWT_SECRET
│  ├─ MONGODB_URI
│  ├─ PORT
│  └─ NODE_ENV=production
│
└─ Files to Deploy:
   ├─ package.json
   ├─ index.js
   ├─ controllers/
   ├─ models/
   ├─ routes/
   ├─ middleware/
   └─ .env (NOT committed to git)
```

### Frontend Deployment
```
Production Server (e.g., Vercel, Netlify, GitHub Pages)
│
├─ npm run build (creates optimized production build)
├─ dist/ folder (compiled React + CSS + JS)
└─ Environment Variables:
   └─ VITE_API_URL=http://production-backend-url
```

---

## 17. QUICK REFERENCE - KEY FILES

```
AUTHENTICATION:
├─ Frontend: frontend/src/context/AuthContext.jsx
├─ Backend: backend/controllers/authController.js
└─ Middleware: backend/middleware/authMiddleware.js

PROFILE PICTURES:
├─ Component: frontend/src/components/ProfilePicture.jsx
├─ Styles: frontend/src/components/ProfilePicture.css
└─ API: /api/auth/profile-pic (in authController)

ANNOUNCEMENTS:
├─ Component: frontend/src/components/Announcements.jsx
├─ Styles: frontend/src/components/Announcements.css
├─ Model: backend/models/Announcement.js
├─ Controller: backend/controllers/announcementController.js
├─ Routes: backend/routes/studentRoutes.js
│            backend/routes/facultyRoutes.js
│            backend/routes/adminRoutes.js
└─ Pages Using It: Dashboard.jsx, TeacherDashboard.jsx

DASHBOARD:
├─ Student View: frontend/src/pages/Dashboard.jsx
├─ Faculty View: frontend/src/pages/faculty/TeacherDashboard.jsx
└─ Admin View: frontend/src/pages/Dashboard.jsx (same, different content)
```

---

## 18. COMMON WORKFLOWS EXPLAINED

### User Sees New Announcement
```
Timeline:
┌────────────────────────────────────────────────────┐
│ T=0: Teacher creates announcement on their page   │
│      ├─ Form submitted via POST                   │
│      └─ Saved to MongoDB                          │
│                                                    │
│ T=1: Student's page loads                         │
│      ├─ useEffect() runs                          │
│      ├─ Fetches from GET /api/student/            │
│      │  announcements                             │
│      └─ Receives array of all announcements       │
│                                                    │
│ T=2: Student sees announcement in feed            │
│      ├─ Rendered as <announcement-card>           │
│      └─ Shows author, date, priority, content     │
└────────────────────────────────────────────────────┘
```

### Teacher Edits Their Announcement
```
Timeline:
┌──────────────────────────────────────────────────┐
│ T=0: Teacher clicks edit icon                    │
│      └─ setEditingId = "announcementId"          │
│                                                   │
│ T=1: Form prefills with current values           │
│      └─ Teacher modifies text                    │
│                                                   │
│ T=2: Teacher clicks "Update"                     │
│      ├─ PUT /api/faculty/announcements/:id       │
│      └─ Backend verifies: author === currentUser │
│                                                   │
│ T=3: MongoDB document updated                    │
│      └─ updatedAt timestamp changed              │
│                                                   │
│ T=4: Frontend receives updated object            │
│      ├─ Updates announcements array              │
│      └─ Re-renders with new content              │
└──────────────────────────────────────────────────┘
```

### Student Uploads Profile Picture
```
Timeline:
┌──────────────────────────────────────────────────┐
│ T=0: Student clicks camera icon                  │
│      └─ File input opens                         │
│                                                   │
│ T=1: Selects image file                          │
│      └─ onChange handler triggered               │
│                                                   │
│ T=2: File validated                              │
│      ├─ Is it an image? (MIME type check)        │
│      ├─ Is size < 2MB?                           │
│      └─ Show error if invalid                    │
│                                                   │
│ T=3: Convert to Base64                           │
│      ├─ FileReader API reads file                │
│      └─ Outputs data:image/png;base64,...        │
│                                                   │
│ T=4: Send to backend                             │
│      └─ PUT /api/auth/profile-pic                │
│          { profilePic: "data:image/..." }        │
│                                                   │
│ T=5: Backend saves to User document              │
│      ├─ Update User.profilePic field             │
│      ├─ Save to MongoDB                          │
│      └─ Return updated user object               │
│                                                   │
│ T=6: Frontend updates context                    │
│      ├─ Call login(updatedData)                  │
│      ├─ Updates AuthContext.user                 │
│      └─ Profile pic changes everywhere           │
│          (Dashboard, TeacherDashboard, etc.)     │
└──────────────────────────────────────────────────┘
```

---

## 19. TROUBLESHOOTING GUIDE

### Issue: Announcements not loading
```
Check:
1. Is token valid? (Check localStorage)
2. Is backend running? (PORT 5000)
3. Is database connected?
4. Check browser console for fetch errors
5. Check backend terminal for errors
```

### Issue: Profile picture not updating
```
Check:
1. Is file < 2MB?
2. Is it an image file?
3. Is token valid?
4. Check Network tab in DevTools
5. Verify /api/auth/profile-pic endpoint exists
```

### Issue: Can't create announcement as teacher
```
Check:
1. Is user.role === 'Faculty'?
2. Is showCreateForm={true}?
3. Check authorization headers
4. Verify teacher middleware is working
5. Check announcements API endpoint
```

---

## 20. GLOSSARY

| Term | Meaning |
|------|---------|
| JWT | JSON Web Token - authentication token |
| CRUD | Create, Read, Update, Delete operations |
| Middleware | Function that processes requests before route handler |
| Populate | MongoDB feature to join/reference data from another collection |
| Base64 | Encoding scheme to convert binary data to text |
| Context | React feature for global state management |
| State | Dynamic data that changes during component lifecycle |
| Props | Input data passed to components |
| Hook | React feature like useState, useEffect, useContext |
| RBAC | Role-Based Access Control |
| CORS | Cross-Origin Resource Sharing |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling library |
| Express | Node.js web framework |
| API | Application Programming Interface |

---

This workflow document covers everything from database design to user interactions. You can now explain:

✅ How users authenticate
✅ How profile pictures are stored and displayed
✅ How announcements flow through the system
✅ How frontend and backend communicate
✅ What happens at each step of the journey
✅ Security measures in place
✅ Error handling and validation

Share this with anyone who needs to understand the system!
