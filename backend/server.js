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

const webpush = require("web-push");
webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);
var pushSubscriptions;

async function conecta() {
  var client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
  await client.connect();
  db = client.db(process.env.MONGODB_DB || "MURAL");
  pushSubscriptions = db.collection("pushSubscriptions");
  estudantes = await db.collection("estudantes");
  console.log("Conectado no MongoDB");
}

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api", (req, res) => {
  res.json({ mensagem: "API funcionando!" });
});

app.get("/push/public-key", (req, res) => {
    res.json({
        publicKey: process.env.VAPID_PUBLIC_KEY
    });
});

app.post("/push/subscribe", async (req, res) => {
    try {
        const { identificador, subscription } = req.body;

        if (!identificador || !subscription || !subscription.endpoint) {
            return res.status(400).send("Dados inválidos");
        }

        const estudante = await estudantes.findOne({ identificador });

        if (!estudante) {
            return res.status(404).send("Estudante não encontrado");
        }

        await pushSubscriptions.updateOne(
            { "subscription.endpoint": subscription.endpoint },
            {
                $set: {
                    identificador,
                    subscription
                }
            },
            { upsert: true }
        );

        await estudantes.updateOne(
            { identificador },
            {
                $set: {
                    notificacoes: true
                }
            }
        );

        res.send("Notificações ativadas!");

    } catch (error) {
        console.error("Erro ao ativar notificações:", error);
        res.status(500).send("Erro ao ativar notificações");
    }
});

app.post("/push/unsubscribe", async (req, res) => {
    try {
        const { identificador } = req.body;

        if (!identificador) {
            return res.status(400).send("Identificador inválido");
        }

        await estudantes.updateOne(
            { identificador },
            {
                $set: {
                    notificacoes: false
                }
            }
        );

        await pushSubscriptions.deleteMany({
            identificador
        });

        res.send("Notificações desativadas!");

    } catch (error) {
        console.error("Erro ao desativar notificações:", error);
        res.status(500).send("Erro ao desativar notificações");
    }
});

app.post("/atualiza", async function (req, res) {
    try {
        let { identificador, categorias } = req.body;

        if (!identificador || !Array.isArray(categorias)) {
            return res.status(400).send("Dados inválidos");
        }

        await estudantes.updateOne(
            { identificador: identificador },
            {
                $set: {
                    identificador: identificador,
                    categorias: categorias
                },
                $setOnInsert: {
                    notificacoes: false
                }
            },
            { upsert: true }
        );

        res.send("ok");

    } catch (error) {
        console.error("Erro ao atualizar estudante:", error);
        res.status(500).send("Erro ao atualizar estudante");
    }
});

app.get("/estudante", async function (req, res) {
    try {
        let identificador = req.query.identificador;

        if (!identificador) {
            return res.status(400).send("Identificação não informada.");
        }

        await estudantes.updateOne(
            { identificador: identificador },
            {
                $setOnInsert: {
                    identificador: identificador,
                    categorias: [],
                    notificacoes: false
                }
            },
            { upsert: true }
        );

        let estudante = await estudantes.findOne({
            identificador: identificador
        });

        res.send(estudante);

    } catch (error) {
        console.error("Erro ao buscar estudante:", error);
        res.status(500).send("Erro ao consultar estudante.");
    }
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
    registro.texto = texto.trim();
    registro.dataHora = new Date();

    await db.collection("publicacoes").insertOne(registro);

    const alunos = await estudantes.find({
        categorias: categoria,
        notificacoes: true
    }).toArray();

    const identificadores = alunos.map(a => a.identificador);

    const inscricoes = await pushSubscriptions
        .find({ identificador: { $in: identificadores } })
        .toArray();

    const notificacao = JSON.stringify({
        title: "Lunaris - Nova publicação!",
        body: `Nova publicação em ${categoria}: ${texto}`,
        url: "/"
    });

    await Promise.allSettled(
        inscricoes.map(async (item) => {
            try {
                await webpush.sendNotification(
                    item.subscription,
                    notificacao
                );
            } catch (error) {
                if (error.statusCode === 404 || error.statusCode === 410) {
                    await pushSubscriptions.deleteOne({
                        "subscription.endpoint": item.subscription.endpoint
                    });
                } else {
                    console.error("Erro ao enviar push:", error);
                }
            }
        })
    );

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
