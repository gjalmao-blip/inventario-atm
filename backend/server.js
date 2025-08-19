// backend/server.js (Versión FINAL y COMPLETA para better-sqlite3)
const express = require('express');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'mi-clave-secreta-local-super-segura-12345';
const PORT = 3001;
const dbFilePath = path.join(__dirname, 'inventario.db');

const db = new Database(dbFilePath);
db.pragma('journal_mode = WAL');

try {
    db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'lector', status TEXT NOT NULL DEFAULT 'pendiente')`);
    db.exec(`CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, tipo TEXT, marca TEXT, modelo TEXT, numeroSerie TEXT NOT NULL UNIQUE, estado TEXT NOT NULL, asignadoA TEXT, fechaAlta TEXT, notas TEXT)`);
    db.exec(`CREATE TABLE IF NOT EXISTS movements (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, tipo TEXT NOT NULL, productoId INTEGER, descripcion TEXT, productoNombre TEXT, productoNumeroSerie TEXT, username TEXT)`);
    console.log("Conectado y tablas verificadas en base de datos SQLite local.");
} catch (err) {
    console.error("Error al inicializar la base de datos:", err.message);
    process.exit(1);
}

const authMiddleware = (req, res, next) => { const authHeader = req.headers.authorization; if (!authHeader || !authHeader.startsWith('Bearer ')) { return res.status(401).json({ message: 'Acceso denegado.' }); } const token = authHeader.split(' ')[1]; try { const decoded = jwt.verify(token, JWT_SECRET); req.user = decoded; next(); } catch (error) { res.status(401).json({ message: 'Token inválido.' }); }};
const adminMiddleware = (req, res, next) => { if (req.user && req.user.role === 'admin') { next(); } else { res.status(403).json({ message: "Acceso denegado." }); }};
const writeMiddleware = (req, res, next) => { if (req.user && (req.user.role === 'admin' || req.user.role === 'escritor')) { next(); } else { res.status(403).json({ message: "Acceso denegado." }); }};
const logMovement = (tipo, productoId, descripcion, username) => { try { const fecha = new Date().toISOString(); let pN = null; let pNS = null; if (productoId) { const product = db.prepare(`SELECT nombre, numeroSerie FROM products WHERE id = ?`).get(productoId); if (product) { pN = product.nombre; pNS = product.numeroSerie; } } db.prepare(`INSERT INTO movements (fecha, tipo, productoId, descripcion, productoNombre, productoNumeroSerie, username) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(fecha, tipo, productoId, descripcion, pN, pNS, username); } catch (err) { console.error("Error al registrar movimiento:", err); }};

// --- RUTAS DE LA API ---
app.post('/register', (req, res) => { try { const { username, password } = req.body; const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get().count; const isFirstUser = userCount === 0; const role = isFirstUser ? 'admin' : 'lector'; const status = isFirstUser ? 'aprobado' : 'pendiente'; const hP = bcrypt.hashSync(password, 8); db.prepare(`INSERT INTO users (username, password, role, status) VALUES (?, ?, ?, ?)`).run(username, hP, role, status); res.status(201).json({ message: isFirstUser ? "¡Felicidades! Eres el administrador." : "Registro exitoso, pendiente de aprobación." }); } catch (err) { if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') { return res.status(400).json({ error: "El nombre de usuario ya está en uso." }); } res.status(500).json({ error: "Error interno del servidor." }); }});
app.post('/login', (req, res) => { try { const { username, password } = req.body; const user = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username); if (!user) return res.status(401).json({ error: "Credenciales incorrectas." }); if (user.status !== 'aprobado') return res.status(403).json({ error: "Tu cuenta está pendiente de aprobación." }); const isMatch = bcrypt.compareSync(password, user.password); if (!isMatch) return res.status(401).json({ error: "Credenciales incorrectas." }); const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '8h' }); res.json({ token }); } catch (err) { res.status(500).json({ error: "Error del servidor." }); }});

