#!/usr/bin/env node

async function cadastra() {
  const resposta = await fetch("http://localhost:3000/admin/publicacoes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(registro)
  });

  console.log(await resposta.text());
}

if (process.argv.length != 4) {
  console.log('Forma de usar: node mural.js categoria "texto da publicação"');
  process.exit(1);
}

var categoria = process.argv[2];
var texto = process.argv[3];

let registro = { categoria: categoria, texto: texto };

cadastra();