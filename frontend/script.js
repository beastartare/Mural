let senhaAdminAtual = ""; // variável para armazenar a senha do administrador
let categoriasEstudante = []; // variável para armazenar as categorias selecionadas pelo estudante
let identificadorAtual = ""; // variável para armazenar o identificador do estudante

function abreLoginAdmin() {
  document.getElementById("telaIdentificacao").hidden = true; //oculta a tela de identificação do estudante
  document.getElementById("telaLoginAdmin").hidden = false; //exibe a tela de login do administrador
}

function voltaIdentificacao() {
  document.getElementById("telaLoginAdmin").hidden = true; //oculta a tela de login do administrador
  document.getElementById("telaIdentificacao").hidden = false; //exibe a tela de identificação do estudante
}

// função para abrir a tela de administração
async function entraAdmin() {
  let senha = document.getElementById("senhaAdmin").value; //obtém a senha digitada pelo administrador

  // envia uma requisição POST para a rota /admin/login com a senha fornecida
  try {
    let resposta = await fetch("/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senha: senha }),
    });

    // verifica se a resposta do servidor indica sucesso ou falha no login
    if (!resposta.ok) {
      alert("Senha incorreta.");
      return;
    }

    senhaAdminAtual = senha; //armazena a senha do administrador para uso em requisições futuras

    document.getElementById("senhaAdmin").value = ""; //limpa o campo de senha
    document.getElementById("telaLoginAdmin").hidden = true; //oculta a tela de login do administrador
    document.getElementById("telaAdmin").hidden = false; //exibe a tela de administração
  } catch (error) {
    alert("Não foi possível acessar o servidor.");
  }
}

// função para cadastrar uma nova publicação
async function cadastraPublicacao() {
  let categoria = document.getElementById("categoriaPublicacao").value; //obtém a categoria selecionada para a publicação
  let texto = document.getElementById("textoPublicacao").value.trim(); //obtém o texto da publicação e remove espaços em branco no início e no fim

  if (!texto) {
    //verifica se o campo de texto está vazio
    alert("Informe o texto da publicação.");
    return;
  }

  // envia uma requisição POST para a rota /admin/publicacoes com a categoria e o texto da publicação
  try {
    let resposta = await fetch("/admin/publicacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": senhaAdminAtual,
      },
      body: JSON.stringify({
        categoria: categoria,
        texto: texto,
      }),
    });

    let mensagem = document.getElementById("mensagemAdmin"); //obtém o elemento HTML onde será exibida a mensagem de resposta do servidor
    mensagem.textContent = await resposta.text(); //exibe a mensagem de resposta do servidor na tela de administração

    // se a publicação foi cadastrada com sucesso, limpa o campo de texto
    if (resposta.ok) {
      document.getElementById("textoPublicacao").value = "";
    }
  } catch (error) {
    alert("Não foi possível cadastrar a publicação.");
  }
}

// função para sair da tela de administração
function saiAdmin() {
  senhaAdminAtual = ""; //limpa a senha do administrador armazenada na variável
  document.getElementById("telaAdmin").hidden = true; //oculta a tela de administração
  document.getElementById("telaIdentificacao").hidden = false; //exibe a tela de identificação do estudante
  document.getElementById("mensagemAdmin").textContent = ""; //limpa a mensagem exibida na tela de administração
}

async function salva() {
  let identificador = document.getElementById("identificador").value.trim();
  let categorias = [];
  let opcoes = document.getElementsByName("categoria");

  for (let i = 0; i < opcoes.length; i++) {
    if (opcoes[i].checked) {
      categorias.push(opcoes[i].value);
    }
  }

  if (!identificador) {
    alert("Informe sua identificação.");
    return;
  }

  try {
    let resposta = await fetch("/atualiza", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        identificador: identificador,
        categorias: categorias,
      }),
    });

    if (!resposta.ok) {
      alert("Não foi possível salvar as categorias.");
      return;
    }

    if (!identificador) {
        alert("Informe sua identificação.");
        return;
    }

    try {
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

        if (!resposta.ok) {
            alert("Não foi possível salvar as categorias.");
            return;
        }

        categoriasEstudante = categorias;
        // Refaz as escolhas disponíveis no menu com as categorias recém-salvas.
        atualizaFiltro();
        // Entre essas escolhas, deixa "Todas as categorias" selecionada.
        document.getElementById("filtroCategoria").value = "todas";
        alert("Categorias salvas com sucesso!");
        await filtraPublicacoes();

    } catch (error) {
        alert("Não foi possível acessar o servidor.");
    }
}

