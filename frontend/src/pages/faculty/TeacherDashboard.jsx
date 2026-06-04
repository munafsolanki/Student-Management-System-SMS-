import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/faculty/courses', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok) setCourses(data);
            } catch (error) {
                console.error("Failed to fetch courses");
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, [user.token]);

    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Faculty Dashboard</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Select an assigned course to manage your students.</p>
            </header>

            {loading ? (
                <p>Loading assigned courses...</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {courses.map(course => (
                        <div key={course._id} className="notion-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                <div style={{ background: 'rgba(59,130,246,0.1)', padding: '0.75rem', borderRadius: '12px' }}>
                                    <BookOpen color="var(--primary)" size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{course.title}</h3>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>{course.code}</span>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                                {course.description || "No description."}
                            </p>
                            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                <Link to={`/faculty/courses/${course._id}/attendance`} style={{ textAlign: 'center', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', textDecoration: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem' }}>
                                    Mark Attendance
                                </Link>
                                <Link to={`/faculty/courses/${course._id}/attendance-summary`} style={{ textAlign: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: 'white', textDecoration: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem' }}>
                                    View Reports
                                </Link>
                                <Link to={`/faculty/courses/${course._id}/grade`} style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '0.75rem', background: 'var(--primary)', color: 'white', textDecoration: 'none', borderRadius: '8px', fontWeight: 600 }}>
                                    Manage Students & Grades
                                </Link>
                            </div>
                        </div>
                    ))}
                    {courses.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '2rem', textAlign: 'center', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                            You have no assigned courses yet. Wait for an administrator to assign you subjects.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
