
import { useState, useEffect } from 'react';
import apiClient from '../api/axiosConfig';
import BatchAddModal from './BatchAddModal';
import MovementHistory from './MovementHistory';
import InventorySummary from './InventorySummary';
import EditAssetModal from './EditAssetModal';
import AssetDetailModal from './AssetDetailModal'; 

const ActivosView = () => {
    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);
    const [summary, setSummary] = useState([]); 
    const [form, setForm] = useState({ nombre: '', tipo: 'Portátil Hp', marca: '', modelo: '', numeroSerie: '', notas: '' });
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingAsset, setEditingAsset] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

 
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [modalProducts, setModalProducts] = useState([]);
    const [modalTitle, setModalTitle] = useState('');

    const fetchAllData = async () => { try { const [productsRes, movementsRes, summaryRes] = await Promise.all([ apiClient.get('/api/products'), apiClient.get('/api/movements'), apiClient.get('/api/inventory/summary') ]); setProducts(productsRes.data.data); setMovements(movementsRes.data.data); setSummary(summaryRes.data.data); } catch (error) { console.error("Error al cargar los datos:", error); } };
    useEffect(() => { fetchAllData(); }, []);
    const handleAction = async (apiCall) => { try { if (apiCall) { await apiCall(); } fetchAllData(); } catch (error) { console.error("Error en la acción:", error); alert(error.response?.data?.error || "Ocurrió un error."); }};
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleFormSubmit = (e) => { e.preventDefault(); handleAction(() => apiClient.post('/api/products', form)); setForm({ nombre: '', tipo: 'Portátil Hp', marca: '', modelo: '', numeroSerie: '', notas: '' }); };
    const handleModalSuccess = () => { handleAction(); };
    const handleStatusChange = (id, nuevoEstado) => { let payload = { estado: nuevoEstado }; if (nuevoEstado === 'Asignado') { const nombreAsignado = window.prompt("Asignar a:"); if (!nombreAsignado) return; payload.asignadoA = nombreAsignado.trim(); } handleAction(() => apiClient.put(`/api/products/${id}/status`, payload)); };
    const handleDelete = (id) => { if (window.confirm('¿Estás seguro de que quieres eliminar este producto permanentemente?')) { handleAction(() => apiClient.delete(`/api/products/${id}`)); } };
    const handleEditAssignment = (product) => { const nuevoNombre = window.prompt("Editar nombre de la persona asignada:", product.asignadoA); if (!nuevoNombre || nuevoNombre.trim() === '' || nuevoNombre.trim() === product.asignadoA) return; const payload = { estado: 'Asignado', asignadoA: nuevoNombre.trim() }; handleAction(() => apiClient.put(`/api/products/${product.id}/status`, payload)); };
    const handleOpenEditModal = (asset) => { setEditingAsset(asset); setIsEditModalOpen(true); };
    const filteredProducts = products.filter(product => { const term = searchTerm.toLowerCase(); return ( product.nombre.toLowerCase().includes(term) || product.numeroSerie.toLowerCase().includes(term) || product.tipo.toLowerCase().includes(term) || (product.marca && product.marca.toLowerCase().includes(term)) || (product.modelo && product.modelo.toLowerCase().includes(term)) || (product.asignadoA && product.asignadoA.toLowerCase().includes(term)) || (product.notas && product.notas.toLowerCase().includes(term)) ); });

    const handleViewDetails = (productName) => {
        const detailProducts = products.filter(p => p.nombre === productName);
        setModalProducts(detailProducts);
        setModalTitle(`Detalles de: ${productName}`);
        setIsDetailModalOpen(true);
    };

    return (
        <>
            <div className="inventory-layout">
                <div className="left-column">
                    <div className="card">
                        <div className="card-header">
                            <h2>Añadir Activo</h2>
                            <button className="batch-add-btn" onClick={() => setIsBatchModalOpen(true)}>+ Añadir por Lote</button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="product-form">
                           <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre del Equipo" required />
                           <input name="numeroSerie" value={form.numeroSerie} onChange={handleChange} placeholder="Número de Serie (si tiene)" />
                           <select name="tipo" value={form.tipo} onChange={handleChange}>
                                <option value="-------------">--------------------</option><option value="Portatil">Portatil</option><option value="Teclado Lenovo (Cable)">Teclado Lenovo (Cable)</option><option value="Teclado HP (Cable)">Teclado HP (Cable)</option><option value="Comb HP teclado y mouse (Inalambrico)">Comb HP teclado y mouse (Inalambrico)</option><option value="Comb Logitech teclado y mouse (Inalambrico)">Comb Logitech teclado y mouse (Inalambrico)</option><option value="Raton Lenovo">Raton Lenovo</option><option value="Raton Usado">Raton Usado</option><option value="Raton Lenovo Go (Inalambrico)">Raton Lenovo Go (Inalambrico)</option><option value="Bolsas de portátil HP">Bolsas de portátil HP</option><option value="Bolsas de portátil Lenovo">Bolsas de portátil Lenovo</option><option value="Docking HP">Docking HP</option><option value="Docking Lenovo">Docking Lenovo</option><option value="Monitor Lenovo 24 pulgadas">Monitor Lenovo 24 pulgadas</option><option value="Monitor Lenovo 27 pulgadas">Monitor Lenovo 27 pulgadas</option><option value="Disco duro SSD Kingston">Disco duro SSD Kingston</option><option value="Disco duro SSD Kingston M.2">Disco duro SSD Kingston M.2</option><option value="Batería de portátil G2 JI04XL">Batería de portátil G2 JI04XL</option><option value="Batería de portátil G5 SS03XL">Batería de portátil G5 SS03XL</option><option value="Cable HDMI">Cable HDMI</option><option value="Cable Puerto C a C">Cable Puerto C a C</option><option value="Tablets">Tablets</option>
                           </select>
                           <input name="marca" value={form.marca} onChange={handleChange} placeholder="Marca" />
                           <input name="modelo" value={form.modelo} onChange={handleChange} placeholder="Modelo" />
                           <textarea name="notas" value={form.notas} onChange={handleChange} placeholder="Notas"></textarea>
                           <button type="submit">Añadir 1 Activo</button>
                        </form>
                    </div>
                </div>
                <div className="right-column">
                    <InventorySummary summaryData={summary} onViewDetails={handleViewDetails} />

                    <div className="card">
                        <h2>Inventario Detallado de Activos</h2>
                        <div className="search-container"><input type="text" placeholder="Buscar por nombre, N/S, tipo, asignado a..." className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                        <div className="table-wrapper">
                            <table className="inventory-table">
                                <thead><tr><th>Nombre</th><th>N/S</th><th>Tipo</th><th>Estado</th><th>Notas</th><th>Acciones</th></tr></thead>
                                <tbody>
                                    {filteredProducts.map(p => (
                                        <tr key={p.id}>
                                            <td>{p.nombre}</td><td>{p.numeroSerie}</td><td>{p.tipo}</td>
                                            <td>{p.estado === 'Asignado' && p.asignadoA ? (<><span className="status-badge status-asignado">Asignado</span> a: {p.asignadoA}</>) : (<span className={`status-badge status-${p.estado.toLowerCase().replace(/ /g, '-')}`}>{p.estado}</span>)}</td>
                                            <td className="notes-cell">{p.notas}</td>
                                            <td className="actions"><button onClick={() => handleStatusChange(p.id, 'En Almacén')}>Almacén</button><button onClick={() => handleStatusChange(p.id, 'Asignado')}>Asignar</button><button onClick={() => handleStatusChange(p.id, 'En Reparación')}>Reparar</button><button className="edit" onClick={() => handleOpenEditModal(p)}>Editar Detalles</button>{p.estado === 'Asignado' && (<button className="edit" onClick={() => handleEditAssignment(p)}>Editar Asig.</button>)}<button onClick={() => handleStatusChange(p.id, 'De Baja')}>Baja</button><button className="delete" onClick={() => handleDelete(p.id)}>Eliminar</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <MovementHistory movements={movements} />
                </div>
            </div>
            <AssetDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                title={modalTitle}
                products={modalProducts}
            />
            <EditAssetModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} asset={editingAsset} onAssetUpdated={handleModalSuccess}/>
            <BatchAddModal isOpen={isBatchModalOpen} onClose={() => setIsBatchModalOpen(false)} onBatchAdded={handleModalSuccess} />
        </>
    );
};
export default ActivosView;