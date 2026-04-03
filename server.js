const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); 

const ADMIN_PASSWORD = "Mali2005@"; 

// Connexion MySQL (À remplacer par tes accès Cloud plus tard)
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'technear_db',
    port: 3308
});

db.connect((err) => {
    if (err) console.error('❌ Erreur SQL:', err.message);
    else console.log('✅ Base de données Connectée !');
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.get('/techniciens', (req, res) => {
    db.query("SELECT * FROM techniciens ORDER BY id DESC", (err, results) => {
        if (err) return res.status(500).json({ error: "Erreur" });
        res.json(results);
    });
});

app.post('/inscription', (req, res) => {
    const { nom_complet, specialite, quartier, telephone, code_admin } = req.body;
    if (code_admin !== ADMIN_PASSWORD) return res.status(403).json({ message: "Code incorrect" });
    const sql = "INSERT INTO techniciens (nom_complet, specialite, quartier, telephone) VALUES (?, ?, ?, ?)";
    db.query(sql, [nom_complet, specialite, quartier, telephone], (err) => {
        if (err) return res.status(500).json({ message: "Erreur SQL" });
        res.status(200).json({ message: "Expert ajouté !" });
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

// Port dynamique pour le Cloud
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur actif sur port ${PORT}`));