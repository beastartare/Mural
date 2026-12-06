#!/usr/bin/env node

require("dotenv").config({ path: require("path").join(__dirname, ".env") });

if (process.argv.length < 4) {
  console.log('Forma de usar: node linhaComando.js categoria "texto da publicação"');
  process.exit(1);
}

const categoria = process.argv[2];
const texto = process.argv.slice(3).join(" ");

async function cadastra() {
  try {
    const resposta = await fetch("http://localhost:3000/admin/publicacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": process.env.ADMIN_PASSWORD || "admin123"
      },
      body: JSON.stringify({ categoria: categoria, texto: texto })
    });

    console.log(await resposta.text());

    if (!resposta.ok) {
      process.exitCode = 1;
    }
  } catch (erro) {
    console.error("Não foi possível acessar o servidor.");
    process.exitCode = 1;
  }
}

cadastra();
