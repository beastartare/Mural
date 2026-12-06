const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient } = require("mongodb");
require("dotenv").config({ path: path.join(__dirname, ".env") });

var db;
var estudantes;

const app = express();
const PORT = 3000;
const SENHA_ADMIN = process.env.ADMIN_PASSWORD || "admin123";
const categoriasPublicacao = [
  "moradia", "doacao", "noticias", "eventos",
  "estagios", "projetos", "outros"
];

async function conecta() {
  var client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
  await client.connect();
  db = client.db(process.env.MONGODB_DB || "MURAL");
  estudantes = await db.collection("estudantes");
  console.log("Conectado no MongoDB");
}

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api", (req, res) => {
  res.json({ mensagem: "API funcionando!" });
});

app.post("/atualiza", async function (req, res) {
  let { identificador, categorias } = req.body;
  let registro = {};
  registro.identificador = identificador;
  registro.categorias = categorias;

  await estudantes.updateOne(
    { identificador: identificador },
    { $set: registro },
    { upsert: true },
  );
  res.send("ok");
});

app.get("/estudante", async function (req, res) {
  let identificador = req.query.identificador;
  let a = await estudantes.findOne({ identificador: identificador });
  res.send(a || {});
});


app.get("/publicacoes", async function (req, res) {
  let categorias = (req.query.categorias || "").split(",");
  let a = await db.collection("publicacoes")
    .find({ categoria: { $in: categorias } }, { projection: { _id: 0 } })
    .toArray();
  res.send(a);
});

app.post("/admin/login", function (req, res) {
  if (req.body.senha !== SENHA_ADMIN) {
    return res.status(401).send("Senha incorreta");
  }

  res.send("ok");
});

app.post("/admin/publicacoes", async function (req, res) {
  let { categoria, texto } = req.body;

  if (req.get("x-admin-password") !== SENHA_ADMIN) {
    return res.status(401).send("Acesso não autorizado");
  }

  if (!categoriasPublicacao.includes(categoria) || typeof texto !== "string" || !texto.trim()) {
    return res.status(400).send("Dados inválidos");
  }

  let registro = {};
  registro.categoria = categoria;
  registro.texto = texto;

  await db.collection("publicacoes").insertOne(registro);
  res.send("ok");
});

async function inicia() {
  try {
    await conecta();
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (erro) {
    console.error("Não foi possível conectar ao MongoDB. Verifique a MONGODB_URI no arquivo .env.");
    process.exit(1);
  }
}

inicia();
