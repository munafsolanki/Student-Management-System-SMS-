import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { CalendarCheck } from 'lucide-react';

export default function MyAttendance() {
    const { user } = useContext(AuthContext);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAttendance = async () => {
            const res = await fetch('http://localhost:5000/api/student/attendance', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) setAttendance(await res.json());
            setLoading(false);
        };
        fetchAttendance();
    }, [user.token]);

    // Group attendance by course ID to calculate percentages
    const stats = {};
    attendance.forEach(record => {
        if (!record.course) return; // Malformed data defense
        const cId = record.course._id;
        if (!stats[cId]) {
            stats[cId] = { title: record.course.title, code: record.course.code, present: 0, total: 0 };
        }
        stats[cId].total += 1;
        if (record.status === 'Present') stats[cId].present += 1;
        if (record.status === 'Late') stats[cId].present += 0.5; // Custom rule: Late is half credit
    });

    const statList = Object.values(stats);

    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>My Attendance</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Overall attendance record per subject.</p>
            </header>

            {loading ? (
                <p>Loading attendance...</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {statList.map((st, idx) => {
                        const pct = Math.round((st.present / st.total) * 100);
                        const isDanger = pct < 75; // Less than 75% triggers danger color
                        
                        return (
                            <div key={idx} className="notion-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <div style={{ background: 'rgba(59,130,246,0.1)', padding: '0.75rem', borderRadius: '12px' }}>
                                        <CalendarCheck color="var(--primary)" size={24} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{st.title}</h3>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>{st.code}</span>
                                    </div>
                                </div>
                                
                                <div style={{ marginTop: '1rem', flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Attendance</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: isDanger ? '#ef4444' : '#10b981' }}>{pct}%</span>
                                    </div>
                                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${pct}%`, background: isDanger ? '#ef4444' : '#10b981', transition: 'width 0.5s ease-out' }}></div>
                                    </div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'right' }}>
                                        {st.present} / {st.total} Sessions Held
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                    
                    {statList.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                            <p style={{ color: 'var(--text-muted)' }}>No attendance records exist for you yet. Your teachers have not started roll call.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
