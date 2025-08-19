import React, { useState } from 'react';
import apiClient from '../api/axiosConfig';
import './BatchAddModal.css';

const BatchAddModal = ({ isOpen, onClose, onBatchAdded }) => {
    const [commonData, setCommonData] = useState({ nombre: '', tipo: '', marca: '', modelo: '', notas: '' });
    const [isGenerateMode, setIsGenerateMode] = useState(false);
    const [serialNumbersText, setSerialNumbersText] = useState('');
    const [quantity, setQuantity] = useState(1);

    if (!isOpen) return null;

    const handleCommonChange = (e) => setCommonData({ ...commonData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isGenerateMode) {
                if (quantity <= 0) {
                    alert("La cantidad debe ser mayor que cero.");
                    return;
                }
                const payload = { ...commonData, cantidad: quantity };
                await apiClient.post('/api/products/batch-generate', payload);
            } else {
                const serialNumbers = serialNumbersText.split('\n').map(sn => sn.trim()).filter(Boolean);
                if (serialNumbers.length === 0) {
                    alert('Por favor, introduce al menos un número de serie.');
                    return;
                }
                const payload = { ...commonData, serialNumbers };
                await apiClient.post('/api/products/batch', payload);
            }
            alert(`Lote añadido con éxito.`);
            onBatchAdded();
            onClose();
        } catch (error) {
            alert(error.response?.data?.error || "Ocurrió un error.");
        }
    };

    const serialCount = serialNumbersText.split('\n').filter(Boolean).length;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Añadir Lote de Productos</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                         <input name="nombre" onChange={handleCommonChange} placeholder="Nombre Común (Ej: Teclado Logitech)" required />
                         <select name="tipo" value={commonData.tipo} onChange={handleCommonChange}>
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
                         <input name="marca" onChange={handleCommonChange} placeholder="Marca" />
                         <input name="modelo" onChange={handleCommonChange} placeholder="Modelo" />
                    </div>
                    <div className="generate-mode-toggle">
                        <input type="checkbox" id="generate-toggle" checked={isGenerateMode} onChange={(e) => setIsGenerateMode(e.target.checked)} />
                        <label htmlFor="generate-toggle">No tengo N/S, generar por cantidad</label>
                    </div>
                    {isGenerateMode ? (
                        <div className="quantity-input">
                            <label>Cantidad a generar:</label>
                            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value, 10))} />
                        </div>
                    ) : (
                        <div>
                            <textarea className="serials-textarea" value={serialNumbersText} onChange={(e) => setSerialNumbersText(e.target.value)} placeholder="Pega aquí los números de serie, uno por línea..." required></textarea>
                            <p className="serial-count">Cantidad a añadir: <strong>{serialCount}</strong></p>
                        </div>
                    )}
                    <textarea name="notas" onChange={handleCommonChange} placeholder="Notas comunes para todo el lote (opcional)"></textarea>
                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="cancel-btn">Cancelar</button>
                        <button type="submit" className="submit-btn">Guardar Lote</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default BatchAddModal;