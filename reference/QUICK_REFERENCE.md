# Quick Reference Guide - AimerS Educational System

## 🎯 QUICK START UNDERSTANDING

### What is AimerS?
An educational management system where:
- **Students**: Enroll in courses, view grades, check attendance
- **Teachers**: Teach courses, grade students, mark attendance, post announcements
- **Admins**: Manage everything, create/assign courses

---

## 📱 THREE MAIN FEATURES

### 1️⃣ **AUTHENTICATION** (Login/Register)
```
User fills form → Backend validates → JWT token created → 
User logged in → Token stored in browser → User accesses app
```

### 2️⃣ **PROFILE PICTURES**
```
User clicks camera → Selects image → Converts to Base64 → 
Uploads to backend → Saved in User database → Shows everywhere
```

### 3️⃣ **ANNOUNCEMENTS**
```
Teacher writes announcement → Saves to database → 
Students see it in their dashboard → Can edit/delete own announcements
```

---

## 🏗️ SYSTEM LAYERS (4 Layers)

| Layer | Technology | What it does |
|-------|-----------|-------------|
| **Frontend** | React (jsx) | What users see & interact with |
| **API Routes** | Express (js) | Handles requests from frontend |
| **Controllers** | Node.js functions | Business logic (what to do with data) |
| **Database** | MongoDB | Stores all data permanently |

---

## 📁 FILE LOCATIONS

### Frontend Components
```
frontend/src/components/
├─ ProfilePicture.jsx    ← Display/upload profile pictures
├─ Announcements.jsx     ← Show announcements feed + create/edit/delete
└─ Layout.jsx            ← Header and navigation
```

### Backend Routes
```
backend/routes/
├─ authRoutes.js         ← /api/auth/login, register, profile-pic
├─ studentRoutes.js      ← /api/student/* endpoints
├─ facultyRoutes.js      ← /api/faculty/* endpoints
└─ adminRoutes.js        ← /api/admin/* endpoints
```

### Backend Controllers
```
backend/controllers/
├─ authController.js         ← Login, Register, Update Profile Pic
├─ announcementController.js ← Create, Read, Update, Delete
├─ studentController.js      ← Student-related logic
├─ facultyController.js      ← Teacher-related logic
└─ adminController.js        ← Admin-related logic
```

### Database Models
```
backend/models/
├─ User.js               ← name, email, password, profilePic, role
├─ Announcement.js       ← title, description, author, priority
├─ Course.js             ← title, code, credits, faculty
├─ Enrollment.js         ← student-course relationship
└─ (other models)
```

---

## 🔐 AUTHENTICATION EXPLAINED

### Flow
```
1. User enters email & password
2. Click Login button
3. POST request to /api/auth/login
4. Backend checks: User exists? Password correct?
5. Backend creates JWT token (like a pass)
6. Token sent back to frontend
7. Frontend stores token in localStorage
8. Every future API call includes token in header
9. Backend checks: Is token valid? Who is this user?
10. Allow access if everything OK
```

### Where Token Stored
```
localStorage = Browser's memory
{
  user: {
    _id: "12345",
    name: "John Doe",
    email: "john@example.com",
    role: "Student",
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### How API Calls Use Token
```javascript
fetch('/api/student/courses', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
})
```

---

## 📸 PROFILE PICTURE FEATURE

### Upload Flow
```
[User] clicks camera icon
   ↓
[Browser] opens file picker
   ↓
[User] selects image (max 2MB)
   ↓
[Frontend] converts to Base64 (text representation)
   ↓
[Backend] receives & saves to User document
   ↓
[Database] stores as string in User.profilePic field
   ↓
[Frontend] updates AuthContext.user
   ↓
[Profile picture updates everywhere in app]
```

### Display Logic
```
IF user.profilePic exists:
  Show the image
ELSE:
  Show initials (e.g., "JD" for John Doe)
  With theme-aware background color
  Color based on name hash (always same color for same person)
```

---

## 📢 ANNOUNCEMENTS FEATURE

### Create Announcement (Teachers/Admins only)
```
[Teacher] clicks "+ New Announcement"
   ↓
[Form appears] with fields:
  - Title (required)
  - Description (required)
  - Priority (low/medium/high)
   ↓
[Teacher] fills & submits
   ↓
[Backend] validates & creates in database
   ↓
[All students see] announcement in dashboard
```

### View Announcements (All Users)
```
[Page loads]
   ↓
[Frontend] calls GET /api/student/announcements
   ↓
[Backend] fetches from database, sorts newest first
   ↓
[Frontend] displays in feed format
   ↓
[Shows] Author, Date, Priority, Content
```

### Edit Announcement (Author/Admin only)
```
[User] clicks edit icon on their announcement
   ↓
[Form prefills] with current values
   ↓
[User] modifies fields
   ↓
[Backend] checks: Is this user the author or admin?
   ↓
[If yes] Updates & saves
[If no] Returns 403 Forbidden error
```

### Delete Announcement (Author/Admin only)
```
[User] clicks delete icon
   ↓
[Confirm dialog] "Are you sure?"
   ↓
[If confirmed] Sends DELETE request
   ↓
[Backend] checks authorization
   ↓
[If authorized] Deletes from database
   ↓
