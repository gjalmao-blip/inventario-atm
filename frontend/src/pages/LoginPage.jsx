import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axiosConfig';

const LoginPage = () => {
    const [username, setUsername] = useState(''); 
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await apiClient.post('/login', { username, password }); 
            if (response.data.token) {
                login(response.data.token);
                navigate('/inventario');
            }
        } catch (error) {
            alert('Nombre de usuario o contraseña incorrectos.');
        }
    };
    return (
        <div className="auth-container">
            <h2>Iniciar Sesión</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    placeholder="Nombre de Usuario" 
                    required  autoComplete="username" 
                />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" required autoComplete="current-password" />
                <button type="submit">Entrar</button>
            </form>
          <p style={{textAlign: 'center', marginTop: '1rem'}}>¿No tienes cuenta? <Link to="/register">Regístrate</Link></p>
        </div>
    );
};
export default LoginPage;