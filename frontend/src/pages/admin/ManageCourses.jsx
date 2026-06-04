import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

export default function ManageCourses() {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [facultyList, setFacultyList] = useState([]);
    const [formData, setFormData] = useState({ title: '', code: '', credits: 3, description: '', faculty: '' });

    const fetchCourses = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/courses', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setCourses(data);
        } catch (error) {
            console.error("Failed to fetch courses");
        }
    };

    const fetchFaculty = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/faculty', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setFacultyList(data);
        } catch (error) {
            console.error("Failed to fetch faculty");
        }
    };

    useEffect(() => {
        fetchCourses();
        fetchFaculty();
    }, [user.token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/admin/courses', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setFormData({ title: '', code: '', credits: 3, description: '', faculty: '' });
                fetchCourses();
            } else {
                const err = await res.json();
                alert(err.message);
            }
        } catch (error) {
            alert('Error adding course');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        try {
            const res = await fetch(`http://localhost:5000/api/admin/courses/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) fetchCourses();
        } catch (error) {
            alert('Error deleting course');
        }
    };

    const handleUpdateFaculty = async (id, facultyId) => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/courses/${id}/faculty`, {
                method: 'PUT',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ facultyId })
            });
            if (res.ok) {
                fetchCourses();
            } else {
                alert('Failed to update faculty');
            }
        } catch (error) {
            alert('Error updating faculty');
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Manage Courses</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Create, update, and remove courses.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div className="notion-card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Create Course</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Title</label>
                            <input className="input-field" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Machine Learning" />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Course Code</label>
                            <input className="input-field" required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="e.g. CS404" />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Credits</label>
                            <input type="number" className="input-field" required value={formData.credits} onChange={e => setFormData({...formData, credits: parseInt(e.target.value)})} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Description</label>
                            <textarea className="input-field" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Assign Faculty</label>
                            <select className="input-field" value={formData.faculty} onChange={e => setFormData({...formData, faculty: e.target.value})}>
                                <option value="">Select a Faculty Member</option>
                                {facultyList.map(f => (
                                    <option key={f._id} value={f._id}>{f.name}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>Add Course</button>
                    </form>
                </div>

                <div className="notion-card" style={{ overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                            <tr>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Title</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Code</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Faculty Assignment</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Credits</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map((course, idx) => (
                                <tr key={course._id} style={{ borderBottom: idx !== courses.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                    <td style={{ padding: '1rem', fontWeight: 600 }}>{course.title}</td>
                                    <td style={{ padding: '1rem' }}>{course.code}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <select 
                                            value={course.faculty || ''} 
                                            onChange={(e) => handleUpdateFaculty(course._id, e.target.value)}
                                            style={{ background: 'rgba(0,0,0,0.5)', color: 'white', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                                        >
                                            <option value="" style={{ color: 'black' }}>Not Assigned</option>
                                            {facultyList.map(f => (
                                                <option key={f._id} value={f._id} style={{ color: 'black' }}>{f.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{course.credits}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <button onClick={() => handleDelete(course._id)} className="btn-primary" style={{ background: '#ef4444' }}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            {courses.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No courses created yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
