import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/axiosConfig';

const RegisterPage = () => {
    const [username, setUsername] = useState(''); 
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            alert('Por favor, completa todos los campos.');
            return;
        }
        try {
            const response = await apiClient.post('/register', { username, password }); 
            if (response.status === 201) {
                alert('¡Usuario registrado con éxito! Ahora puedes iniciar sesión.');
                navigate('/login');
            }
        } catch (error) {
            alert(error.response?.data?.error || 'Error al registrar.');
        }
    };

    return (
        <div className="auth-container">
            <h2>Registro de Nuevo Usuario</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    placeholder="Nombre de Usuario"
                    required   autoComplete="username"
                />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" required  autoComplete="new-password"/>
                <button type="submit">Registrar</button>
            </form>
            <p style={{textAlign: 'center', marginTop: '1rem'}}>
                ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
            </p>
        </div>
    );
};

export default RegisterPage;