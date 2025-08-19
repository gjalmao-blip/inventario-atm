import { useState, useEffect } from 'react';
import apiClient from '../api/axiosConfig';
import './AdminPage.css'; 

const AdminPage = () => {
    const [users, setUsers] = useState([]);

    const fetchUsers = async () => {
        try {
            const res = await apiClient.get('/api/users');
            setUsers(res.data.data);
        } catch (error) {
            console.error("Error fetching users:", error);
            alert("No se pudo cargar la lista de usuarios.");
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await apiClient.put(`/api/users/${userId}/role`, { role: newRole });
            alert('Rol actualizado con éxito.');
            fetchUsers(); 
        } catch (error) {
            alert('Error al actualizar el rol.');
        }
    };

    const handleStatusChange = async (userId, newStatus) => {
        try {
            await apiClient.put(`/api/users/${userId}/status`, { status: newStatus });
            alert('Estado del usuario actualizado.');
            fetchUsers(); 
        } catch (error) {
            alert('Error al actualizar el estado.');
        }
    };

    return (
        <div className="admin-container">
            <h1>Panel de Administración de Usuarios</h1>
            <p>Desde aquí puedes aprobar nuevos registros y asignar roles.</p>
            <div className="table-wrapper">
                <table className="user-table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Rol Asignado</th>
                            <th>Estado de la Cuenta</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.username}</td>
                                <td>
                                    <select 
                                        defaultValue={user.role} 
                                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                        disabled={user.role === 'admin'} 
                                    >
                                        <option value="lector">Lector (Solo Ver)</option>
                                        <option value="escritor">Escritor (Ver y Editar)</option>
                                        <option value="admin">Administrador</option>
                                    </select>
                                </td>
                                <td>
                                    <span className={`status-badge status-${user.status}`}>
                                        {user.status}
                                    </span>
                                </td>
                                <td>
                                    {user.status === 'pendiente' && (
                                        <button className="approve-btn" onClick={() => handleStatusChange(user.id, 'aprobado')}>
                                            Aprobar Registro
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminPage;