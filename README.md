# o cantinho — chat simples para deploy na Vercel

Chat web simples: mensagens, imagens, gifs e arquivos, com controle de
usuários (nome sem senha + um administrador que pode banir gente).
Feito para uso pessoal/informal, não para produção séria.

## O que ele usa (tudo com plano grátis)

- **Next.js** — o site em si, roda na Vercel.
- **Redis via Vercel Marketplace** (Upstash) — guarda o histórico de
  mensagens e a lista de usuários. (O antigo "Vercel KV" foi descontinuado
  e virou essa integração de Marketplace, mas o resultado é o mesmo.)
- **Vercel Blob** — guarda as imagens, gifs e arquivos enviados.
- **Pusher** — avisa todo mundo em tempo real quando chega mensagem nova
  (conta grátis em pusher.com, sem precisar de servidor com WebSocket).

Nenhum desses serviços pede cartão de crédito no plano gratuito.

## Passo a passo

### 1. Suba o código pro GitHub

Crie um repositório novo no GitHub e suba esta pasta inteira (`vercel-chat`)
para ele. Se nunca fez isso: crie o repositório vazio no site do GitHub,
depois no terminal, dentro desta pasta:

```bash
git init
git add .
git commit -m "primeira versão do cantinho"
git branch -M main
git remote add origin URL_DO_SEU_REPOSITORIO
git push -u origin main
```

### 2. Crie o projeto na Vercel

1. Entre em vercel.com, faça login (dá pra usar a conta do GitHub).
2. "Add New" → "Project" → escolha o repositório que você acabou de subir.
3. Pode deixar as configurações padrão e clicar em "Deploy" (o primeiro
   deploy vai falhar ou ficar incompleto porque faltam as variáveis de
   ambiente — é normal, você configura no próximo passo e clica em
   "Redeploy" depois).

### 3. Crie o banco (Redis) e o armazenamento (Vercel Blob)

Dentro do seu projeto na Vercel:

1. Vá na aba **Storage**.
2. Clique em **Create Database** (ou **Browse Marketplace**) → escolha a
   opção de **Redis** (aparece como integração da **Upstash**) → crie e
   conecte ao projeto. Isso preenche sozinho as variáveis
   `KV_REST_API_URL` e `KV_REST_API_TOKEN` (mesmos nomes de sempre).
3. Ainda em **Storage**, clique em **Create Database** → escolha **Blob** →
   crie e conecte ao projeto. Isso preenche sozinho `BLOB_READ_WRITE_TOKEN`.

### 4. Crie uma conta grátis no Pusher

1. Crie uma conta em https://pusher.com e, dentro do painel, um app do tipo
   **Channels**.
2. Na aba "App Keys" do seu app Pusher, você vai ver `app_id`, `key`,
   `secret` e `cluster`.

### 5. Configure as variáveis de ambiente na Vercel

No seu projeto na Vercel: **Settings → Environment Variables**. Adicione:

| Nome | Valor |
|---|---|
| `ADMIN_USERNAME` | o nome que você vai usar pra entrar (esse nome vira admin) |
| `PUSHER_APP_ID` | do painel do Pusher |
| `PUSHER_KEY` | do painel do Pusher |
| `PUSHER_SECRET` | do painel do Pusher |
| `PUSHER_CLUSTER` | do painel do Pusher (ex: `sa1`, `us2`, `eu`) |
| `NEXT_PUBLIC_PUSHER_KEY` | igual ao `PUSHER_KEY` |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | igual ao `PUSHER_CLUSTER` |

(As variáveis do KV e do Blob não precisam ser adicionadas à mão — o passo
3 já fez isso.)

Depois de salvar, vá na aba **Deployments** e clique em **Redeploy** no
último deploy.

### 6. Pronto

Abra a URL que a Vercel te deu (algo como `seu-projeto.vercel.app`),
escolha um nome e comece a conversar. Manda esse link pra galera que você
quer no chat.

## Como funciona o controle de usuários

- Não tem senha por pessoa: cada um só escolhe um nome pra entrar.
- Quem entra com o nome definido em `ADMIN_USERNAME` vira administrador e
  ganha um botão "banir" ao lado de cada pessoa na lista lateral.
- Uma pessoa banida não consegue mais entrar com aquele nome (o admin pode
  desbanir a qualquer momento, também pela barra lateral).
- Se quiser algo mais fechado (uma senha única pra liberar a entrada de
  qualquer um no grupo), dá pra adicionar isso na tela de login — é só
  pedir.

## Limitações que valem saber

- Arquivos de até **4,5 MB** por causa do limite padrão de requisição das
  funções da Vercel. Pra aceitar arquivos maiores, dá pra trocar o upload
  pelo modo "client upload" do pacote `@vercel/blob`, que manda o arquivo
  direto do navegador pro armazenamento.
- O histórico guarda as últimas 200 mensagens.
- Não tem criptografia de ponta a ponta nem confirmação de identidade —
  é um chat informal para grupo de confiança, não um app de produção.

## Rodando localmente (opcional)

```bash
npm install
cp .env.example .env.local   # preencha com suas chaves
npm run dev
```

Abra http://localhost:3000. Repare que o Redis (Upstash) e o Vercel Blob também
funcionam localmente assim que as variáveis de ambiente deles estiverem no
`.env.local` (a Vercel tem um comando `vercel env pull .env.local` que
baixa tudo automaticamente depois que você já criou os recursos lá).
