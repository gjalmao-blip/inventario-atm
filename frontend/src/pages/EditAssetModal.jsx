import React, { useState, useEffect } from 'react';
import apiClient from '../api/axiosConfig';
import './BatchAddModal.css'; 
const EditAssetModal = ({ isOpen, onClose, asset, onAssetUpdated }) => {
    const [formData, setFormData] = useState({ ...asset });

    useEffect(() => {
        setFormData({ ...asset });
    }, [asset]);

    if (!isOpen || !asset) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { id, numeroSerie, ...updateData } = formData;
            await apiClient.put(`/api/products/${asset.id}`, updateData);
            alert('Activo actualizado con éxito.');
            onAssetUpdated(); 
            onClose(); 
        } catch (error) {
            alert(error.response?.data?.error || "Ocurrió un error al actualizar.");
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Editar Activo</h2>
                <p>Editando: <strong>{asset.nombre}</strong> (N/S: {asset.numeroSerie})</p>
                <form onSubmit={handleSubmit} className="product-form">
                    <input name="nombre" value={formData.nombre || ''} onChange={handleChange} placeholder="Nombre" required />
                    <select name="tipo" value={formData.tipo || ''} onChange={handleChange}>
                    <option value="-------------">--------------------</option>
                             <option value="Portatil">Portatil</option>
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
<option value="Tablets">Tablets</option>
                    </select>
                    <input name="marca" value={formData.marca || ''} onChange={handleChange} placeholder="Marca" />
                    <input name="modelo" value={formData.modelo || ''} onChange={handleChange} placeholder="Modelo" />
                    <textarea name="notas" value={formData.notas || ''} onChange={handleChange} placeholder="Notas"></textarea>
                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="cancel-btn">Cancelar</button>
                        <button type="submit" className="submit-btn">Guardar Cambios</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAssetModal;