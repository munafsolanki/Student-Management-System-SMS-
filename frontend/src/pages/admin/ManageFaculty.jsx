import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { UserPlus, Mail, Shield, User } from 'lucide-react';

export default function ManageFaculty() {
    const { user } = useContext(AuthContext);
    const [facultyList, setFacultyList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', department: '', designation: '' });

    const fetchFaculty = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/faculty', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setFacultyList(data);
        } catch (error) {
            console.error("Failed to fetch faculty");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFaculty();
    }, [user.token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/admin/faculty', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setFormData({ name: '', email: '', password: '', department: '', designation: '' });
                fetchFaculty();
            } else {
                const err = await res.json();
                alert(err.message);
            }
        } catch (error) {
            alert('Error adding faculty member');
        }
    };

    return (
        <div className="animate-in fade-in duration-500">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Manage Faculty</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>View and add new teachers to the platform.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div className="notion-card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(59,130,246,0.1)', padding: '0.5rem', borderRadius: '8px' }}>
                            <UserPlus color="var(--primary)" size={18} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Add New Teacher</h2>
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
                                        placeholder="e.g. Rahul Diwan" 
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
                                        placeholder="teacher@school.com" 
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
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Department</label>
                                <input 
                                    className="input-field" 
                                    value={formData.department} 
                                    onChange={e => setFormData({...formData, department: e.target.value})} 
                                    placeholder="e.g. Computer Science" 
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Designation</label>
                                <input 
                                    className="input-field" 
                                    value={formData.designation} 
                                    onChange={e => setFormData({...formData, designation: e.target.value})} 
                                    placeholder="e.g. Senior Lecturer" 
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>Create Teacher Account</button>
                    </form>
                </div>

                <div className="notion-card" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.01)' }}>
                        <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Active Faculty Members</h2>
                    </div>
                    {loading ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading faculty list...</div>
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
                                {facultyList.map((f, idx) => (
                                    <tr key={f._id} style={{ borderBottom: idx !== facultyList.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>{f.name}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)' }}>{f.email}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '0.75rem', fontWeight: 700 }}>
                                                {f.role}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
