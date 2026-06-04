import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Camera } from 'lucide-react';
import './ProfilePicture.css';

export default function ProfilePicture({ user, size = 'medium', showUpload = false, onUploadSuccess = () => {} }) {
    const { user: authUser, login } = useContext(AuthContext);
    const { isDark } = useContext(ThemeContext);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');

    // Get initials from name
    const getInitials = (name) => {
        if (!name) return '?';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    // Get background color based on name (consistent hashing)
    const getBackgroundColor = (name) => {
        if (!name) return isDark ? '#4f46e5' : '#818cf8';
        
        // Simple hash function
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        // Color palette - muted colors for dark and light modes
        const darkColors = [
            '#334155', // slate-700
            '#3f3f46', // zinc-700
            '#374151', // gray-700
            '#1f2937', // gray-800
            '#27272a'  // zinc-800
        ];
        
        const lightColors = [
            '#cbd5e1', // slate-300
            '#d4d4d8', // zinc-300
            '#d1d5db', // gray-300
            '#e2e8f0', // slate-200
            '#e5e7eb'  // gray-200
        ];
        
        const colors = isDark ? darkColors : lightColors;
        const index = Math.abs(hash) % colors.length;
        return colors[index];
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file');
            return;
        }

        // Validate file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setError('Image must be less than 2MB');
            return;
        }

        setIsUploading(true);
        setError('');

        try {
            // Convert image to base64
            const reader = new FileReader();
            reader.onload = async (event) => {
                const base64Image = event.target.result;
                
                // Send to backend
                const response = await fetch('http://localhost:5000/api/auth/profile-pic', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authUser.token}`
                    },
                    body: JSON.stringify({ profilePic: base64Image })
                });

                if (response.ok) {
                    const data = await response.json();
                    login(data);
                    onUploadSuccess();
                    setError('');
                } else {
                    setError('Failed to upload image');
                }
                setIsUploading(false);
            };
            reader.readAsDataURL(file);
        } catch (err) {
            setError('Error uploading image');
            setIsUploading(false);
        }
    };

    const displayUser = user || authUser;
    const initials = getInitials(displayUser.name);
    const bgColor = getBackgroundColor(displayUser.name);
    const sizeClass = `profile-pic-${size}`;

    return (
        <div className={`profile-picture ${sizeClass}`}>
            {displayUser.profilePic ? (
                <img 
                    src={displayUser.profilePic} 
                    alt={displayUser.name}
                    className="profile-image"
                />
            ) : (
                <div 
                    className="profile-initials"
                    style={{ 
                        backgroundColor: bgColor, 
                        color: isDark ? '#f8fafc' : '#0f172a' 
                    }}
                >
                    {initials}
                </div>
            )}
            
            {showUpload && (
                <div className="profile-upload-overlay">
                    <label htmlFor="profile-upload" className="upload-label" title="Click to upload profile picture" style={{ cursor: 'pointer', display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                        <Camera size={20} color="white" />
                    </label>
                    <input 
                        id="profile-upload"
                        type="file" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                        className="hidden"
                    />
                </div>
            )}
            
            {error && <div className="upload-error">{error}</div>}
        </div>
    );
}
