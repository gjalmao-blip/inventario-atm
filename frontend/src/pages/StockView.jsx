import { useState, useEffect } from 'react';
import apiClient from '../api/axiosConfig';
import MovementHistory from './MovementHistory';

const StockView = ({ movements, refreshMovements }) => {
    const [stockItems, setStockItems] = useState([]);
    const [form, setForm] = useState({ nombre: '', tipo: '', marca: '', modelo: '', cantidad: 0, notas: '' });
    const [editingItem, setEditingItem] = useState(null);

    const fetchStockItems = async () => {
        try {
            const res = await apiClient.get('/api/stock');
            setStockItems(res.data.data);
        } catch (error) {
            console.error("Error cargando el stock:", error);
        }
    };

    useEffect(() => { fetchStockItems(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const finalValue = name === 'cantidad' ? parseInt(value, 10) : value;
        setForm(prevForm => ({ ...prevForm, [name]: finalValue }));
    };

    const handleAction = async (apiCall) => {
        try {
            await apiCall();
            fetchStockItems();
            if (refreshMovements) refreshMovements();
        } catch (error) {
            console.error("Error en la acción de stock:", error);
            alert(error.response?.data?.error || "Ocurrió un error.");
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleAction(() => apiClient.post('/api/stock', form));
        setForm({ nombre: '', tipo: '', marca: '', modelo: '', cantidad: 0, notas: '' });
    };

    const handleAdjustStock = (id, ajuste) => {
        const cantidad = parseInt(window.prompt(`¿Qué cantidad quieres ${ajuste > 0 ? 'añadir' : 'retirar'}?`, "0"));
        if (isNaN(cantidad) || cantidad <= 0) return;
        const motivo = window.prompt("Motivo del ajuste (ej: 'Pedido nuevo', 'Asignado a Juan'):");
        if (motivo === null) return;
        const payload = { ajuste: ajuste > 0 ? cantidad : -cantidad, motivo: motivo || 'S/E' };
        handleAction(() => apiClient.put(`/api/stock/${id}/adjust`, payload));
    };

    const handleDeleteStockItem = (id) => {
        if (window.confirm("¿Seguro que quieres eliminar este tipo de producto del stock? Se borrará el item y su cantidad. Esta acción no se puede deshacer.")) {
            handleAction(() => apiClient.delete(`/api/stock/${id}`));
        }
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setForm({
            id: item.id,
            nombre: item.nombre,
            tipo: item.tipo,
            marca: item.marca || '',
            modelo: item.modelo || '',
            notas: item.notas || '',
            cantidad: item.cantidad
        });
        window.scrollTo(0, 0);
    };

    const handleCancelEdit = () => {
        setEditingItem(null);
        setForm({ nombre: '', tipo: '', marca: '', modelo: '', cantidad: 0, notas: '' });
    };

    const handleUpdateSubmit = (e) => {
        e.preventDefault();
        const { id, cantidad, ...updateData } = form;
        handleAction(() => apiClient.put(`/api/stock/${id}`, updateData));
        handleCancelEdit();
    };

    return (
        <div className="inventory-layout">
            <div className="left-column">
                <div className="card">
                    <h2>{editingItem ? 'Editar Consumible' : 'Añadir Nuevo Consumible'}</h2>
                    <form onSubmit={editingItem ? handleUpdateSubmit : handleFormSubmit} className="product-form">
                        <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre (Ej: Teclado Logitech)" required />
                        <select name="tipo" value={form.tipo} onChange={handleChange}>
                        <option value="Portatil">Portatil</option>
<option value="Portatil HP Usada">Portatil HP Usada</option>
<option value="Teclado Lenovo (Cable)">Teclado Lenovo (Cable)</option>
<option value="Teclado HP (Cable)">Teclado HP (Cable)</option>
<option value="Comb HP teclado y mouse (Inalambrico)">Comb HP teclado y mouse (Inalambrico)</option>
<option value="Comb Logitech teclado y mouse (Inalambrico)">Comb Logitech teclado y mouse (Inalambrico)</option>
<option value="Raton Lenovo">Raton Lenovo</option>
<option value="Raton Usado">Raton Usado</option>
<option value="Raton Lenovo Go (Inalambrico)">Raton Lenovo Go (Inalambrico)</option>
<option value="Bolsas de portátil HP">Bolsas de portátil HP</option>
<option value="Bolsas de portátil Lenovo">Bolsas de portátil Lenovo</option>
<option value="Docking HP">Docking HP</option>
<option value="Docking Lenovo">Docking Lenovo</option>
<option value="Monitor Lenovo 24 pulgadas">Monitor Lenovo 24 pulgadas</option>
<option value="Monitor Lenovo 27 pulgadas">Monitor Lenovo 27 pulgadas</option>
<option value="Disco duro SSD Kingston">Disco duro SSD Kingston</option>
<option value="Disco duro SSD Kingston M.2">Disco duro SSD Kingston M.2</option>
<option value="Batería de portátil G2 JI04XL">Batería de portátil G2 JI04XL</option>
<option value="Batería de portátil G5 SS03XL">Batería de portátil G5 SS03XL</option>
<option value="Cable HDMI">Cable HDMI</option>
<option value="Cable Puerto C a C">Cable Puerto C a C</option>
                        </select>
                        <input name="marca" value={form.marca} onChange={handleChange} placeholder="Marca" />
                        <input name="modelo" value={form.modelo} onChange={handleChange} placeholder="Modelo" />
                        <input name="cantidad" type="number" min="0" value={form.cantidad} onChange={handleChange} placeholder="Cantidad" required disabled={!!editingItem} />
                        <textarea name="notas" value={form.notas} onChange={handleChange} placeholder="Notas"></textarea>

                        {editingItem ? (
                            <div className="form-grid-full">
                                <button type="button" className="cancel-btn" onClick={handleCancelEdit}>Cancelar</button>
                                <button type="submit">Guardar Cambios</button>
                            </div>
                        ) : (
                            <button type="submit">Añadir al Stock</button>
                        )}
                    </form>
                </div>
            </div>
            <div className="right-column">
                <div className="card">
                    <h2>Inventario de Consumibles</h2>
                    <div className="table-wrapper">
                        <table className="inventory-table">
                            <thead><tr><th>Nombre</th><th>Cantidad</th><th>Acciones</th></tr></thead>
                            <tbody>
                                {stockItems.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.nombre}<br/><small className="text-muted">{item.marca} {item.modelo}</small></td>
                                        <td><strong>{item.cantidad}</strong></td>
                                        <td className="actions">
                                            <button onClick={() => handleAdjustStock(item.id, 1)}>+ Añadir</button>
                                            <button onClick={() => handleAdjustStock(item.id, -1)}>- Retirar</button>
                                            <button className="edit" onClick={() => handleEditClick(item)}>Editar</button>
                                            <button className="delete" onClick={() => handleDeleteStockItem(item.id)}>Eliminar</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <MovementHistory movements={movements} />
            </div>
        </div>
    );
};

export default StockView;