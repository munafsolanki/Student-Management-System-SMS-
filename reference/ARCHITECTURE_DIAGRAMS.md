# System Architecture & Data Flow Diagrams

## 1. HIGH-LEVEL APPLICATION ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐   │
│  │             REACT FRONTEND (Port 3000)                │   │
│  │                                                        │   │
│  │  Pages:                                              │   │
│  │  ├─ Login.jsx                                       │   │
│  │  ├─ Dashboard.jsx                                  │   │
│  │  ├─ TeacherDashboard.jsx                           │   │
│  │  └─ Various role-specific pages                    │   │
│  │                                                    │   │
│  │  Components:                                       │   │
│  │  ├─ ProfilePicture.jsx (display + upload)         │   │
│  │  ├─ Announcements.jsx (CRUD operations)           │   │
│  │  └─ Layout.jsx (navigation)                       │   │
│  │                                                    │   │
│  │  Context:                                         │   │
│  │  ├─ AuthContext (user, token)                     │   │
│  │  └─ ThemeContext (dark/light mode)                │   │
│  │                                                    │   │
│  │  State: Components manage local state with       │   │
│  │         useState() & useContext()                │   │
│  └────────────────────────────────────────────────────┘   │
│                      ▲                                       │
│                      │ HTTP(S)                              │
│                      │ JSON                                 │
│                      │                                      │
└──────────────────────┼──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌──────────────────────┐    ┌──────────────────────┐
│  API ENDPOINTS       │    │  LOCAL STORAGE       │
│  (Port 5000)         │    │  (Browser Storage)   │
│                      │    │                      │
│ /api/auth            │    │ JWT Token,           │
│ /api/student         │    │ User Data            │
│ /api/faculty         │    │ (localStorage)       │
│ /api/admin           │    │                      │
└──────────────────────┘    └──────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER (Node.js)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PORT 5000                                                     │
│  ├─ index.js (server setup)                                   │
│  ├─ CORS enabled                                              │
│  ├─ Body parser (JSON)                                        │
│  │                                                             │
│  ├─ Routes Layer:                                            │
│  │  ├─ authRoutes.js                                        │
│  │  ├─ studentRoutes.js                                     │
│  │  ├─ facultyRoutes.js                                     │
│  │  └─ adminRoutes.js                                       │
│  │       ▼ Each route calls controller functions             │
│  │                                                           │
│  ├─ Middleware Layer:                                       │
│  │  ├─ authMiddleware.js (verify JWT)                      │
│  │  ├─ adminMiddleware.js (check role)                     │
│  │  └─ facultyMiddleware.js (check role)                   │
│  │       ▲ Run before route handlers                        │
│  │                                                           │
│  ├─ Controllers Layer:                                      │
│  │  ├─ authController.js (login, register, profile pic)   │
│  │  ├─ studentController.js (courses, results)            │
│  │  ├─ facultyController.js (grades, attendance)          │
│  │  ├─ adminController.js (manage courses, users)         │
│  │  └─ announcementController.js (CRUD announcements)     │
│  │       ▼ Contain business logic                          │
│  │                                                         │
│  └─ Models Layer (Mongoose Schemas):                      │
│     ├─ User.js        (name, email, password, role,      │
│     │                  profilePic)                        │
│     ├─ StudentProfile.js                                 │
│     ├─ TeacherProfile.js                                │
│     ├─ AdminProfile.js                                  │
│     ├─ Announcement.js (title, description, priority,  │
│     │                   author, timestamps)             │
│     ├─ Course.js                                        │
│     ├─ Enrollment.js                                    │
│     └─ ... (other models)                               │
│         ▼ Define database schema                        │
│                                                        │
└───────────────────────┬────────────────────────────────┘
                        │ Mongoose Driver
                        │ MongoDB Queries
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    MONGODB DATABASE                             │  
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Collections (Tables):                                         │
│                                                                 │
│  ┌──────────────────────────────────────────┐                 │
│  │ users collection                         │                 │
│  ├──────────────────────────────────────────┤                 │
│  │ {_id, name, email, password, profilePic,│                 │
│  │  role, createdAt, updatedAt}             │                 │
│  └──────────────────────────────────────────┘                 │
│                                                                 │
│  ┌──────────────────────────────────────────┐                 │
│  │ announcements collection                 │                 │
│  ├──────────────────────────────────────────┤                 │
│  │ {_id, title, description, author,       │                 │
│  │  authorRole, priority, createdAt,       │                 │
│  │  updatedAt}                              │                 │
│  └──────────────────────────────────────────┘                 │
│                                                                 │
│  ┌──────────────────────────────────────────┐                 │
│  │ studentprofiles collection               │                 │
│  ├──────────────────────────────────────────┤                 │
│  │ {_id, user, studentId, major, ...}       │                 │
│  └──────────────────────────────────────────┘                 │
│                                                                 │
│  ... (other collections: courses, enrollments, etc.)          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. AUTHENTICATION FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (Login.jsx)                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Input Form:                                                   │
│  ├─ Email: user@example.com                                   │
│  ├─ Password: ****                                            │
│  └─ [Login Button]                                            │
│         │                                                     │
│         ▼                                                     │
│  handleSubmit() ─────────────────────────────────────────┐   │
│                                                           │   │
└───────────────────────────────────────────────────────────┼───┘
                                                             │
                        POST /api/auth/login
                        {email, password}
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (authController.js)                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Find user by email in MongoDB                             │
│     └─ IF NOT FOUND ─► 401 Unauthorized                       │
│                                                                 │
│  2. Compare password with hashed password (bcrypt)            │
│     └─ IF NOT MATCH ─► 401 Unauthorized                       │
│                                                                 │
│  3. User found & password correct                             │
│     └─ Generate JWT Token:                                    │
│        {                                                      │
│          _id: user._id,                                       │
│          role: user.role,                                     │
│          iat: timestamp,                                      │
│          exp: timestamp + 30 days                             │
│        }                                                      │
│                                                               │
│  4. Return Response:                                          │
│     {                                                         │
│       _id, name, email, role, profilePic,                    │
│       token: "eyJhbGciOiJIUzI1NiIsInR5cCI...."              │
│     }                                                         │
│                                                               │
└───────────────────┬──────────────────────────────────────────┘
                    │
        HTTP 200 OK │ JSON Response
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (AuthContext)                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  login(responseData) function:                                 │
│                                                                 │
│  1. Save to localStorage:                                      │
│     localStorage.setItem('user', JSON.stringify({             │
│       _id, name, email, role, profilePic, token              │
│     }))                                                        │
│                                                                 │
│  2. Update context state:                                      │
│     setUser(responseData)                                      │
│                                                                 │
│  3. Redirect to Dashboard                                      │
│                                                                 │
│  4. All subsequent API calls include:                          │
│     Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI...      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. PROFILE PICTURE UPLOAD FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (ProfilePicture.jsx)                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Display:                                                      │
│  ┌──────────────┐                                             │
│  │   📷  Camera │  (if showUpload === true)                   │
│  │   Icon Overlay                                             │
│  │   On Profile │                                             │
│  └──────────────┘                                             │
│         │                                                     │
│  User clicks camera                                           │
│         │                                                     │
│         ▼                                                     │
│  <input type="file" accept="image/*" />                      │
│  (hidden file input)                                          │
│         │                                                     │
│  User selects image                                           │
│         │                                                     │
│         ▼                                                     │
│  handleImageUpload(event)                                     │
│  ├─ Get file from event.target.files[0]                      │
│  ├─ Validate: MIME type starts with "image/"?                │
│  │  └─ IF NOT ─► setError("Please select an image file")    │
│  ├─ Validate: file.size < 2 * 1024 * 1024 (2MB)?            │
│  │  └─ IF NOT ─► setError("Image must be less than 2MB")    │
│  │                                                           │
│  └─ If valid:                                                │
│     ├─ Create FileReader                                     │
│     ├─ reader.readAsDataURL(file)                            │
│     │  Converts to: "data:image/png;base64,iVBORw0KG..."    │
│     │                                                        │
│     └─ reader.onload = async (event) => {                   │
│         const base64Image = event.target.result             │
│                                                              │
│         PUT /api/auth/profile-pic HTTP 1.1           ────┐  │
│         Authorization: Bearer <token>                     │  │
│         Content-Type: application/json                   │  │
│                                                          │  │
│         {                                                │  │
│           profilePic: "data:image/png;base64,..."       │  │
│         }                                                │  │
│       }                                                  │  │
│                                                         │  │
└─────────────────────────────────────────────────────────┼──┘
                                                           │
                        HTTP Request
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (authController.updateProfilePic)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Extract req.body.profilePic (base64 string)               │
│                                                                 │
│  2. Find user by req.user._id (from JWT token)                │
│     IF NOT FOUND ─► 401 Unauthorized                          │
│                                                                 │
│  3. Update user.profilePic = base64String                      │
│                                                                 │
│  4. await user.save()  (save to MongoDB)                       │
│                                                                 │
│  5. Return updated user object with new profilePic            │
│     {                                                         │
│       _id, name, email, role,                                │
│       profilePic: "data:image/png;base64,...",               │
│       token                                                   │
│     }                                                         │
│                                                               │
└───────────────────────┬──────────────────────────────────────┘
                        │
            HTTP 200 OK │ JSON Response
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (ProfilePicture Component)                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  if (response.ok) {                                            │
│    const data = await response.json();                        │
│    login(data);  ◄── Update AuthContext.user                  │
│    onUploadSuccess();  ◄── Callback for parent component      │
│  }                                                             │
│                                                                 │
│  User sees:                                                    │
│  ┌─────────────────────┐                                      │
│  │   Profile Picture   │  ◄── Now displays uploaded image    │
│  │   Immediately       │  (because user.profilePic updated)  │
│  │   Updates           │                                      │
│  │                     │                                      │
│  │ [New Image Here]    │                                      │
│  └─────────────────────┘                                      │
│                                                                 │
│  Picture updates everywhere:                                   │
│  ├─ Dashboard.jsx                                             │
│  ├─ TeacherDashboard.jsx                                      │
│  ├─ Header/Layout                                             │
│  └─ Any component using <ProfilePicture>                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. ANNOUNCEMENTS CRUD FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                    CREATE ANNOUNCEMENT                          │
└─────────────────────────────────────────────────────────────────┘

