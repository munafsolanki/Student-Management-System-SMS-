import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { CheckCircle, XCircle } from 'lucide-react';

export default function ManageTeacherAttendance() {
    const { user } = useContext(AuthContext);
    const [faculty, setFaculty] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchFaculty = async () => {
            const res = await fetch('http://localhost:5000/api/admin/faculty', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) setFaculty(await res.json());
        };
        fetchFaculty();
    }, [user.token]);

    useEffect(() => {
        const fetchAttendance = async () => {
            const res = await fetch(`http://localhost:5000/api/admin/attendance?date=${selectedDate}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) setAttendanceRecords(await res.json());
        };
        fetchAttendance();
    }, [user.token, selectedDate]);

    const markAttendance = async (teacherId, status) => {
        const res = await fetch('http://localhost:5000/api/admin/attendance', {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${user.token}`,
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ teacherId, status, date: selectedDate })
        });
        if (res.ok) {
            const newRecord = await res.json();
            // Update local state without full refetch
            const exists = attendanceRecords.find(r => r.teacher._id === teacherId);
            if (exists) {
                setAttendanceRecords(attendanceRecords.map(r => r.teacher._id === teacherId ? { ...r, status } : r));
            } else {
                setAttendanceRecords([...attendanceRecords, Object.assign(newRecord, { teacher: { _id: teacherId } })]);
            }
        }
    };

    const getStatus = (teacherId) => {
        const record = attendanceRecords.find(r => r.teacher && r.teacher._id === teacherId);
        return record ? record.status : null;
    };

    return (
        <div>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Faculty Attendance</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Track daily attendance for teachers.</p>
                </div>
                <div>
                    <input type="date" className="input-field" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                </div>
            </header>

            <div className="notion-card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Teacher Name</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Email</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'right' }}>Mark Attendance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {faculty.map((t, idx) => (
                            <tr key={t._id} style={{ borderBottom: idx !== faculty.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                <td style={{ padding: '1rem', fontWeight: 600 }}>{t.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{t.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    {getStatus(t._id) === 'Present' && <span style={{ color: '#10b981', fontWeight: 600 }}>Present</span>}
                                    {getStatus(t._id) === 'Absent' && <span style={{ color: '#ef4444', fontWeight: 600 }}>Absent</span>}
                                    {getStatus(t._id) === 'Leave' && <span style={{ color: '#f59e0b', fontWeight: 600 }}>Leave</span>}
                                    {!getStatus(t._id) && <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                    <button onClick={() => markAttendance(t._id, 'Present')} style={{ padding: '0.5rem 0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <CheckCircle size={16} /> Present
                                    </button>
                                    <button onClick={() => markAttendance(t._id, 'Absent')} style={{ padding: '0.5rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <XCircle size={16} /> Absent
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {faculty.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No faculty registered yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
