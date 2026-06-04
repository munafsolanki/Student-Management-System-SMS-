import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

export default function ExamResults() {
    const { user } = useContext(AuthContext);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/student/results', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok) setResults(data);
            } catch (error) {
                console.error("Failed to fetch results");
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [user.token]);

    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Examination Results</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Your transcript and recent grades.</p>
            </header>

            {loading ? (
                <p>Loading results...</p>
            ) : (
                <div className="notion-card" style={{ overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                            <tr>
                                <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Course Code</th>
                                <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Course Title</th>
                                <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Semester</th>
                                <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Marks (Obt/Tot)</th>
                                <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result, idx) => (
                                <tr key={result._id} style={{ borderBottom: idx !== results.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                    <td style={{ padding: '1rem', fontWeight: 600 }}>{result.courseCode}</td>
                                    <td style={{ padding: '1rem' }}>{result.courseTitle}</td>
                                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{result.semester}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {result.marksObtained} <span style={{ color: 'var(--text-muted)' }}>/ {result.totalMarks}</span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ 
                                            background: result.grade.includes('A') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                            color: result.grade.includes('A') ? '#10b981' : '#f59e0b',
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '4px',
                                            fontWeight: 600
                                        }}>
                                            {result.grade}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {results.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>You have no recorded examination results.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