FRONTEND: User fills form
┌─────────────────────────────────────┐
│ Title:       [Midterm Exam]       │
│ Description: [Details here...]     │
│ Priority:    [High] ▼             │
│              [Create]             │
└─────────────────────────────────────┘
         │
         ▼
VALIDATION (Frontend)
├─ title.trim() is not empty?
├─ description.trim() is not empty?
└─ If invalid ─► Show error, return

         │
         ▼
POST /api/faculty/announcements
{
  title: "Midterm Exam",
  description: "Exam details here",
  priority: "high"
}

         │
         ▼
BACKEND: announcementController.createAnnouncement
├─ Validate: title & description required
├─ Create new Announcement document:
│  {
│    title, description, priority,
│    author: req.user._id,
│    authorRole: req.user.role,
│    _id: createdId,
│    createdAt: now,
│    updatedAt: now
│  }
├─ Save to MongoDB
├─ Populate author field (get user details)
└─ Return created announcement

         │
         ▼
FRONTEND: announcementCard appears at TOP of list
["New Announcement Just Created", "Previous 1", "Previous 2", ...]

═══════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────┐
│                      READ ANNOUNCEMENTS                         │
└─────────────────────────────────────────────────────────────────┘

PAGE LOADS (or component mounts)
         │
         ▼
