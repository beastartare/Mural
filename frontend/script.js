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

let senhaAdminAtual = "";

function abreLoginAdmin() {
  document.getElementById("telaIdentificacao").hidden = true;
  document.getElementById("telaLoginAdmin").hidden = false;
}

function voltaIdentificacao() {
  document.getElementById("telaLoginAdmin").hidden = true;
  document.getElementById("telaIdentificacao").hidden = false;
}

async function entraAdmin() {
  let senha = document.getElementById("senhaAdmin").value;

  try {
    let resposta = await fetch("/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senha: senha })
    });

    if (!resposta.ok) {
      alert("Senha incorreta.");
      return;
    }

    senhaAdminAtual = senha;
    document.getElementById("senhaAdmin").value = "";
    document.getElementById("telaLoginAdmin").hidden = true;
    document.getElementById("telaAdmin").hidden = false;
  } catch (error) {
    alert("Não foi possível acessar o servidor.");
  }
}

async function cadastraPublicacao() {
  let categoria = document.getElementById("categoriaPublicacao").value;
  let texto = document.getElementById("textoPublicacao").value.trim();

  if (!texto) {
    alert("Informe o texto da publicação.");
    return;
  }

  try {
    let resposta = await fetch("/admin/publicacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": senhaAdminAtual
      },
      body: JSON.stringify({ categoria: categoria, texto: texto })
    });

    let mensagem = document.getElementById("mensagemAdmin");
    mensagem.textContent = await resposta.text();

    if (resposta.ok) {
      document.getElementById("textoPublicacao").value = "";
    }
  } catch (error) {
    alert("Não foi possível cadastrar a publicação.");
  }
}

function saiAdmin() {
  senhaAdminAtual = "";
  document.getElementById("telaAdmin").hidden = true;
  document.getElementById("telaIdentificacao").hidden = false;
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
  let listagem = await fetch("/publicacoes?categorias=" + categorias.join(","));
  listagem = await listagem.json();

  let tmp = "";
  for (let a = 0; a < listagem.length; a++) {
    tmp = tmp + listagem[a].categoria + ": " + listagem[a].texto + "<br>";
  }
  document.getElementById("publicacoes").innerHTML = tmp;
}

async function carrega() {
  let identificador = document.getElementById("identificador").value.trim();
  if (!identificador) {
    alert("Informe sua identificação.");
    return;
  }

  try {
    let resposta = await fetch("/estudante?identificador=" + encodeURIComponent(identificador));
    if (!resposta.ok) {
      throw new Error("Erro ao consultar estudante");
    }

    let estudante = await resposta.json();
    let categorias = estudante.categorias || [];
    let opcoes = document.getElementsByName("categoria");

    for (let i = 0; i < opcoes.length; i++) {
      opcoes[i].checked = categorias.includes(opcoes[i].value);
    }

    document.getElementById("telaIdentificacao").hidden = true;
    document.getElementById("telaMural").hidden = false;
    await listaPublicacoes(categorias);
  } catch (error) {
    alert("Não foi possível acessar o servidor. Verifique se o servidor e o MongoDB estão ativos.");
  }
}

function converteChave(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(rawData, c => c.charCodeAt(0));
}

async function ativaNotificacoes() {
    try {
        if (!("Notification" in window) || !("PushManager" in window)) {
            alert("Seu navegador não suporta notificações push.");
            return;
        }

        const permissao = await Notification.requestPermission();

        if (permissao !== "granted") {
            alert("Permissão para notificações não concedida.");
            return;
        }

        const registro = await navigator.serviceWorker.ready;

        const resposta = await fetch("/push/public-key");
        const dados = await resposta.json();

        const subscription = await registro.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: converteChave(dados.publicKey)
        });

        const identificador = document
            .getElementById("identificador")
            .value.trim();

        await fetch("/push/subscribe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identificador,
                subscription
            })
        });

        alert("Notificações ativadas com sucesso!");

    } catch (error) {
        console.error(error);
        alert("Não foi possível ativar as notificações.");
    }
}