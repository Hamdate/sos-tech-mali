const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); 

const ADMIN_PASSWORD = "Mali2005@"; 

// --- CONNEXION CLOUD AIVEN ---
const db = mysql.createPool({
    host: 'mysql-2b734956-sostech.g.aivencloud.com',
    user: 'avnadmin',
    password: 'AVNS_AHHsGXHqi0BczY2Iv5t', // <--- METS TON MOT DE PASSE ICI
    database: 'defaultdb',
    port: 14503,
    ssl: { 
        rejectUnauthorized: false 
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Vérification de la connexion
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Erreur de connexion:', err.message);
    } else {
        console.log('✅ Connecté à Aiven MySQL !');
        connection.release();
    }
});

// Création de la table automatique
const createTableQuery = `
CREATE TABLE IF NOT EXISTS techniciens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom_complet VARCHAR(255) NOT NULL,
    specialite VARCHAR(255) NOT NULL,
    quartier VARCHAR(255) NOT NULL,
    telephone VARCHAR(50) NOT NULL
);`;

db.query(createTableQuery);

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.get('/techniciens', (req, res) => {
    db.query("SELECT * FROM techniciens ORDER BY id DESC", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/inscription', (req, res) => {
    const { nom_complet, specialite, quartier, telephone, code_admin } = req.body;
    if (code_admin !== ADMIN_PASSWORD) return res.status(403).json({ message: "Code incorrect" });
    
    const sql = "INSERT INTO techniciens (nom_complet, specialite, quartier, telephone) VALUES (?, ?, ?, ?)";
    db.query(sql, [nom_complet, specialite, quartier, telephone], (err) => {
        if (err) return res.status(500).json({ message: "Erreur SQL: " + err.message });
        res.status(200).json({ message: "Expert ajouté au Cloud !" });
    });
});

app.post('/supprimer', (req, res) => {
    const { id, code_admin } = req.body;
    if (code_admin !== ADMIN_PASSWORD) return res.status(403).json({ message: "Interdit !" });
    db.query("DELETE FROM techniciens WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ message: "Erreur" });
        res.status(200).json({ message: "Supprimé !" });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur actif sur port ${PORT}`));
