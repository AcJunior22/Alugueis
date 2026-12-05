# Guia de Configuração — Google Drive (Opção B)

Este guia explica como conectar o **RentFlow** ao seu próprio **Google Drive**, sem banco de dados externo nem servidor próprio. Tudo fica salvo na pasta `RentFlow/` do seu Drive (`rentflow-data.json` + subpasta `anexos/`).

---

## Passo 1 — Publicar o aplicativo (obrigatório para o login Google)

Por segurança do Google, o login OAuth 2.0 não funciona abrindo o `index.html` direto pelo disco (`file://`). Publique o projeto gratuitamente em um dos serviços abaixo (ou use `http://localhost` para testes):

* **GitHub Pages:**
  1. No repositório no GitHub, vá em **Settings → Pages**.
  2. Em **Source**, escolha **Deploy from a branch**, selecione a branch desejada e pasta `/ (root)`, e salve.
  3. Anote o endereço gerado (ex.: `https://acjunior22.github.io/Alugueis/`).
* **Vercel ou Netlify:** importe o repositório e publique sem comando de build (anote a URL `https://...`).

---

## Passo 2 — Criar o Client ID no Google Cloud Console (gratuito)

1. Acesse [console.cloud.google.com](https://console.cloud.google.com/) e faça login com sua conta Google.
2. Crie um projeto novo (ex.: `RentFlow`).
3. No menu lateral, vá em **APIs e serviços → Biblioteca** (*Library*), procure por **Google Drive API** e clique em **Ativar** (*Enable*).
4. Vá em **APIs e serviços → Tela de permissão OAuth** (*OAuth consent screen* / *Google Auth Platform*):
   * Escolha **Externo** (*External*) e avance.
   * Preencha o nome do app (`RentFlow`) e seu e-mail de contato.
   * Em **Escopos** (*Scopes*), adicione `.../auth/drive.file`, `userinfo.email` e `userinfo.profile`.
   * Em **Usuários de teste** (*Test users*), adicione os e-mails Gmail que vão poder entrar (o seu e, se quiser, o de um sócio/familiar). *Enquanto estiver em modo Teste com seus usuários cadastrados, não é necessário passar por revisão pública do Google!*
5. Vá em **APIs e serviços → Credenciais** (*Credentials*) → **Criar credenciais → ID do cliente OAuth**:
   * Tipo de aplicativo: **Aplicativo da Web** (*Web application*).
   * Em **Origens JavaScript autorizadas** (*Authorized JavaScript origins*), adicione:
     * A URL onde o site foi publicado (ex.: `https://acjunior22.github.io`) — **sem barra no final**.
     * Se for testar localmente, adicione também `http://localhost:8000` (ou a porta que usar).
   * Clique em **Criar** e copie o **ID do cliente** (`xxxx.apps.googleusercontent.com`).

> **Nota de segurança:** O **Client ID** é público por padrão no navegador (não há Client Secret envolvido) e o escopo `drive.file` permite que o RentFlow acesse **apenas** a pasta e os arquivos criados por ele mesmo, nunca outros arquivos do seu Google Drive.

---

## Passo 3 — Colar o Client ID no RentFlow

Você pode configurar de duas formas:

* **Forma A (Recomendada para todos os seus PCs e celular):**
  1. Abra o arquivo `js/core/drive-config.js`.
  2. Cole o Client ID em `googleClientId`:
     ```js
     const driveConfig = {
       googleClientId: 'SEU_CLIENT_ID.apps.googleusercontent.com',
       folderName: 'RentFlow',
       dataFileName: 'rentflow-data.json',
       attachmentsFolderName: 'anexos'
     };
     ```
  3. Faça commit e push para atualizar o site publicado.
* **Forma B (Pelo navegador):**
  1. Abra o site publicado, clique no botão **Modo Local** no canto superior direito.
  2. Abra **Configuração do Google OAuth (Client ID)**, cole o Client ID e clique em **Salvar Client ID**.

---

## Passo 4 — Conectar e usar em qualquer PC ou celular

1. Clique em **Modo Local** no topo → **Entrar com Google Drive**.
2. Escolha sua conta Google e autorize o acesso à pasta do aplicativo.
3. Na primeira conexão, se já houver imóveis cadastrados localmente nesse navegador, o app perguntará se você quer enviá-los (com os anexos) para o seu Google Drive.
4. A partir daí, toda alteração salva automaticamente no Drive após ~1 segundo e, se você editar em outro dispositivo, o RentFlow detecta conflitos antes de sobrescrever e atualiza quando você volta para a aba.

> **Dica para PCs compartilhados:** enquanto conectado ao Google Drive, seus dados não ficam gravados no `localStorage` do navegador, e o token de acesso fica só na memória da aba. Ao terminar, clique em **Desconectar** ou feche a aba.