async function listaPublicacoes(categorias) {
  let area = document.getElementById("publicacoes");

    try {
        if (categorias.length === 0) {
            area.textContent = "Nenhuma categoria selecionada.";
            return;
        }

        let resposta = await fetch(
            "/publicacoes?categorias=" + categorias.join(",")
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar publicações.");
        }

        let listagem = await resposta.json();
        area.innerHTML = "";

        if (listagem.length === 0) {
            area.textContent = "Nenhuma publicação encontrada.";
            return;
        }

        for (let publicacao of listagem) {
            let item = document.createElement("p");

            item.textContent = publicacao.categoria + ": " + publicacao.texto;
            area.appendChild(item);

            if (publicacao.dataHora) {
                let data = document.createElement("small");
                let dataHora = new Date(publicacao.dataHora);

                data.textContent = "Publicado em: " +
                    dataHora.toLocaleString("pt-BR", {
                        timeZone: "America/Sao_Paulo"
                    });

                area.appendChild(data);
            }
        }

    } catch (error) {
        console.error(error);
        area.textContent = "Não foi possível carregar as publicações.";
    }

    let resposta = await fetch(
      "/publicacoes?categorias=" + categorias.join(","),
    );

    if (!resposta.ok) {
      throw new Error("Erro ao buscar publicações.");
    }

    let listagem = await resposta.json();
    area.innerHTML = "";

    if (listagem.length === 0) {
      area.textContent = "Nenhuma publicação encontrada.";
      return;
    }

    for (let publicacao of listagem) {
      let item = document.createElement("p");
      item.textContent = publicacao.categoria + ": " + publicacao.texto;
      area.appendChild(item);

      if (publicacao.dataHora) {
        let data = document.createElement("small");
        let dataHora = new Date(publicacao.dataHora);

        data.textContent =
          "Publicado em: " +
          dataHora.toLocaleString("pt-BR", {
            timeZone: "America/Sao_Paulo",
          });

        area.appendChild(data);
      }
    }
  } catch (error) {
    console.error(error);
    area.textContent = "Não foi possível carregar as publicações.";
  }
}

async function filtraPublicacoes() {
  let filtro = document.getElementById("filtroCategoria").value;
  let categorias;

  if (filtro === "todas") {
    categorias = categoriasEstudante;
  } else {
    categorias = [filtro];
  }

  await listaPublicacoes(categorias);
}

async function carrega() {
  let identificador = document.getElementById("identificador").value.trim();

  if (!identificador) {
    alert("Informe sua identificação.");
    return;
  }

  try {
    let resposta = await fetch(
      "/estudante?identificador=" + encodeURIComponent(identificador),
    );

    if (!resposta.ok) {
      throw new Error("Erro ao consultar estudante.");
    }

    try {
        let permissao = "default";
        if ("Notification" in window && "PushManager" in window) {
            permissao = await Notification.requestPermission();
        }

        let resposta = await fetch(
            "/estudante?identificador=" + encodeURIComponent(identificador)
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar estudante.");
        }

        let estudante = await resposta.json();

        identificadorAtual = identificador;
        categoriasEstudante = estudante.categorias || [];

        let opcoes = document.getElementsByName("categoria");

        for (let i = 0; i < opcoes.length; i++) {
            opcoes[i].checked = categoriasEstudante.includes(opcoes[i].value);
        }

        atualizaFiltro();

        document.getElementById("filtroCategoria").value = "todas";
        document.getElementById("telaIdentificacao").hidden = true;
        document.getElementById("telaMural").hidden = false;

        if (permissao === "granted") {
            await registraInscricaoPush();
        }

        await filtraPublicacoes();
    } catch (error) {
        console.error(error);
        alert("Não foi possível acessar o servidor. Verifique se o servidor e o MongoDB estão ativos.");
    }

    atualizaFiltro();

    document.getElementById("filtroCategoria").value = "todas";
    document.getElementById("telaIdentificacao").hidden = true;
    document.getElementById("telaMural").hidden = false;

    await atualizaBotaoNotificacoes();
    await filtraPublicacoes();
  } catch (error) {
    alert(
      "Não foi possível acessar o servidor. Verifique se o servidor e o MongoDB estão ativos.",
    );
  }
}

