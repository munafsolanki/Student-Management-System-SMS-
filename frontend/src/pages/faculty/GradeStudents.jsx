import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';

export default function GradeStudents() {
    const { user } = useContext(AuthContext);
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    
    // Edit state
    const [editingId, setEditingId] = useState(null);
    const [gradeForm, setGradeForm] = useState({ marksObtained: '', totalMarks: 100, grade: '' });

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/faculty/courses/${courseId}/students`, {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok) {
                    setStudents(data);
                } else {
                    alert(data.message);
                    navigate('/');
                }
            } catch (error) {
                console.error("Failed to fetch students");
            }
        };
        fetchStudents();
    }, [courseId, user.token, navigate]);

    const handleSaveGrade = async (studentId) => {
        try {
            const res = await fetch('http://localhost:5000/api/faculty/grade', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({
                    studentId,
                    courseId,
                    marksObtained: parseInt(gradeForm.marksObtained),
                    totalMarks: parseInt(gradeForm.totalMarks),
                    grade: gradeForm.grade || determineGrade(parseInt(gradeForm.marksObtained), parseInt(gradeForm.totalMarks)),
                    semester: 'Current'
                })
            });

            if (res.ok) {
                setEditingId(null);
                // Simple trick to refresh locally without full network fetch
                setStudents(students.map(s => s._id === studentId ? { ...s, marksObtained: gradeForm.marksObtained, totalMarks: gradeForm.totalMarks, grade: gradeForm.grade || determineGrade(parseInt(gradeForm.marksObtained), parseInt(gradeForm.totalMarks)) } : s));
            } else {
                alert('Failed to save grades');
            }
        } catch (error) {
            alert('Error updating grade');
        }
    };

    const determineGrade = (marks, total) => {
        const pct = (marks / total) * 100;
        if (pct >= 90) return 'A+';
        if (pct >= 80) return 'A';
        if (pct >= 70) return 'B';
        if (pct >= 60) return 'C';
        if (pct >= 50) return 'D';
        return 'F';
    };

    const startEditing = (student) => {
        setEditingId(student._id);
        setGradeForm({
            marksObtained: student.marksObtained || '',
            totalMarks: student.totalMarks || 100,
            grade: student.grade === 'N/A' ? '' : student.grade
        });
    };

    return (
        <div>
            <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer' }}>&larr; Back</button>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Grade Roster</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Evaluate enrolled students.</p>
                </div>
            </header>

            <div className="notion-card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Student Name</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Email</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Marks</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Grade</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((s, idx) => (
                            <tr key={s._id} style={{ borderBottom: idx !== students.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                <td style={{ padding: '1rem', fontWeight: 600 }}>{s.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{s.email}</td>
                                
                                {editingId === s._id ? (
                                    <>
                                        <td style={{ padding: '1rem' }}>
                                            <input type="number" style={{ width: '60px', padding: '0.25rem', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--primary)', borderRadius: '4px' }} value={gradeForm.marksObtained} onChange={e => setGradeForm({...gradeForm, marksObtained: e.target.value})} placeholder="Obt" />
                                            <span style={{ margin: '0 0.5rem' }}>/</span>
                                            <input type="number" style={{ width: '60px', padding: '0.25rem', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '4px' }} value={gradeForm.totalMarks} onChange={e => setGradeForm({...gradeForm, totalMarks: e.target.value})} />
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <input type="text" style={{ width: '60px', padding: '0.25rem', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '4px' }} value={gradeForm.grade} onChange={e => setGradeForm({...gradeForm, grade: e.target.value})} placeholder="Auto" />
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <button onClick={() => handleSaveGrade(s._id)} style={{ padding: '0.5rem 1rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, marginRight: '0.5rem' }}>Save</button>
                                            <button onClick={() => setEditingId(null)} style={{ padding: '0.5rem 1rem', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--text-muted)', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td style={{ padding: '1rem' }}>
                                            {s.marksObtained !== null ? `${s.marksObtained} / ${s.totalMarks}` : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not graded</span>}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {s.grade !== 'N/A' ? (
                                                <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.25rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>{s.grade}</span>
                                            ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <button onClick={() => startEditing(s)} style={{ padding: '0.5rem 1rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Provide Marks</button>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                        {students.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No students enrolled in this course yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
