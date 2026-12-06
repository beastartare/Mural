# Mural Universitário

# LUNARIS

## Como executar

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Iniciar o servidor

Modo desenvolvimento:

```bash
npm run dev
```

Ou modo normal:

```bash
npm start
```

### 3. Acessar a aplicação

Abra no navegador:

```text
http://localhost:3000
```

### 4. Expor a aplicação para acesso externo (ngrok)

Em outro terminal, execute:

```bash
ngrok http 3000
```

Acesse o endereço HTTPS gerado pelo ngrok.

### 5. Acessar como administrador

Na tela inicial, selecione **Entrar como administrador** e informe a senha configurada em `backend/.env`. Se `ADMIN_PASSWORD` não estiver definido, a senha padrão é `admin123`.

O administrador também pode cadastrar publicações pelo terminal:

```bash
cd backend
node linhaComando.js moradia "Aluga-se apartamento próximo à universidade"
```

## Tecnologias

- Node.js
- Express
- HTML, CSS e JavaScript
- PWA
- MongoDB