app.get('/api/users', authMiddleware, adminMiddleware, (req, res) => { try { const rows = db.prepare('SELECT id, username, role, status FROM users ORDER BY id').all(); res.json({ data: rows }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.put('/api/users/:id/role', authMiddleware, adminMiddleware, (req, res) => { try { const { role } = req.body; db.prepare(`UPDATE users SET role = ? WHERE id = ?`).run(role, req.params.id); res.json({ message: "Rol actualizado" }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.put('/api/users/:id/status', authMiddleware, adminMiddleware, (req, res) => { try { const { status } = req.body; db.prepare(`UPDATE users SET status = ? WHERE id = ?`).run(status, req.params.id); res.json({ message: "Estado de usuario actualizado" }); } catch (err) { res.status(500).json({ error: err.message }); }});

app.get('/api/products', authMiddleware, (req, res) => { try { const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all(); res.json({ data: rows }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.get('/api/movements', authMiddleware, (req, res) => { try { const rows = db.prepare(`SELECT m.*, p.notas FROM movements as m LEFT JOIN products as p ON m.productoId = p.id ORDER BY m.id DESC`).all(); res.json({ data: rows }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.get('/api/inventory/summary', authMiddleware, (req, res) => { try { const rows = db.prepare(`SELECT nombre, estado, COUNT(*) as cantidad FROM products GROUP BY nombre, estado ORDER BY nombre, estado`).all(); res.json({ data: rows }); } catch (err) { res.status(500).json({ error: err.message }); }});

app.post('/api/products', authMiddleware, writeMiddleware, (req, res) => { try { const { nombre, tipo, marca, modelo, numeroSerie, notas } = req.body; const info = db.prepare(`INSERT INTO products (nombre, tipo, marca, modelo, numeroSerie, estado, fechaAlta, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(nombre, tipo, marca, modelo, numeroSerie || `GEN-${Date.now()}`, 'En Almacén', new Date().toLocaleDateString('es-ES'), notas); logMovement('Alta', info.lastInsertRowid, `Activo "${nombre}" registrado.`, req.user.username); res.status(201).json({ id: info.lastInsertRowid }); } catch (err) { res.status(400).json({ error: err.message }); }});
app.put('/api/products/:id', authMiddleware, writeMiddleware, (req, res) => { try { const { id } = req.params; const { nombre, tipo, marca, modelo, notas } = req.body; db.prepare(`UPDATE products SET nombre = ?, tipo = ?, marca = ?, modelo = ?, notas = ? WHERE id = ?`).run(nombre, tipo, marca, modelo, notas, id); logMovement('Edición', id, `Se editaron los detalles del activo "${nombre}".`, req.user.username); res.json({ message: "Activo actualizado" }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.put('/api/products/:id/status', authMiddleware, writeMiddleware, (req, res) => { try { const { estado, asignadoA } = req.body; const { id } = req.params; const nA = (estado === 'Asignado') ? asignadoA : null; db.prepare(`UPDATE products SET estado = ?, asignadoA = ? WHERE id = ?`).run(estado, nA, id); const product = db.prepare(`SELECT nombre, numeroSerie FROM products WHERE id = ?`).get(id); let desc = `Estado de "${product.nombre}" cambiado a: ${estado}.`; if (estado === 'Asignado' && nA) { desc = `Producto "${product.nombre}" asignado a: ${nA}.`; } else if (estado === 'En Almacén') { desc = `Producto "${product.nombre}" devuelto al almacén.`; } logMovement('Actualización', id, desc, req.user.username); res.json({ message: "Estado actualizado" }); } catch (err) { res.status(500).json({ error: err.message }); }});
app.delete('/api/products/:id', authMiddleware, writeMiddleware, (req, res) => { try { const { id } = req.params; const product = db.prepare(`SELECT nombre, numeroSerie FROM products WHERE id = ?`).get(id); if (!product) return res.status(404).json({ message: "Producto no encontrado." }); db.prepare(`DELETE FROM products WHERE id = ?`).run(id); logMovement('Baja Definitiva', null, `Producto "${product.nombre}" (S/N: ${product.numeroSerie}) eliminado.`, req.user.username); res.json({ message: "Producto eliminado" }); } catch (err) { res.status(500).json({ error: err.message }); }});

// --- RUTA DE LOTE CON N/S (AÑADIDA) ---
app.post('/api/products/batch', authMiddleware, writeMiddleware, (req, res) => {
    try {
        const { serialNumbers, ...commonData } = req.body;
        const { nombre, tipo, marca, modelo, notas } = commonData;
        if (!serialNumbers || !Array.isArray(serialNumbers) || serialNumbers.length === 0) {
            return res.status(400).json({ error: "La lista de números de serie es requerida." });
        }
        
        const insert = db.prepare(`INSERT INTO products (nombre, tipo, marca, modelo, numeroSerie, estado, fechaAlta, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
        
        const batchInsert = db.transaction((items) => {
            for (const sn of items) {
                const info = insert.run(nombre, tipo, marca, modelo, sn, 'En Almacén', new Date().toLocaleDateString('es-ES'), notas);
                logMovement('Ingreso de Lote', info.lastInsertRowid, `Lote con N/S para "${nombre}" (S/N: ${sn}).`, req.user.username);
            }
        });

        batchInsert(serialNumbers);
        res.status(201).json({ message: 'Lote añadido con éxito.' });
    } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: "Error al añadir lote. Uno de los N/S ya existe." });
        }
        res.status(500).json({ error: "Error al procesar el lote." });
    }
});

app.post('/api/products/batch-generate', authMiddleware, writeMiddleware, (req, res) => { try { const { cantidad, ...commonData } = req.body; const { nombre, tipo, marca, modelo, notas } = commonData; const baseName = (nombre || 'prod').slice(0, 10).replace(/\s/g, '').toUpperCase(); const timestamp = Date.now(); const insert = db.prepare(`INSERT INTO products (nombre, tipo, marca, modelo, numeroSerie, estado, fechaAlta, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`); const logItems = []; const batchInsert = db.transaction((items) => { for (const item of items) { const info = insert.run(...item); logItems.push({ id: info.lastInsertRowid, nombre: item[0], numeroSerie: item[4]}); } }); let itemsToInsert = []; for (let i = 1; i <= cantidad; i++) { const nS = `${baseName}-${timestamp}-${i}`; itemsToInsert.push([nombre, tipo, marca, modelo, nS, 'En Almacén', new Date().toLocaleDateString('es-ES'), notas]); } batchInsert(itemsToInsert); logItems.forEach(item => logMovement('Ingreso de Lote', item.id, `Lote generado para "${item.nombre}" (S/N: ${item.numeroSerie}).`, req.user.username)); res.status(201).json({ message: `Lote de ${cantidad} productos generado.` }); } catch (err) { res.status(400).json({ error: "Error al generar el lote." }); }});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Backend corriendo en el puerto ${PORT}`);
});