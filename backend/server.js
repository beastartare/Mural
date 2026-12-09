const express = require("express"); // Importa o módulo Express para criar o servidor web
const cors = require("cors"); // Importa o módulo CORS para permitir requisições de diferentes origens
const path = require("path"); // Importa o módulo Path para lidar com caminhos de arquivos e diretórios
const { MongoClient } = require("mongodb"); // Importa o módulo MongoClient do MongoDB para conectar ao banco de dados
require("dotenv").config({ path: path.join(__dirname, ".env") }); // Carrega as variáveis de ambiente do arquivo .env
var db; // Variável global para armazenar a conexão com o banco de dados
var estudantes; // Variável global para armazenar a coleção de estudantes do banco de dados

const app = express(); // Cria uma instância do aplicativo Express
const PORT = 3000; // Define a porta em que o servidor irá escutar
const SENHA_ADMIN = process.env.ADMIN_PASSWORD || "admin123"; // Define a senha do administrador
const categoriasPublicacao = [
  "moradia",
  "doacao",
  "noticias",
  "eventos",
  "estagios",
  "projetos",
  "outros",
]; // Define as categorias válidas para publicações

const webpush = require("web-push"); // Importa o módulo web-push para enviar notificações push
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY,
); // Configura as credenciais VAPID para autenticação de notificações push
var pushSubscriptions; // Variável global para armazenar a coleção de inscrições de push do banco de dados

// Função para conectar ao banco de dados MongoDB
async function conecta() {
  var client = new MongoClient(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  ); // Cria uma nova instância do cliente MongoDB com a URI de conexão
  await client.connect(); // Conecta ao banco de dados
  db = client.db(process.env.MONGODB_DB || "MURAL"); //seleciona o banco de dados a ser usado
  pushSubscriptions = db.collection("pushSubscriptions"); //acessa a coleção de inscrições de push
  estudantes = await db.collection("estudantes"); //acessa a coleção de estudantes
  console.log("Conectado no MongoDB"); // Exibe uma mensagem de sucesso no console
}

// Configura o middleware do Express
app.use(cors()); // Permite requisições de diferentes origens
app.use(express.json()); // Permite que o servidor entenda requisições com corpo em JSON

app.use(express.static(path.join(__dirname, "../frontend"))); //disponibiliza os arquivos estáticos do frontend

// Rota para verificar se a API está funcionando
app.get("/api", (req, res) => {
  res.json({ mensagem: "API funcionando!" });
});

// Rota para obter a chave pública VAPID para notificações push
app.get("/push/public-key", (req, res) => {
  res.json({
    publicKey: process.env.VAPID_PUBLIC_KEY,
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
          subscription,
        },
      },
      { upsert: true },
    );

    await estudantes.updateOne(
      { identificador },
      {
        $set: {
          notificacoes: true,
        },
      },
    );

    res.send("Notificações ativadas!");
  } catch (error) {
    console.error("Erro ao ativar notificações:", error);
    res.status(500).send("Erro ao ativar notificações");
  }
});

