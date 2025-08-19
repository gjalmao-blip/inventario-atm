import React, { useState } from 'react';

const MovementHistory = ({ movements }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredMovements = movements.filter(movement => {
        const term = searchTerm.toLowerCase();
        return (
            (movement.tipo || "").toLowerCase().includes(term) ||
            (movement.descripcion || "").toLowerCase().includes(term) ||
            (movement.productoNombre || "").toLowerCase().includes(term) ||
            (movement.productoNumeroSerie || "").toLowerCase().includes(term) ||
            (movement.notas || "").toLowerCase().includes(term) ||
            (movement.username || "").toLowerCase().includes(term) 
        );
    });

    return (
        <div className="card">
            <h2>Historial de Movimientos (Global)</h2>
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Buscar en el historial (producto, descripción, usuario...)"
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="table-wrapper">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Usuario</th>
                            <th>Tipo</th>
                            <th>Producto</th>
                            <th>Descripción</th>
                            <th>Notas del Activo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredMovements.slice(0, 100).map(m => ( 
                            <tr key={m.id}>
                                <td>{new Date(m.fecha).toLocaleString('es-ES')}</td>
                                <td>{m.username}</td>
                                <td>
                                    <span className={`type-badge type-${m.tipo.toLowerCase().replace(/ /g, '-')}`}>
                                        {m.tipo}
                                    </span>
                                </td>
                                <td>{m.productoNombre || 'N/A'}</td>
                                <td>{m.descripcion}</td>
                                <td className="notes-cell">{m.notas}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MovementHistory;