import React from 'react';
import './BatchAddModal.css'; 

const AssetDetailModal = ({ isOpen, onClose, title, products }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>{title}</h2>
                <div className="table-wrapper" style={{maxHeight: '400px'}}>
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>N/S</th>
                                <th>Estado</th>
                                <th>Asignado a</th>
                                <th>Notas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.id}>
                                    <td>{product.numeroSerie}</td>
                                    <td>
                                        <span className={`status-badge status-${product.estado.toLowerCase().replace(/ /g, '-')}`}>
                                            {product.estado}
                                        </span>
                                    </td>
                                    <td>{product.asignadoA || '-'}</td>
                                    <td className="notes-cell">{product.notas || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="modal-actions">
                    <button onClick={onClose} className="cancel-btn">Cerrar</button>
                </div>
            </div>
        </div>
    );
};

export default AssetDetailModal;