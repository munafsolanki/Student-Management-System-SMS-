import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { PlusCircle, CheckCircle } from 'lucide-react';

export default function CourseCatalog() {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCatalog = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/student/catalog', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setCourses(data);
        } catch (error) {
            console.error("Failed to fetch catalog");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCatalog();
    }, [user.token]);

    const handleEnroll = async (courseId) => {
        try {
            const res = await fetch('http://localhost:5000/api/student/enroll', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ courseId })
            });

            if (res.ok) {
                alert('Successfully enrolled!');
                fetchCatalog(); // Refresh to update "isEnrolled" status
            } else {
                const data = await res.json();
                alert(data.message);
            }
        } catch (error) {
            alert('Error during enrollment');
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Course Catalog</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Browse and enroll in available courses.</p>
            </header>

            {loading ? (
                <p>Loading course catalog...</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {courses.map(course => (
                        <div key={course._id} className="notion-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{course.title}</h3>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>{course.code}</span>
                                </div>
                                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                                    {course.credits} CR
                                </span>
                            </div>
                            
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                                {course.description || 'No description provided.'}
                            </p>

                            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                {course.isEnrolled ? (
                                    <button disabled style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', fontWeight: 600, cursor: 'not-allowed' }}>
                                        <CheckCircle size={18} /> Enrolled
                                    </button>
                                ) : (
                                    <button onClick={() => handleEnroll(course._id)} style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', transition: 'filter 0.2s' }} onMouseOver={e => e.target.style.filter = 'brightness(1.1)'} onMouseOut={e => e.target.style.filter = 'brightness(1)'}>
                                        <PlusCircle size={18} /> Enroll Now
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {courses.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                            <p style={{ color: 'var(--text-muted)' }}>No courses are currently open for enrollment.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
