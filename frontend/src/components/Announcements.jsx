import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Bell, X, Edit2, Trash2 } from 'lucide-react';
import './Announcements.css';

export default function Announcements({ showCreateForm = false, onAnnouncementCreated = () => {} }) {
    const { user } = useContext(AuthContext);
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(showCreateForm);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ title: '', description: '', priority: 'medium' });

    // Fetch announcements
    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            let endpoint = 'http://localhost:5000/api/student/announcements';
            if (['Admin', 'HOD'].includes(user.role)) {
                endpoint = 'http://localhost:5000/api/admin/announcements';
            } else if (user.role === 'Faculty') {
                endpoint = 'http://localhost:5000/api/faculty/announcements';
            }
            
            const response = await fetch(endpoint, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });

            if (!response.ok) {
                // Fallback to student endpoint if the role-specific one isn't working
                const fallbackRes = await fetch('http://localhost:5000/api/student/announcements', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                const data = await fallbackRes.json();
                setAnnouncements(Array.isArray(data) ? data : []);
            } else {
                const data = await response.json();
                setAnnouncements(Array.isArray(data) ? data : []);
            }
            setError('');
        } catch (err) {
            setError('Failed to load announcements');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAnnouncement = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim() || !formData.description.trim()) {
            setError('Title and description are required');
            return;
        }

        try {
            let endpoint = 'http://localhost:5000/api/student/announcements';
            if (['Admin', 'HOD'].includes(user.role)) endpoint = 'http://localhost:5000/api/admin/announcements';
            else if (user.role === 'Faculty') endpoint = 'http://localhost:5000/api/faculty/announcements';

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const newAnnouncement = await response.json();
                setAnnouncements([newAnnouncement, ...announcements]);
                setFormData({ title: '', description: '', priority: 'medium' });
                setShowForm(false);
                setError('');
                onAnnouncementCreated();
            } else {
                setError('Failed to create announcement');
            }
        } catch (err) {
            setError('Error creating announcement');
            console.error(err);
        }
    };

    const handleUpdateAnnouncement = async (id) => {
        try {
            let endpoint = `http://localhost:5000/api/student/announcements/${id}`;
            if (['Admin', 'HOD'].includes(user.role)) endpoint = `http://localhost:5000/api/admin/announcements/${id}`;
            else if (user.role === 'Faculty') endpoint = `http://localhost:5000/api/faculty/announcements/${id}`;

            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const updated = await response.json();
                setAnnouncements(announcements.map(a => a._id === id ? updated : a));
                setEditingId(null);
                setFormData({ title: '', description: '', priority: 'medium' });
                setError('');
            } else {
                setError('Failed to update announcement');
            }
        } catch (err) {
            setError('Error updating announcement');
            console.error(err);
        }
    };

    const handleDeleteAnnouncement = async (id) => {
        if (!window.confirm('Are you sure you want to delete this announcement?')) return;

        try {
            let endpoint = `http://localhost:5000/api/student/announcements/${id}`;
            if (['Admin', 'HOD'].includes(user.role)) endpoint = `http://localhost:5000/api/admin/announcements/${id}`;
            else if (user.role === 'Faculty') endpoint = `http://localhost:5000/api/faculty/announcements/${id}`;

            const response = await fetch(endpoint, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${user.token}` }
            });

            if (response.ok) {
                setAnnouncements(announcements.filter(a => a._id !== id));
                setError('');
            } else {
                setError('Failed to delete announcement');
            }
        } catch (err) {
            setError('Error deleting announcement');
            console.error(err);
        }
    };

    const handleEditClick = (announcement) => {
        setEditingId(announcement._id);
        setFormData({
            title: announcement.title,
            description: announcement.description,
            priority: announcement.priority
        });
    };

    const canModerate = ['Faculty', 'Admin', 'HOD'].includes(user.role);
    const priorityColors = {
        low: '#3b82f6',
        medium: '#f59e0b',
        high: '#ef4444'
    };

    return (
        <div className="announcements-container">
            <div className="announcements-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Bell size={20} color="var(--primary)" />
                    <h2>Announcements</h2>
                </div>
                {canModerate && (
                    <button 
                        className="btn btn-primary" 
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? 'Cancel' : '+ New Announcement'}
                    </button>
                )}
            </div>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={() => setError('')} style={{ marginLeft: '0.5rem' }}>✕</button>
                </div>
            )}

            {(showForm || editingId) && canModerate && (
                <form className="announcement-form notion-card" onSubmit={(e) => {
                    e.preventDefault();
                    editingId ? handleUpdateAnnouncement(editingId) : handleCreateAnnouncement(e);
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>{editingId ? 'Edit Announcement' : 'Create New Announcement'}</h3>
                        <button 
                            type="button" 
                            className="close-btn" 
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                                setFormData({ title: '', description: '', priority: 'medium' });
                            }}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                            Title
                        </label>
                        <input 
                            type="text"
                            className="input-field"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            placeholder="Announcement title"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                            Description
                        </label>
                        <textarea 
                            className="input-field"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Announcement details"
                            rows="4"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                            Priority
                        </label>
                        <select 
                            className="input-field"
                            value={formData.priority}
                            onChange={(e) => setFormData({...formData, priority: e.target.value})}
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        {editingId ? 'Update Announcement' : 'Create Announcement'}
                    </button>
                </form>
            )}

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    Loading announcements...
                </div>
            ) : announcements.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No announcements yet
                </div>
            ) : (
                <div className="announcements-list">
                    {announcements.map(announcement => (
                        <div key={announcement._id} className="announcement-card notion-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                        <h3 style={{ margin: 0 }}>{announcement.title}</h3>
                                        <span 
                                            className="priority-badge"
                                            style={{ 
                                                backgroundColor: priorityColors[announcement.priority],
                                                color: 'white',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: '600',
                                                textTransform: 'uppercase'
                                            }}
                                        >
                                            {announcement.priority}
                                        </span>
                                    </div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>
                                        By {announcement.author?.name} • {new Date(announcement.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                {canModerate && announcement.author?._id === user._id && (
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button 
                                            className="icon-btn"
                                            onClick={() => handleEditClick(announcement)}
                                            title="Edit"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button 
                                            className="icon-btn danger"
                                            onClick={() => handleDeleteAnnouncement(announcement._id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <p style={{ margin: '0.75rem 0 0 0', lineHeight: '1.5' }}>
                                {announcement.description}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
