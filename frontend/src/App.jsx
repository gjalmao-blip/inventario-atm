import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import InventoryPage from './pages/InventoryPage';
import AdminPage from './pages/AdminPage';
import './App.css';

function App() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div>
      {isAuthenticated && (
        <nav className="navbar">
          <div className="navbar-brand">InvATM</div>
          <div className="navbar-links">
            <span className="navbar-user">Bienvenido, {user.username} ({user.role})</span>
            <Link to="/inventario">Inventario</Link>
            {user.role === 'admin' && <Link to="/admin">Administración</Link>}
            <button onClick={logout} className="logout-button-nav">Cerrar Sesión</button>
          </div>
        </nav>
      )}
      <main className={isAuthenticated ? 'content-with-navbar' : ''}>
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/inventario" />} />
          <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/inventario" />} />
          <Route path="/inventario" element={isAuthenticated ? <InventoryPage /> : <Navigate to="/login" />} />
          
          <Route 
            path="/admin" 
            element={isAuthenticated && user?.role === 'admin' ? <AdminPage /> : <Navigate to="/inventario" />} 
          />
          
          <Route path="*" element={<Navigate to={isAuthenticated ? "/inventario" : "/login"} />} />
        </Routes>
      </main>
    </div>
  );
}
export default App;