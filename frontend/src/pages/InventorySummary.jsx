import React from 'react';
import './InventorySummary.css';

const InventorySummary = ({ summaryData, onViewDetails }) => {
    const processedSummary = summaryData.reduce((acc, item) => {
        if (!acc[item.nombre]) {
            acc[item.nombre] = { total: 0, statuses: {} };
        }
        acc[item.nombre].statuses[item.estado] = parseInt(item.cantidad, 10);
        acc[item.nombre].total += parseInt(item.cantidad, 10);
        return acc;
    }, {});

    return (
        <div className="card">
            <div className="summary-section">
                <h2>Resumen de Cantidades por Estado</h2>
                <div className="summary-grid">
                    {Object.keys(processedSummary).length > 0 ? Object.keys(processedSummary).map(productName => (
                        <div key={productName} className="summary-item">
                            <div className="summary-item-header">
                                <h3>{productName}</h3>
                                <button className="details-btn" onClick={() => onViewDetails(productName)}>
                                Detalles
                                </button>
                            </div>
                            <p className="summary-total">Total: {processedSummary[productName].total}</p>
                            <ul>
                                {Object.keys(processedSummary[productName].statuses).map(status => (
                                    <li key={status}>
                                        <span className={`status-dot status-${status.replace(/\s+/g, '-')}`}></span>
                                        {status}: <strong>{processedSummary[productName].statuses[status]}</strong>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )) : <p>No hay activos registrados para mostrar un resumen.</p>}
                </div>
            </div>
        </div>
    );
};

export default InventorySummary;