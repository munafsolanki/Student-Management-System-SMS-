import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FileDown, Calendar, ArrowLeft, ArrowUpDown } from 'lucide-react';

export default function AttendanceSummary() {
    const { courseId } = useParams();
    const { user } = useContext(AuthContext);
    const [summary, setSummary] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('name');
    const [order, setOrder] = useState('asc');
    
    // Default dates: Start of current month to today
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const today = now.toISOString().split('T')[0];
    
    const [startDate, setStartDate] = useState(firstDay);
    const [endDate, setEndDate] = useState(today);

    const fetchSummary = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:5000/api/faculty/courses/${courseId}/attendance-summary?startDate=${startDate}&endDate=${endDate}&sortBy=${sortBy}&order=${order}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSummary(data.summary);
            }
        } catch (error) {
            console.error("Error fetching summary:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (user && user.token) {
            fetchSummary();
        }
    }, [user.token, courseId, sortBy, order]);

    const handleSort = (field) => {
        if (sortBy === field) {
            setOrder(order === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setOrder('asc');
        }
    };

    const handleExportCSV = () => {
        const url = `http://localhost:5000/api/faculty/courses/${courseId}/attendance-summary?startDate=${startDate}&endDate=${endDate}&sortBy=${sortBy}&order=${order}&format=csv`;
        
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `attendance_summary_${courseId}.csv`);
        
        // This won't work perfectly with our auth middleware unless we handle the token.
        // For simplicity in this demo, we'll use window.open or fetch with blob.
        // Fetching with blob is more secure as it includes headers.
        
        fetch(url, {
            headers: { 'Authorization': `Bearer ${user.token}` }
        })
        .then(response => response.blob())
        .then(blob => {
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `attendance_report_${startDate}_to_${endDate}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        });
    };

    return (
        <div className="animate-in fade-in duration-500">
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <Link to="/faculty/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '1rem' }}>
                        <ArrowLeft size={16} /> Back to Dashboard
                    </Link>
                    <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em' }}>Attendance Summary</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>View and export historical attendance data for your course.</p>
                </div>
                
                <button 
                    onClick={handleExportCSV}
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.75rem', 
                        background: 'var(--primary)', 
                        color: 'white', 
                        padding: '0.75rem 1.25rem', 
                        borderRadius: '12px', 
                        border: 'none', 
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                    }}
                >
                    <FileDown size={20} /> Export CSV
                </button>
            </header>

            <div className="notion-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Calendar size={20} color="var(--primary)" />
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Start Date</label>
                            <input 
                                type="date" 
                                value={startDate} 
                                onChange={(e) => setStartDate(e.target.value)}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.5rem', color: 'white' }}
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>End Date</label>
                            <input 
                                type="date" 
                                value={endDate} 
                                onChange={(e) => setEndDate(e.target.value)}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.5rem', color: 'white' }}
                            />
                        </div>
                    </div>
                    <button 
                        onClick={fetchSummary}
                        style={{ 
                            background: 'rgba(255,255,255,0.1)', 
                            border: '1px solid var(--border-color)', 
                            padding: '0.5rem 1.5rem', 
                            borderRadius: '8px', 
                            color: 'white', 
                            cursor: 'pointer',
                            marginTop: '1.25rem'
                        }}
                    >
                        Apply Filter
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <div className="spinner"></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Generating report...</p>
                </div>
            ) : (
                <div className="notion-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.01)' }}>
                                <th onClick={() => handleSort('name')} style={{ padding: '1.25rem 1.5rem', cursor: 'pointer', userSelect: 'none' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        Student Name <ArrowUpDown size={14} opacity={sortBy === 'name' ? 1 : 0.3} />
                                    </div>
                                </th>
                                <th style={{ padding: '1.25rem 1.5rem' }}>Email</th>
                                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>Present</th>
                                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>Late</th>
                                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>Absent</th>
                                <th onClick={() => handleSort('attendancePercentage')} style={{ padding: '1.25rem 1.5rem', cursor: 'pointer', userSelect: 'none' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        Percentage <ArrowUpDown size={14} opacity={sortBy === 'attendancePercentage' ? 1 : 0.3} />
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {summary.map((row, idx) => {
                                const isWarning = row.attendancePercentage < 75;
                                return (
                                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} className="table-row-hover">
                                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>{row.name}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{row.email}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                                            <span style={{ color: '#10b981', fontWeight: 700 }}>{row.present}</span>
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                                            <span style={{ color: '#f59e0b', fontWeight: 700 }}>{row.late}</span>
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                                            <span style={{ color: '#ef4444', fontWeight: 700 }}>{row.absent}</span>
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{ 
                                                        height: '100%', 
                                                        width: `${row.attendancePercentage}%`, 
                                                        background: isWarning ? '#ef4444' : '#10b981'
                                                    }}></div>
                                                </div>
                                                <span style={{ minWidth: '40px', fontWeight: 700, color: isWarning ? '#ef4444' : '#10b981' }}>
                                                    {row.attendancePercentage}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    
                    {summary.length === 0 && (
                        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No attendance records found for this date range.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