function saiEstudante() {
  document.getElementById("telaMural").hidden = true;
  document.getElementById("telaIdentificacao").hidden = false;
  document.getElementById("identificador").value = "";
  document.getElementById("publicacoes").innerHTML = "";
  document.getElementById("filtroCategoria").value = "todas";

  let opcoes = document.getElementsByName("categoria");

  for (let opcao of opcoes) {
    opcao.checked = false;
  }

    categoriasEstudante = [];
    identificadorAtual = "";
}

async function registraInscricaoPush() {
    try {
        const registro = await navigator.serviceWorker.ready;
        let subscription = await registro.pushManager.getSubscription();

        if (!subscription) {
            const resposta = await fetch("/push/public-key");

            if (!resposta.ok) {
                throw new Error("Não foi possível obter a chave pública.");
            }

            const dados = await resposta.json();

            subscription = await registro.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: converteChave(dados.publicKey)
            });
        }

        const respostaCadastro = await fetch("/push/subscribe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identificador: identificadorAtual,
                subscription: subscription
            })
        });

        if (!respostaCadastro.ok) {
            throw new Error("Não foi possível registrar a inscrição.");
        }

        console.log("Notificações ativadas com sucesso!");

    } catch (error) {
        console.error("Erro ao ativar notificações:", error);
    }
}

function converteChave(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from(rawData, (c) => c.charCodeAt(0));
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
        let subscription = await registro.pushManager.getSubscription();

        if (!subscription) {
            const resposta = await fetch("/push/public-key");

            if (!resposta.ok) {
                throw new Error("Não foi possível obter a chave pública.");
            }

            const dados = await resposta.json();

            subscription = await registro.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: converteChave(dados.publicKey)
            });
        }

        const respostaCadastro = await fetch("/push/subscribe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identificador: identificadorAtual,
                subscription: subscription
            })
        });

        if (!respostaCadastro.ok) {
            throw new Error("Não foi possível registrar a inscrição.");
        }

        alert("Notificações ativadas com sucesso!");

    } catch (error) {
        console.error(error);
        alert("Não foi possível ativar as notificações.");
    }

    const permissao = await Notification.requestPermission();

    if (permissao !== "granted") {
      alert("Permissão para notificações não concedida.");
      return;
    }

    const registro = await navigator.serviceWorker.ready;
    const resposta = await fetch("/push/public-key");

    if (!resposta.ok) {
      throw new Error("Não foi possível obter a chave pública.");
    }

    const dados = await resposta.json();

    const subscription = await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: converteChave(dados.publicKey),
    });

    const identificador = document.getElementById("identificador").value.trim();

    const respostaCadastro = await fetch("/push/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        identificador,
        subscription,
      }),
    });

    if (!respostaCadastro.ok) {
      throw new Error("Não foi possível registrar a inscrição.");
    }

    alert("Notificações ativadas com sucesso!");
    await atualizaBotaoNotificacoes();
  } catch (error) {
    console.error(error);
    alert("Não foi possível ativar as notificações.");
  }
}

function atualizaFiltro() {
    let filtro = document.getElementById("filtroCategoria");
    // Guarda a escolha atual antes de refazer o menu.
    let selecionada = filtro.value;
    filtro.innerHTML = "";

    // Cria a opção para ver todas as categorias do estudante.
    let todas = document.createElement("option");
    todas.value = "todas";
    todas.textContent = "Todas as categorias";
    filtro.appendChild(todas);

    // Adiciona ao menu uma opção para cada categoria salva.
    // (Ou seja, colocar como escolha no menu)
    for (let categoria of categoriasEstudante) {
        let opcao = document.createElement("option");

    opcao.value = categoria;
    opcao.textContent = nomeCategoria(categoria);

    filtro.appendChild(opcao);
  }

    // Mantém a escolha anterior se ela ainda existe; senão, seleciona "Todas".
    if (categoriasEstudante.includes(selecionada)) {
        filtro.value = selecionada;
    } else {
        filtro.value = "todas";
    }
}

function nomeCategoria(categoria) {
  let nomes = {
    moradia: "Moradia",
    doacao: "Itens para doação",
    noticias: "Notícias",
    eventos: "Eventos",
    estagios: "Estágios",
    projetos: "Oportunidades em projetos",
    outros: "Outros",
  };

    return nomes[categoria] || categoria;
}
