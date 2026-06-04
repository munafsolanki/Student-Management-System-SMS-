import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Users, BookOpen, Calendar, DollarSign } from 'lucide-react';
import Announcements from '../components/Announcements';

export default function Dashboard() {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({
        studentCoursesCount: 0,
        adminStudents: 0,
        adminCourses: 0,
        facultyCourses: 0,
        facultyStudents: 0
    });

    useEffect(() => {
        if (user.role === 'Student') {
            fetch('http://localhost:5000/api/student/courses', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setStats(s => ({ ...s, studentCoursesCount: data.length }));
                }
            })
            .catch(err => console.error(err));
        } else if (user.role === 'Admin') {
            fetch('http://localhost:5000/api/admin/dashboard-stats', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            })
            .then(res => res.json())
            .then(data => setStats(s => ({ ...s, adminStudents: data.students, adminCourses: data.courses })))
            .catch(err => console.error(err));
        } else if (user.role === 'Faculty') {
            fetch('http://localhost:5000/api/faculty/dashboard-stats', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            })
            .then(res => res.json())
            .then(data => setStats(s => ({ ...s, facultyCourses: data.coursesHandled, facultyStudents: data.myStudents })))
            .catch(err => console.error(err));
        }
    }, [user.role, user.token]);

    // Dummy data conditionally rendered based on role for non-student
    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Welcome, {user.name}</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Here is what's happening today.</p>
                </div>
            </header>

            <div className="dashboard-grid">
                {['Admin', 'HOD'].includes(user.role) && (
                    <>
                        <div className="stat-card notion-card">
                            <Users color="var(--primary)" size={24} />
                            <h3>Total Students</h3>
                            <div className="value">{stats.adminStudents}</div>
                        </div>
                        <div className="stat-card notion-card">
                            <BookOpen color="var(--accent)" size={24} />
                            <h3>Active Courses</h3>
                            <div className="value">{stats.adminCourses}</div>
                        </div>
                    </>
                )}

                {user.role === 'Student' && (
                    <>
                        <div className="stat-card notion-card">
                            <BookOpen color="var(--primary)" size={24} />
                            <h3>Enrolled Courses</h3>
                            <div className="value">{stats.studentCoursesCount}</div>
                        </div>
                    </>
                )}

                {user.role === 'Faculty' && (
                    <>
                        <div className="stat-card notion-card">
                            <Users color="var(--primary)" size={24} />
                            <h3>My Students</h3>
                            <div className="value">{stats.facultyStudents}</div>
                        </div>
                        <div className="stat-card notion-card">
                            <BookOpen color="var(--accent)" size={24} />
                            <h3>Courses Handled</h3>
                            <div className="value">{stats.facultyCourses}</div>
                        </div>
                    </>
                )}

                {user.role === 'Accountant' && (
                    <div className="stat-card notion-card">
                        <DollarSign color="#f59e0b" size={24} />
                        <h3>Pending Fees</h3>
                        <div className="value">$12,450</div>
                    </div>
                )}
            </div>

            <div style={{ marginTop: '2rem' }}>
                <Announcements />
            </div>
        </div>
    );
}