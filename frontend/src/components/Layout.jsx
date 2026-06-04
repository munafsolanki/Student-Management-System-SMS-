import { useContext } from 'react';
import { Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { LogOut, LayoutDashboard, UserSquare, Users, BookOpen, FileText, Calendar, Moon, Sun, GraduationCap } from 'lucide-react';
import ProfilePicture from './ProfilePicture';

export default function Layout() {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();

    if (!user) return <Navigate to="/login" replace />;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-layout">
            <aside className="sidebar notion-card" style={{ borderRadius: 0, borderTop: 0, borderBottom: 0, borderLeft: 0, boxShadow: 'none' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>AimerS</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{user.role} Portal</p>
                </div>
                
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }}>
                        <LayoutDashboard size={18} /> Dashboard
                    </Link>
                    {user.role === 'Admin' && (
                        <>
                            <Link to="/admin/courses" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <BookOpen size={18} /> Manage Courses
                            </Link>
                            <Link to="/admin/faculty" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <Users size={18} /> Manage Faculty
                            </Link>
                            <Link to="/admin/students" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <GraduationCap size={18} /> Manage Students
                            </Link>
                            <Link to="/admin/teacher-attendance" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <Calendar size={18} /> Teacher Attendance
                            </Link>
                        </>
                    )}
                    {user.role === 'Faculty' && (
                        <Link to="/faculty/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                            <BookOpen size={18} /> Teacher Dashboard
                        </Link>
                    )}
                    {user.role === 'Student' && (
                        <>
                            <Link to="/course-catalog" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <BookOpen size={18} /> Course Catalog
                            </Link>
                            <Link to="/my-courses" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <FileText size={18} /> My Courses
                            </Link>
                            <Link to="/exam-results" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <FileText size={18} /> Exam Results
                            </Link>
                            <Link to="/my-attendance" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px' }}>
                                <Calendar size={18} /> My Attendance
                            </Link>
                        </>
                    )}
                </nav>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: 'auto', padding: '1rem 0', borderTop: '1px solid var(--border-color)' }}>
                    <ProfilePicture user={user} size="small" showUpload={user.role === 'Student' || user.role === 'Faculty'} onUploadSuccess={() => window.location.reload()} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <p style={{ margin: 0, fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user.name}</p>
                    </div>
                    <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} title="Toggle Theme">
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>
                    <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} title="Logout">
                        <LogOut size={20} />
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}