useEffect(() => {
  fetchAnnouncements();
}, [])  ◄── Runs once

         │
         ▼
GET /api/student/announcements
Authorization: Bearer <token>

         │
         ▼
BACKEND: announcementController.getAnnouncements
├─ Find ALL announcements in database
├─ Populate author field (join with users)
├─ Sort by createdAt descending (newest first)
├─ Limit to 20 results
└─ Return array of announcements

         │
         ▼
FRONTEND: setAnnouncements(array)
         │
         ▼
.map() through array and render <announcement-card>
for each announcement

═══════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────┐
│                      UPDATE ANNOUNCEMENT                        │
└─────────────────────────────────────────────────────────────────┘

FRONTEND: User clicks edit icon
         │
         ▼
setEditingId = announcement._id
form prefills with: {
  title: currentTitle,
  description: currentDescription,
  priority: currentPriority
}

         │
         ▼
User modifies fields and clicks "Update"
         │
         ▼
VALIDATION (Frontend)
         │
         ▼
PUT /api/faculty/announcements/:id
{
  title: "Updated Title",
  description: "Updated Description",
  priority: "medium"
}

         │
         ▼
BACKEND: announcementController.updateAnnouncement
├─ Find announcement by id
├─ Check authorization:
│  ├─ announcement.author === req.user._id? ✓
│  └─ req.user.role === 'Admin'? ✓
│  If neither ─► 403 Forbidden
├─ Update fields
├─ Update updatedAt timestamp
├─ Save to MongoDB
└─ Return updated announcement

         │
         ▼
