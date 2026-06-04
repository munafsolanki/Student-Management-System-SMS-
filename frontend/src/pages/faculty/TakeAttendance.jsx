import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function TakeAttendance() {
    const { user } = useContext(AuthContext);
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchStudents = async () => {
            const res = await fetch(`http://localhost:5000/api/faculty/courses/${courseId}/students`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) setStudents(await res.json());
            else navigate('/');
        };
        fetchStudents();
    }, [courseId, user.token, navigate]);

    useEffect(() => {
        const fetchAttendance = async () => {
            const res = await fetch(`http://localhost:5000/api/faculty/courses/${courseId}/attendance?date=${selectedDate}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) setAttendanceRecords(await res.json());
        };
        fetchAttendance();
    }, [courseId, user.token, selectedDate]);

    const markAttendance = async (studentId, status) => {
        const res = await fetch('http://localhost:5000/api/faculty/attendance', {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${user.token}`,
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ courseId, studentId, status, date: selectedDate })
        });
        
        if (res.ok) {
            const newRecord = await res.json();
            const exists = attendanceRecords.find(r => r.student === studentId);
            if (exists) {
                setAttendanceRecords(attendanceRecords.map(r => r.student === studentId ? { ...r, status } : r));
            } else {
                setAttendanceRecords([...attendanceRecords, Object.assign(newRecord, { student: studentId })]);
            }
        }
    };

    const getStatus = (studentId) => {
        const record = attendanceRecords.find(r => r.student === studentId);
        return record ? record.status : null;
    };

    return (
        <div>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate(-1)} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer' }}>&larr; Back</button>
                    <div>
                        <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Roll Call</h1>
                        <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Mark daily attendance for enrolled students.</p>
                    </div>
                </div>
                <div>
                    <input type="date" className="input-field" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                </div>
            </header>

            <div className="notion-card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Student Name</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Email</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'right' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((s, idx) => (
                            <tr key={s._id} style={{ borderBottom: idx !== students.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                <td style={{ padding: '1rem', fontWeight: 600 }}>{s.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{s.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    {getStatus(s._id) === 'Present' && <span style={{ color: '#10b981', fontWeight: 600 }}>Present</span>}
                                    {getStatus(s._id) === 'Absent' && <span style={{ color: '#ef4444', fontWeight: 600 }}>Absent</span>}
                                    {getStatus(s._id) === 'Late' && <span style={{ color: '#f59e0b', fontWeight: 600 }}>Late</span>}
                                    {!getStatus(s._id) && <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                    <button onClick={() => markAttendance(s._id, 'Present')} style={{ padding: '0.5rem 0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <CheckCircle size={16} />
                                    </button>
                                    <button onClick={() => markAttendance(s._id, 'Late')} style={{ padding: '0.5rem 0.75rem', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <Clock size={16} />
                                    </button>
                                    <button onClick={() => markAttendance(s._id, 'Absent')} style={{ padding: '0.5rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <XCircle size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {students.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No students enrolled.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
