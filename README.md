# AimerS - Student Management System

AimerS is a modern, responsive, and secure full-stack Student Management System designed to streamline academic operations, communication, and administrative tasks in educational institutions. Built on the MERN stack (MongoDB, Express, React, Node.js) and powered by Vite, AimerS features a robust Role-Based Access Control (RBAC) architecture, dynamic dashboards, attendance tracking, secure grading, announcement broadcasting, and real-time data export capabilities.

---

## 🌟 Key Features

### 🔐 1. Role-Based Access Control (RBAC)
- Distinct portals and custom dashboards for:
  - **Admin / HOD:** Manage courses, faculty profiles, student data, and global stats.
  - **Faculty:** Track attendance, input grades, review assigned courses, and view enrolled students.
  - **Student:** Track academic results, view course catalogs, check attendance history, and see announcements.
- Backend routing protected by JWT authentication and role validation middlewares.

### 📅 2. Attendance & Grading Management
- **Daily Attendance Tracker:** Faculty can register student attendance records (`Present`, `Absent`, `Late`) on a calendar-based interface.
- **Academic Grading:** Secure endpoints for faculty to update and submit semester grades/marks.
- **Duplicate Prevention:** Optimized MongoDB schema constraints (compound unique indexes) prevent multiple entries for the same student, course, and day.

### 📊 3. Dynamic Reports & CSV Export
- OOP-driven `AttendanceManager` class dynamically aggregates attendance statistics.
- Sortable reports (by name, percentage, sessions) with custom start and end date filters.
- **Export to CSV:** Direct raw download of student attendance data for external reporting and record-keeping.

### 📢 4. Announcement Broadcast System
- Broadcasters (Admins, HODs, Faculty) can publish notifications with prioritized severity tags (`High`, `Medium`, `Low`).
- Custom notifications populate directly on connected students' timelines.

### 🎨 5. Premium UI/UX & Theming
- Sleek modern layouts inspired by Notion UI guidelines.
- Dynamic **Dark & Light Mode** toggles using React Context API with CSS custom variables, persisting across browser sessions via LocalStorage.
- Interactive profile pictures utilizing Base64 encoding.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM v7, Lucide Icons, Vanilla CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose ODM |
| **Security** | JSON Web Tokens (JWT), Bcrypt.js |

---

## 📂 Project Structure

```text
SEproject/
├── backend/
│   ├── controllers/      # Route controllers (auth, faculty, student, etc.)
│   ├── middleware/       # JWT auth & route restriction middlewares
│   ├── models/           # Mongoose schemas (User, Course, Enrollment, Attendance)
│   ├── routes/           # Express API endpoints
│   ├── services/         # Business logic (e.g., Attendance aggregation service)
│   ├── index.js          # Entry point for backend server
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI elements (Layout, ProfilePicture)
│   │   ├── context/      # State management contexts (Auth, Theme)
│   │   ├── pages/        # Views (Login, Dashboards, ManageCourses, Catalog)
│   │   ├── main.jsx      # Vite app bootstrap
│   │   └── index.css     # Premium UI tokens & styling
│   └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/en) (v18.x or higher)
- [MongoDB](https://www.mongodb.com/) (Local database instance or MongoDB Atlas URI)

### Setup & Installation

1. **Clone the Repository:**
   ```bash
   git clone <your-repository-url>
   cd SEproject
   ```

2. **Configure Backend Environment:**
   Navigate to the `backend/` directory, create a `.env` file, and populate the following:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/aimers_db
   JWT_SECRET=your_super_secret_jwt_key
   ```

3. **Install Dependencies & Start Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *The server will start on `http://localhost:5000`.*

4. **Install Dependencies & Start Frontend:**
   Open a separate terminal window:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *The dev server will boot up on `http://localhost:5173`.*

---

## 🔒 Security Implementation Details

- **Password Hashing:** Passwords are salted (10 rounds) and hashed using `bcryptjs` before hitting MongoDB.
- **Route Protection Middleware:**
  ```javascript
  // Verifies Bearer Token in authorization header
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select('-password');
  ```
- **RBAC Enforcement:**
  ```javascript
  exports.authorize = (...roles) => {
      return (req, res, next) => {
          if (!roles.includes(req.user.role)) {
              return res.status(403).json({ message: 'Access Denied' });
          }
          next();
      };
  };
  ```

---

## 🔮 Future Enhancements

- **Stripe/Razorpay Gateway Integration:** Enable tuition fee processing through the Accountant dashboard.
- **WebSockets Notification Engine:** Implement real-time notifications for incoming announcements or graded assignments.
- **Academic Analysis Charts:** Integrate visual attendance trends using chart libraries (e.g., Chart.js or Recharts).

---

## 📄 License
This project is licensed under the ISC License.
