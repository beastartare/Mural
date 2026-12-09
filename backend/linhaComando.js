#!/usr/bin/env node //indica ao sistema operacional que o arquivo deve ser executado utilizando o Node.js.

require("dotenv").config({ path: require("path").join(__dirname, ".env") }); // Carrega as variáveis de ambiente do arquivo .env

if (process.argv.length < 4) {
  //verifica se o numero de argumentos é valido
  console.log(
    'Forma de usar: node linhaComando.js categoria "texto da publicação"',
  );
  process.exit(1);
}

// Obtém a categoria e o texto da publicação a partir dos argumentos da linha de comando
const categoria = process.argv[2];
const texto = process.argv.slice(3).join(" ");

// cadastra a publicação
async function cadastra() {
  try {
    const resposta = await fetch("http://localhost:3000/admin/publicacoes", {
      //envia uma requisição HTTP para a rota, usando o fetch (realiza a requisição HTTP)
      method: "POST", // utiliza o metodo POST para enviar os dados da publicação
      headers: {
        //define os cabeçalhos da requisição
        "Content-Type": "application/json", //indica que o corpo da requisição está no formato JSON
        "x-admin-password": process.env.ADMIN_PASSWORD || "admin123", //adiciona a senha do administrador no cabeçalho da requisição
      },
      body: JSON.stringify({ categoria: categoria, texto: texto }), //converte os dados do corpo da requisição para uma string JSON
    });

    console.log(await resposta.text()); //exibe a resposta do servidor no console

    if (!resposta.ok) {
      process.exitCode = 1;
    }
  } catch (erro) {
    console.error("Não foi possível acessar o servidor.");
    process.exitCode = 1;
  }
}

cadastra();