FRONTEND: 
├─ Find announcement in array by id
├─ Replace with updated announcement
├─ Re-render
└─ Clear editing state

═══════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────┐
│                      DELETE ANNOUNCEMENT                        │
└─────────────────────────────────────────────────────────────────┘

FRONTEND: User clicks delete icon
         │
         ▼
window.confirm("Are you sure?")
         │ User confirms
         ▼
DELETE /api/faculty/announcements/:id

         │
         ▼
BACKEND: announcementController.deleteAnnouncement
├─ Find announcement by id
├─ Check authorization (same as update)
├─ DELETE from MongoDB
└─ Return success message

         │
         ▼
FRONTEND:
├─ Remove announcement from array
│  announcements.filter(a => a._id !== deletedId)
└─ Re-render (announcement disappears immediately)
```

---

## 5. DATABASE SCHEMA RELATIONSHIPS

```
┌──────────────┐
│ USERS        │
├──────────────┤
│ _id        ◄─┼─────────────────────┐
│ name         │                     │
│ email        │                     │
│ password     │                     │
│ profilePic   │                     │
│ role         │                     │
│ createdAt    │                     │
│ updatedAt    │                     │
└──────────────┘                     │
        ▲                            │
        │ (reference)                │
        │                            │
        │                            │
┌───────┴──────────────┐     ┌──────┴──────────┐
│ ANNOUNCEMENTS        │     │ STUDENTPROFILE  │
├──────────────────────┤     ├─────────────────┤
│ _id                  │     │ _id             │
│ title                │     │ user (ref)  ────┘
│ description          │     │ studentId       │
│ author (ref) ────────┼─────│ major           │
│ authorRole           │     │ enrollmentYear  │
│ priority             │     └─────────────────┘
│ createdAt            │
│ updatedAt            │     ┌──────────────────┐
└──────────────────────┘     │ TEACHERPROFILE   │
                             ├──────────────────┤
                             │ _id              │
                             │ user (ref) ──────┼─ (ref to USERS)
                             │ department       │
                             │ designation      │
                             └──────────────────┘


┌──────────────────┐
│ COURSES          │
├──────────────────┤
│ _id              │
│ title            │
│ code             │
│ credits          │
│ description      │
│ faculty (ref) ───┼──┐  (ref to USERS who are Faculty)
│ createdAt        │  │
└──────────────────┘  │
        ▲             │
        │             │
        │   (ref)     │
        │             │
┌───────┴──────────┐  │
│ ENROLLMENTS      │  │     Can be NULL if
├──────────────────┤  │     no faculty assigned
│ _id              │  │
│ student (ref) ───┼──────┐ (ref to USERS who are Student)
│ course (ref)  ───┤
└──────────────────┘
```

---

## 6. REQUEST LIFECYCLE

```
USER ACTION
         │
         ▼
FRONTEND JavaScript Event
├─ onClick
├─ onChange
├─ useEffect hook
└─ Form submission
         │
         ▼
FRONTEND Function
├─ Validate input
├─ Prepare request data
├─ Get token from AuthContext
└─ Make fetch() call
         │
         ▼
NETWORK LAYER
├─ Build HTTP Request
├─ Add headers (including Authorization)
├─ Send over TCP/IP
└─ Travel to server
         │
         ▼
BACKEND index.js
├─ Express receives request
├─ Parse body (express.json())
└─ Match route & method
         │
         ▼
BACKEND Middleware
├─ protect middleware
│  ├─ Extract token from header
│  ├─ Verify JWT signature
│  ├─ Decode token ─► userId
│  ├─ Find user in DB
│  ├─ Attach to req.user
│  └─ Call next()
├─ Role check middleware (if needed)
│  ├─ Check req.user.role
│  └─ Allow or deny
└─ Call controller function
         │
         ▼
