const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sql = require("mssql");

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// CONFIGURAÇÃO SQL SERVER
const config = {
    user: "sa",
    password: "orquidea123",
    server: "DESKTOP-SDG6DK5\\SQLORQUIDEA2025",
    database: "OrquideasDB",
    port: 1433,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// CONECTAR AO BANCO
async function connectDB() {
    try {
        let pool = await sql.connect(config);
        console.log("Conectado ao SQL Server!");
        return pool;
    } catch (err) {
        console.error("Erro de conexão:", err);
    }
}

connectDB();


// --------------- CADASTRO -----------------
app.post("/cadastro", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios" });
    }

    try {
        let pool = await sql.connect(config);
        await pool.request()
            .input("Nome", sql.VarChar, name)
            .input("Email", sql.VarChar, email)
            .input("Senha", sql.VarChar, password)
            .query(`
                INSERT INTO Usuarios (Nome, Email, Senha)
                VALUES (@Nome, @Email, @Senha)
            `);

        res.json({ success: true, message: "Usuário cadastrado com sucesso!" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erro ao cadastrar usuário" });
    }
});


// --------------- LOGIN -----------------
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
    }

    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input("email", sql.VarChar, email)
            .input("password", sql.VarChar, password)
            .query(`
                SELECT * FROM Usuarios
                WHERE Email = @email AND Senha = @password
            `);

        if (result.recordset.length > 0) {
            return res.json({
                success: true,
                message: "Login bem-sucedido!"
            });
        } else {
            return res.status(401).json({
                success: false,
                message: "Email ou senha incorretos"
            });
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erro no servidor" });
    }
});


// --------------- INICIAR SERVIDOR -----------------
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
