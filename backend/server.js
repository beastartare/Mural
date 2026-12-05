const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient } = require("mongodb");

var db;
var estudantes;

const app = express();
const PORT = 3000;

async function conecta() {
  var client = new MongoClient("mongodb://127.0.0.1:27017");
  await client.connect();
  db = await client.db("MURAL");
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

app.post("/admin/publicacoes", async function (req, res) {
  let { categoria, texto } = req.body;
  let categorias = [
    "moradia", "doacao", "noticias", "eventos",
    "estagios", "projetos", "outros"
  ];

  if (!categorias.includes(categoria) || typeof texto !== "string" || !texto.trim()) {
    return res.status(400).send("Dados inválidos");
  }

  let registro = {};
  registro.categoria = categoria;
  registro.texto = texto;

  await db.collection("publicacoes").insertOne(registro);
  res.send("ok");
});

app.listen(PORT, async () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  await conecta();
});
