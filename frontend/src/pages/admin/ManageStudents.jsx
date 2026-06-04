import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { UserPlus, Mail, Shield, User, GraduationCap, Book } from 'lucide-react';

export default function ManageStudents() {
    const { user } = useContext(AuthContext);
    const [studentList, setStudentList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ 
        name: '', 
        email: '', 
        password: '', 
        studentId: '', 
        major: '',
        enrollmentYear: new Date().getFullYear()
    });

    const fetchStudents = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/students', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setStudentList(data);
        } catch (error) {
            console.error("Failed to fetch students");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, [user.token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/admin/students', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setFormData({ 
                    name: '', 
                    email: '', 
                    password: '', 
                    studentId: '', 
                    major: '',
                    enrollmentYear: new Date().getFullYear()
                });
                fetchStudents();
            } else {
                const err = await res.json();
                alert(err.message);
            }
        } catch (error) {
            alert('Error adding student');
        }
    };

    return (
        <div className="animate-in fade-in duration-500">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Manage Students</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>View and enroll new students into the system.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div className="notion-card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(139,92,246,0.1)', padding: '0.5rem', borderRadius: '8px' }}>
                            <GraduationCap color="#8b5cf6" size={18} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Enroll New Student</h2>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Full Name</label>
                                <div style={{ position: 'relative' }}>
                                    <User style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input 
                                        className="input-field" 
                                        style={{ paddingLeft: '2.5rem' }}
                                        required 
                                        value={formData.name} 
                                        onChange={e => setFormData({...formData, name: e.target.value})} 
                                        placeholder="e.g. Aryan Sharma" 
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Email Address</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input 
                                        type="email"
                                        className="input-field" 
                                        style={{ paddingLeft: '2.5rem' }}
                                        required 
                                        value={formData.email} 
                                        onChange={e => setFormData({...formData, email: e.target.value})} 
                                        placeholder="student@school.com" 
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Shield style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                <input 
                                    type="password"
                                    className="input-field" 
                                    style={{ paddingLeft: '2.5rem' }}
                                    required 
                                    value={formData.password} 
                                    onChange={e => setFormData({...formData, password: e.target.value})} 
                                    placeholder="••••••••" 
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Student ID</label>
                                <input 
                                    className="input-field" 
                                    value={formData.studentId} 
                                    onChange={e => setFormData({...formData, studentId: e.target.value})} 
                                    placeholder="e.g. STU12345" 
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Major / Branch</label>
                                <div style={{ position: 'relative' }}>
                                    <Book style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input 
                                        className="input-field" 
                                        style={{ paddingLeft: '2.5rem' }}
                                        value={formData.major} 
                                        onChange={e => setFormData({...formData, major: e.target.value})} 
                                        placeholder="e.g. Computer Science" 
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Enrollment Year</label>
                            <input 
                                type="number"
                                className="input-field" 
                                value={formData.enrollmentYear} 
                                onChange={e => setFormData({...formData, enrollmentYear: parseInt(e.target.value)})} 
                                placeholder="2026" 
                            />
                        </div>

                        <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>Enroll Student</button>
                    </form>
                </div>

                <div className="notion-card" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.01)' }}>
                        <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Registered Students</h2>
                    </div>
                    {loading ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading student list...</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                                    <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Name</th>
                                    <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Email</th>
                                    <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', textAlign: 'center' }}>Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {studentList.map((s, idx) => (
                                    <tr key={s._id} style={{ borderBottom: idx !== studentList.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>{s.name}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)' }}>{s.email}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', fontSize: '0.75rem', fontWeight: 700 }}>
                                                {s.role}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {studentList.length === 0 && (
                                    <tr>
                                        <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No students found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
