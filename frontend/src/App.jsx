import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CourseDetails from './pages/student/CourseDetails';
import ExamResults from './pages/student/ExamResults';
import CourseCatalog from './pages/student/CourseCatalog';
import MyAttendance from './pages/student/MyAttendance';
import ManageCourses from './pages/admin/ManageCourses';
import ManageTeacherAttendance from './pages/admin/ManageTeacherAttendance';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageStudents from './pages/admin/ManageStudents';
import TeacherDashboard from './pages/faculty/TeacherDashboard';
import GradeStudents from './pages/faculty/GradeStudents';
import TakeAttendance from './pages/faculty/TakeAttendance';
import AttendanceSummary from './pages/faculty/AttendanceSummary';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            
            {/* Student Routes */}
            <Route path="/my-courses" element={<CourseDetails />} />
            <Route path="/exam-results" element={<ExamResults />} />
            <Route path="/course-catalog" element={<CourseCatalog />} />
            <Route path="/my-attendance" element={<MyAttendance />} />
            
            {/* Admin Routes */}
            <Route path="/admin/courses" element={<ManageCourses />} />
            <Route path="/admin/teacher-attendance" element={<ManageTeacherAttendance />} />
            <Route path="/admin/faculty" element={<ManageFaculty />} />
            <Route path="/admin/students" element={<ManageStudents />} />
            
            {/* Faculty Routes */}
            <Route path="/faculty/dashboard" element={<TeacherDashboard />} />
            <Route path="/faculty/courses/:courseId/grade" element={<GradeStudents />} />
            <Route path="/faculty/courses/:courseId/attendance" element={<TakeAttendance />} />
            <Route path="/faculty/courses/:courseId/attendance-summary" element={<AttendanceSummary />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;