[Announcement disappears] from all feeds
```

---

## 🔌 API ENDPOINTS CHEATSHEET

### Authentication
```
POST   /api/auth/register      Create account
POST   /api/auth/login         Login
PUT    /api/auth/profile-pic   Upload profile picture
```

### Announcements
```
GET    /api/student/announcements              Get all (students)
POST   /api/faculty/announcements              Create (teachers)
PUT    /api/faculty/announcements/:id          Edit (teachers)
DELETE /api/faculty/announcements/:id          Delete (teachers)
POST   /api/admin/announcements                Create (admins)
PUT    /api/admin/announcements/:id            Edit (admins)
DELETE /api/admin/announcements/:id            Delete (admins)
```

### Other
```
GET    /api/student/courses                    Enrolled courses
GET    /api/student/catalog                    Available courses
POST   /api/student/enroll                     Enroll in course
GET    /api/faculty/courses                    Assigned courses
```

---

## 🛡️ SECURITY RULES

1. **Authentication**
   - Every request needs valid token
   - Token expires after 30 days
   - Password is hashed (bcrypt)

2. **Authorization** (Who can do what?)
   ```
   Students:
   - See announcements only
   - Upload own profile picture
   - Can't create/edit announcements
   
   Teachers:
   - Create/edit/delete own announcements
   - Upload profile picture
   - Can't edit other's announcements
   
   Admins:
   - Everything
   - Can edit/delete any announcement
   - Manage all users & courses
   ```

3. **Data Validation**
   - Frontend checks first (quick feedback)
   - Backend checks again (security)
   - Invalid data returns error

---

## 💾 DATABASE STORAGE

### What Gets Stored Where?

**Users Collection**
```javascript
{
  _id: "unique_id",
  name: "John Doe",
  email: "john@example.com",
  password: "hashed_password_string", // Never show this
  profilePic: "data:image/png;base64,iVBORw0KG...", // Image as text
  role: "Student|Faculty|Admin",
  createdAt: "2024-04-15T10:30:00Z",
  updatedAt: "2024-04-15T10:30:00Z"
}
```

**Announcements Collection**
```javascript
{
  _id: "unique_id",
  title: "Midterm Exam",
  description: "Exams scheduled for next week",
  author: "user_id_reference", // Points to Users collection
  authorRole: "Faculty",
  priority: "high|medium|low",
  createdAt: "2024-04-15T10:30:00Z",
  updatedAt: "2024-04-15T10:30:00Z"
}
```

---

## 🚀 HOW TO EXPLAIN TO OTHERS

### Simple Explanation (5 minutes)
"AimerS is like a classroom online. Teachers can post announcements and grade students. Students can enroll in courses and see their grades. Everyone has a profile picture. The system securely stores everything in a database and only shows users what they're allowed to see."

### Medium Explanation (15 minutes)
1. Users login with email/password (get a token)
2. Token proves who they are in every request
3. Backend checks token + role + permissions
4. Allows or denies access based on rules
5. Works with a database that stores:
   - Users (with profile pictures)
   - Announcements (by teachers/admins)
   - Courses
   - Enrollments
   - etc.

### Deep Explanation (30 minutes)
Use the WORKFLOW.md and ARCHITECTURE_DIAGRAMS.md files!

---

## 🐛 COMMON QUESTIONS & ANSWERS

**Q: What if token expires?**
A: User gets logged out, needs to login again

**Q: Where is profile picture stored?**
A: As Base64 text in MongoDB User.profilePic field

**Q: Can students edit other student profiles?**
A: No, each student can only upload their own profile picture

**Q: Can teachers see student announcements?**
A: No, only students see all announcements. Teachers see their own.

**Q: What happens if I delete my account?**
A: All your data gets deleted from database

**Q: Is my password stored as plain text?**
A: No, it's hashed using bcrypt (can't be reversed)

**Q: Can admins delete teacher announcements?**
A: Yes, admins can delete any announcement

---

## 📊 DATA FLOW DIAGRAMS (Simple Overview)

### Profile Picture Upload
```
[User picks image] → [Convert to Base64] → [Send to backend] 
→ [Save to MongoDB] → [Update in browser] → [Image shows everywhere]
```

### Create & View Announcement
```
[Teacher writes] → [Save to DB] → [Students fetch] → [Display in feed]
```

### Authentication
```
[Login form] → [Check credentials] → [Create JWT] → [Store in browser] 
→ [Use in all requests] → [Backend verifies] → [Allow access]
```

---

## 🎯 KEY TAKEAWAYS

1. **Frontend** = What you see (React components)
2. **Backend** = Logic & rules (Express routes)
3. **Database** = Permanent storage (MongoDB)
4. **Token** = Proof of login (JWT)
5. **Role** = What you can do (Student/Teacher/Admin)

---

## 📚 DOCUMENTS TO READ

For more detailed info:
1. **WORKFLOW.md** - Complete feature documentation
2. **ARCHITECTURE_DIAGRAMS.md** - Visual flow diagrams
3. **This file** - Quick reference

---

## 💡 REMEMBER

- Everything starts with authentication (login)
- Every request includes token for security
- Backend checks role before allowing action
- Database stores data permanently
- Frontend just displays what backend returns
- Errors should be clear & helpful
- Always validate on both frontend AND backend

---

**Now you can explain AimerS to anyone! 🎓**