BACKEND Controller
├─ Extract data from req.body/params
├─ Validate input
├─ Query MongoDB
│  ├─ Find
│  ├─ Create
│  ├─ Update
│  └─ Delete
├─ Handle errors
└─ Build response
         │
         ▼
BACKEND Send Response
├─ Set status code (200, 201, 400, 401, 403, 500)
├─ Set headers (Content-Type: application/json)
└─ Send JSON body
         │
         ▼
NETWORK LAYER
├─ Travel back through internet
└─ Arrive at browser
         │
         ▼
FRONTEND fetch() completion
├─ Promise resolves
├─ response object received
├─ Parse response.json()
└─ Execute .then() callback
         │
         ▼
FRONTEND Update State
├─ setState()
├─ Update context
├─ Trigger re-render
└─ Components update
         │
         ▼
DOM UPDATE
├─ React reconciliation
├─ Efficient re-render
└─ User sees changes
```

---

## 7. ROLE-BASED ACCESS CONTROL (RBAC)

```
┌─────────────────────────────────────────┐
│ STUDENT ROLE                            │
├─────────────────────────────────────────┤
│ ✓ View announcements                    │
│ ✓ Upload profile picture                │
│ ✓ View enrolled courses                 │
│ ✓ Enroll in available courses           │
│ ✓ View grades                           │
│ ✓ View attendance                       │
│ ✗ Create announcements                  │
│ ✗ Manage other users                    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ FACULTY/TEACHER ROLE                    │
├─────────────────────────────────────────┤
│ ✓ View announcements                    │
│ ✓ Create own announcements              │
│ ✓ Upload profile picture                │
│ ✓ Edit own announcements                │
│ ✓ Delete own announcements              │
│ ✓ View assigned courses                 │
│ ✓ Take attendance                       │
│ ✓ Grade students                        │
│ ✗ Delete other's announcements          │
│ ✗ Manage courses (create/edit/delete)   │
│ ✗ Manage other users                    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ADMIN/HOD ROLE                          │
├─────────────────────────────────────────┤
│ ✓ All Faculty permissions                │
│ ✓ Create announcements                  │
│ ✓ Edit any announcement                 │
│ ✓ Delete any announcement               │
│ ✓ Manage all courses                    │
│ ✓ Create courses                        │
│ ✓ Edit courses                          │
│ ✓ Delete courses                        │
│ ✓ Assign faculty to courses             │
│ ✓ Manage all users                      │
│ ✓ View system-wide stats                │
└─────────────────────────────────────────┘
```

---

## 8. ERROR HANDLING FLOW

```
TRY BLOCK
         │
         ▼
Attempt operation
         │
         ├─ Success ──► Process & return
         │
         ▼
CATCH block triggered
         │
         ▼
Error object received
         │
         ▼
FRONTEND/BACKEND error handler
         │
         ├─ Check error type
         │  ├─ Network error?
         │  ├─ Validation error?
         │  ├─ Auth error?
         │  └─ Server error?
         │
         ▼
FRONTEND:
├─ setError(error.message)
├─ Display error UI
│  ├─ Red banner
│  ├─ Error icon
│  └─ User-friendly message
└─ Log to console for debugging

BACKEND:
├─ return res.status(code).json({
│    message: "Error description"
│  })
└─ Log to server console
```

---

## 9. STATE MANAGEMENT FLOW

```
INITIAL LOAD
         │
         ▼
AuthContext initialized from localStorage
│
├─ If user data exists:
│  └─ Load user, token into context
│
└─ If no user data:
   └─ user = null

         │
         ▼
Component renders with data from:
├─ props
├─ Local state (useState)
├─ Context (useContext)
└─ Fetched data (useEffect)

         │
         ▼
USER INTERACTION
│
├─ onClick ──► setState()
├─ onChange ──► setState()
├─ API response ──► setState() or login()
└─ Theme toggle ──► ThemeContext

         │
         ▼
STATE CHANGE
│
├─ React detects state update
├─ Re-render affected components
├─ Update DOM
└─ User sees changes

         │
         ▼
Components re-render with:
├─ Updated props
├─ Updated state values
├─ Updated context values
└─ All children also re-render
```

---

These diagrams complement the WORKFLOW.md file to give you visual references for explaining the system to others!
