const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, 'frontend', 'src');
const componentsPath = path.join(srcPath, 'components');
const pagesPath = path.join(srcPath, 'pages');
const contextPath = path.join(srcPath, 'context');

[componentsPath, pagesPath, contextPath].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const files = {
    'index.css': `:root {
  --bg-dark: #0f172a;
  --bg-surface: rgba(30, 41, 59, 0.7);
  --primary: #6366f1;
  --primary-hover: #4f46e5;
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  --accent: #10b981;
  --border-color: rgba(255, 255, 255, 0.1);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Inter', system-ui, sans-serif;
  background-color: var(--bg-dark);
  color: var(--text-main);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.glass-panel {
  background: var(--bg-surface);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-color);
  box-shadow: var(--glass-shadow);
  border-radius: 16px;
}

.text-gradient {
  background: linear-gradient(135deg, #818cf8, #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-2px);
}

.input-field {
  width: 100%;
  padding: 0.75rem;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-main);
  outline: none;
  transition: border-color 0.2s;
}

.input-field:focus {
  border-color: var(--primary);
}

/* Layout classes */
.app-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  border-right: 1px solid var(--border-color);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.main-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.stat-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-card h3 { color: var(--text-muted); font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; }
.stat-card .value { font-size: 2rem; font-weight: 700; color: var(--text-main); }
`,

    'context/AuthContext.jsx': `import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));
        setLoading(false);
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};`,

    'components/Layout.jsx': `import { useContext } from 'react';
import { Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, LayoutDashboard, UserSquare } from 'lucide-react';

export default function Layout() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    if (!user) return <Navigate to="/login" replace />;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-layout">
            <aside className="sidebar glass-panel" style={{ borderRadius: 0, borderTop: 0, borderBottom: 0, borderLeft: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>EduManage</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{user.role} Portal</p>
                </div>
                
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', textDecoration: 'none', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }}>
                        <LayoutDashboard size={18} /> Dashboard
                    </Link>
                </nav>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: 'auto', padding: '1rem 0', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {user.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <p style={{ margin: 0, fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user.name}</p>
                    </div>
                    <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} title="Logout">
                        <LogOut size={20} />
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}`,

    'pages/Login.jsx': `import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ email: '', password: '', name: '', role: 'Student' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = isLogin ? 'http://localhost:5000/api/auth/login' : 'http://localhost:5000/api/auth/register';
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                login(data);
                navigate('/');
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Failed to connect to server');
        }
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem', background: 'radial-gradient(circle at 50% -20%, #1e1b4b, var(--bg-dark))' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem', animation: 'fadeIn 0.5s ease' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>EduManage SMS</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{isLogin ? 'Welcome back! Please login.' : 'Create a new account'}</p>
                </div>
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {!isLogin && (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Full Name</label>
                                <input type="text" className="input-field" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Role</label>
                                <select className="input-field" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                                    <option value="Student">Student</option>
                                    <option value="Faculty">Faculty</option>
                                    <option value="Admin">Admin</option>
                                    <option value="HOD">HOD</option>
                                    <option value="Accountant">Accountant</option>
                                </select>
                            </div>
                        </>
                    )}
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Email Address</label>
                        <input type="email" className="input-field" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Password</label>
                        <input type="password" className="input-field" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                    </div>
                    
                    <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>
                        {isLogin ? 'Sign In' : 'Sign Up'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => setIsLogin(!isLogin)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>
            </div>
            <style>
                {\`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }\`}
            </style>
        </div>
    );
}`,

    'pages/Dashboard.jsx': `import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Users, BookOpen, Calendar, DollarSign } from 'lucide-react';

export default function Dashboard() {
    const { user } = useContext(AuthContext);

    // Dummy data conditionally rendered based on role
    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Welcome, {user.name}</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Here is what's happening today.</p>
                </div>
            </header>

            <div className="dashboard-grid">
                {['Admin', 'HOD'].includes(user.role) && (
                    <>
                        <div className="stat-card glass-panel">
                            <Users color="var(--primary)" size={24} />
                            <h3>Total Students</h3>
                            <div className="value">1,248</div>
                        </div>
                        <div className="stat-card glass-panel">
                            <BookOpen color="var(--accent)" size={24} />
                            <h3>Active Courses</h3>
                            <div className="value">42</div>
                        </div>
                    </>
                )}
                
                {user.role === 'Student' && (
                    <>
                        <div className="stat-card glass-panel">
                            <BookOpen color="var(--primary)" size={24} />
                            <h3>Enrolled Courses</h3>
                            <div className="value">5</div>
                        </div>
                        <div className="stat-card glass-panel">
                            <Calendar color="var(--accent)" size={24} />
                            <h3>Attendance</h3>
                            <div className="value">92%</div>
                        </div>
                    </>
                )}

                {user.role === 'Faculty' && (
                    <>
                        <div className="stat-card glass-panel">
                            <Users color="var(--primary)" size={24} />
                            <h3>My Students</h3>
                            <div className="value">156</div>
                        </div>
                        <div className="stat-card glass-panel">
                            <BookOpen color="var(--accent)" size={24} />
                            <h3>Courses Handled</h3>
                            <div className="value">3</div>
                        </div>
                    </>
                )}

                {user.role === 'Accountant' && (
                    <div className="stat-card glass-panel">
                        <DollarSign color="#f59e0b" size={24} />
                        <h3>Pending Fees</h3>
                        <div className="value">$12,450</div>
                    </div>
                )}
            </div>

            <div style={{ marginTop: '2rem' }} className="glass-panel">
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Recent Activity</h2>
                </div>
                <div style={{ padding: '1.5rem', color: 'var(--text-muted)' }}>
                    No recent activity to show.
                </div>
            </div>
        </div>
    );
}`,

    'App.jsx': `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            {/* Add more protected routes here */}
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;`,

    'main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);`
};

for (const [file, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(srcPath, file), content);
}
console.log('Frontend successfully scaffolded.');