app.post("/atualiza", async function (req, res) {
  try {
    let { identificador, categorias } = req.body;

    if (!identificador || !Array.isArray(categorias)) {
      return res.status(400).send("Dados inválidos");
    }

    let registro = {};
    registro.identificador = identificador;
    registro.categorias = categorias;

    await estudantes.updateOne(
      { identificador: identificador },
      {
        $set: {
          categorias: categorias,
        },
        $setOnInsert: {
          notificacoes: false,
        },
      },
      { upsert: true },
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

<<<<<<< HEAD
    if (!identificador) {
      return res.status(400).send("Identificação não informada.");
=======
        if (!identificador) {
            return res.status(400).send("Identificação não informada.");
        }

        // update garante a existencia ou cria. Mas nao devolve dados.
        await estudantes.updateOne(
            { identificador: identificador },
            {
                $setOnInsert: {
                    identificador: identificador,
                    categorias: [],
                }
            },
            { upsert: true }
        );

        // find onde busca os dados que podem ser enviados.
        let estudante = await estudantes.findOne({
            identificador: identificador
        });

        res.send(estudante);

    } catch (error) {
        console.error("Erro ao buscar estudante:", error);
        res.status(500).send("Erro ao consultar estudante.");
>>>>>>> origin/docs/comentarios-atualiza-filtro
    }

    await estudantes.updateOne(
      { identificador: identificador },
      {
        $setOnInsert: {
          identificador: identificador,
          categorias: [],
        },
      },
      { upsert: true },
    );

    let estudante = await estudantes.findOne({
      identificador: identificador,
    });

    res.send(estudante);
  } catch (error) {
    console.error("Erro ao buscar estudante:", error);
    res.status(500).send("Erro ao consultar estudante.");
  }
});

app.get("/publicacoes", async function (req, res) {
  let categorias = (req.query.categorias || "").split(",");
<<<<<<< HEAD
  let a = await db
    .collection("publicacoes")
=======
  // Procura no banco publicacoes com aquelas categorias ($in) e manda lista para script
  let a = await db.collection("publicacoes")
>>>>>>> origin/docs/comentarios-atualiza-filtro
    .find({ categoria: { $in: categorias } }, { projection: { _id: 0 } })
    .toArray();
  res.send(a);
});

// Rota para login do administrador
app.post("/admin/login", function (req, res) {
  if (req.body.senha !== SENHA_ADMIN) {
    // Verifica se a senha fornecida é igual à senha do administrador
    return res.status(401).send("Senha incorreta"); // se nao, retorna status 401 (não autorizado) e mensagem de erro
  }

  res.send("ok"); // envia resposta de sucesso se a senha estiver correta
});

// Rota para cadastrar uma nova publicação
app.post("/admin/publicacoes", async function (req, res) {
  let { categoria, texto } = req.body; // Extrai a categoria e o texto da publicação do corpo da requisição

  // verifica se a senha do administrador está correta
  if (req.get("x-admin-password") !== SENHA_ADMIN) {
    return res.status(401).send("Acesso não autorizado");
  }

  // Verifica se a categoria é válida e se o texto é uma string não vazia
  if (
    !categoriasPublicacao.includes(categoria) ||
    typeof texto !== "string" ||
    !texto.trim()
  ) {
    return res.status(400).send("Dados inválidos");
  }

  // Cria um registro da publicação com a categoria, texto e data/hora atual
  let registro = {};
  registro.categoria = categoria;
  registro.texto = texto.trim();
  registro.dataHora = new Date();

  // Insere o registro da publicação na coleção "publicacoes" do banco de dados
  await db.collection("publicacoes").insertOne(registro);

  // Busca todos os estudantes que estão inscritos na categoria da publicação
  const alunos = await estudantes.find({ categorias: categoria }).toArray();

  // Extrai os identificadores dos estudantes encontrados
  const identificadores = alunos.map((a) => a.identificador);

  // Busca as inscrições de push correspondentes aos identificadores dos estudantes
  const inscricoes = await pushSubscriptions
    .find({ identificador: { $in: identificadores } })
    .toArray();

  // Cria a notificação push com o título, corpo e URL da publicação
  const notificacao = JSON.stringify({
    title: "Lunaris - Nova publicação!",
    body: `Nova publicação em ${categoria}: ${texto}`,
    url: "/",
  });

  await Promise.allSettled(
    inscricoes.map(async (item) => {
      try {
        await webpush.sendNotification(item.subscription, notificacao);
      } catch (error) {
        if (error.statusCode === 404 || error.statusCode === 410) {
          await pushSubscriptions.deleteOne({
            "subscription.endpoint": item.subscription.endpoint,
          });
        } else {
          console.error("Erro ao enviar push:", error);
        }
      }
    }),
  );

  res.send("ok");
});

// Função para iniciar o servidor
async function inicia() {
  try {
    // Tenta conectar ao banco de dados e iniciar o servidor
    await conecta();
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (erro) {
    console.error(
      "Não foi possível conectar ao MongoDB. Verifique a MONGODB_URI no arquivo .env.",
    );
    process.exit(1); // Sai do processo com código de erro 1
  }
}

inicia();
