if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("/service-worker.js");
      console.log("Service Worker registrado!");
    } catch (error) {
      console.error("Erro ao registrar:", error);
    }
  });
}

async function salva() {
  let identificador = document.getElementById("identificador").value;
  let categorias = [];
  let opcoes = document.getElementsByName("categoria");

  for (let i = 0; i < opcoes.length; i++) {
    if (opcoes[i].checked) {
      categorias.push(opcoes[i].value);
    }
  }

  let resposta = await fetch("/atualiza", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      identificador: identificador,
      categorias: categorias
    })
  });

  alert(await resposta.text());
  await listaPublicacoes(categorias);
}

async function listaPublicacoes(categorias) {
  let resposta = await fetch("/publicacoes?categorias=" + categorias.join(","));
  let publicacoes = await resposta.json();
  let lista = document.getElementById("publicacoes");
  lista.innerHTML = "";

  for (let i = 0; i < publicacoes.length; i++) {
    let item = document.createElement("p");
    item.textContent = publicacoes[i].categoria + ": " + publicacoes[i].texto;
    lista.appendChild(item);
  }
}

async function carrega() {
  let identificador = document.getElementById("identificador").value;
  let resposta = await fetch("/estudante?identificador=" + encodeURIComponent(identificador));
  let estudante = await resposta.json();
  let categorias = estudante.categorias || [];
  let opcoes = document.getElementsByName("categoria");

  for (let i = 0; i < opcoes.length; i++) {
    opcoes[i].checked = categorias.includes(opcoes[i].value);
  }

  await listaPublicacoes(categorias);
}