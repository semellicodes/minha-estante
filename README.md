# Minha Estante

Controle pessoal de leituras. A pessoa bipa o código de barras de um livro, o app
busca os dados na API do Google Books e salva na estante, onde acompanha o
progresso de leitura.

Trabalho da disciplina de Desenvolvimento para Dispositivos Móveis.

## Tecnologias

**Backend** — Node, Express 5, TypeScript, Prisma, PostgreSQL, Zod.
**App** — React Native (CLI oficial, sem Expo), TypeScript, React Navigation.

> O app está em construção. Este README cobre o backend por completo e será
> atualizado com o passo a passo do app.

## Estrutura

```
minha-estante/
├── backend/   API Express + Prisma + SQLite
└── app/       aplicativo React Native (Android)
```

### Arquitetura do backend

```
src/
├── domain/           regras de negócio. Não importa Express, Prisma nem nada de framework
│   ├── entities/         Book (invariantes de progresso, status e nota), User
│   ├── value-objects/    ReadingStatus, Isbn
│   ├── errors/           DomainError e suas variações
│   └── repositories/     BookRepository (interface)
├── application/      casos de uso, dependem só de interfaces
│   ├── usecases/         CreateBook, UpdateBook, ListBooks, GetBook, DeleteBook,
│   │                     FindBookMetadataByIsbn
│   └── ports/            BookMetadataProvider (interface)
├── infrastructure/   detalhes das bordas, injetados de fora
│   ├── prisma/           PrismaBookRepository
│   └── http/             GoogleBooksProvider
└── interfaces/http/  Express: rotas, validação, tradução de erro, injeção
```

A dependência aponta sempre para dentro. Trocar Prisma por outro ORM, ou Google
Books por outro catálogo, mexe só em `infrastructure/` e na montagem em
`interfaces/http/container.ts`.

## Modelo de dados

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
  books     Book[]
}

model Book {
  id         String   @id @default(uuid())
  userId     String
  isbn       String
  title      String
  author     String
  coverUrl   String?
  synopsis   String?
  totalPages Int?
  genre      String?
  status     String   // want_to_read | reading | read
  pagesRead  Int      @default(0)
  rating     Int?     // 1..5
  createdAt  DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, isbn])
  @@index([userId, status])
}
```

Não há tela de login: a migration cria um usuário único no seed e a API trabalha
sempre com ele (`DEFAULT_USER_ID`). A barreira de acesso é a biometria no app.

### Regras que vivem no domínio

- `pagesRead` nunca passa de `totalPages` e nunca é negativo.
- Marcar como `read` completa as páginas lidas.
- Completar as páginas marca como `read`.
- Sair de 0 páginas em `want_to_read` passa para `reading`.
- Mudar o status na mão sempre vence (dá para voltar de `read` para `reading`).
- Nota é inteiro de 1 a 5. ISBN é normalizado para 10 ou 13 dígitos.
- `totalPages` pode ser nulo: o Google Books não tem esse dado para boa parte
  das edições brasileiras. Nesse caso a tela de detalhe pede o número antes de
  mostrar o acompanhamento de leitura.

### Três jeitos de adicionar um livro

| Jeito | Quando usa |
| --- | --- |
| Câmera | Livro na mão, código de barras legível |
| Nome | Livro que você não tem em mãos, ou código ilegível |
| ISBN digitado | Código visível mas a câmera não lê |

A busca por nome (`GET /books/search?q=`) devolve uma lista enxuta com capa,
título e autor. Só entram resultados com ISBN-13, porque a estante identifica
livro por ISBN e sem ele o item não teria como ser salvo; edições repetidas
são descartadas. Os dados completos vêm depois pela rota de ISBN, então a
busca de capa descrita abaixo vale igual para os três caminhos.

A lista de resultados usa só a imagem direta do Google, sem a cadeia de três
fontes: seriam até sessenta chamadas HTTP por busca. Um resultado pode
aparecer sem capa na lista e ganhar capa ao ser salvo.

### Como a capa é encontrada

O Google Books não tem imagem para boa parte das edições brasileiras, e capa
vazia esvazia a estante inteira — ela é o peso visual da tela. Por isso a busca
tenta três fontes, em ordem, e para na primeira que responde:

1. **A imagem da própria edição**, vinda do `imageLinks` do volume consultado
   pelo ISBN.
2. **O Open Library**, pelo mesmo ISBN. O parâmetro `default=false` é
   obrigatório: sem ele o serviço devolve um GIF transparente de 43 bytes em vez
   de 404, e todo livro pareceria ter capa.
3. **Outra edição do mesmo livro** no Google, buscada por `intitle` mais
   `inauthor`. É a mesma obra, com arte de capa possivelmente diferente.

Nenhuma falha aí derruba o cadastro: se as três fontes falharem, o livro entra
na estante sem capa e a tela mostra o retângulo neutro. As chamadas de capa têm
timeout próprio, menor que o da busca principal.

As URLs do Google vêm em `zoom=1`, que são 128px de largura e aparecem borradas
em tela de alta densidade; a busca troca para `zoom=2`, cerca de 300px.

## Rodando o backend

Pré-requisitos: Node 20 ou mais novo e um banco PostgreSQL.

### 1. Banco

Você não precisa instalar Postgres na máquina. Crie um banco gratuito no
[Neon](https://neon.tech) ou no [Supabase](https://supabase.com) e copie a
connection string — é o caminho mais rápido e é o mesmo banco que o app vai usar
na apresentação. Se preferir rodar local, qualquer Postgres serve (Docker,
Postgres.app, Homebrew).

No Neon você recebe **duas** strings, e o projeto usa as duas:

- a **pooled** (com `-pooler` no host) vai em `DATABASE_URL`, porque em plano
  gratuito o número de conexões diretas é baixo e o Prisma abre várias;
- a **direta** (mesmo host, sem o `-pooler`) vai em `DIRECT_URL`.

O `schema.prisma` aponta o `directUrl` para a segunda. Sem ela o
`prisma migrate` falha de um jeito confuso: o pooler não aguenta as transações
que o Migrate usa. A aplicação continua falando pela pooled.

Na pooled, acrescente `pgbouncer=true` na query string.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # cole DATABASE_URL e DIRECT_URL aqui
npx prisma migrate deploy
npm run seed
npm run dev
```

Em desenvolvimento, se você mudar o `schema.prisma`, use `npx prisma migrate dev`
para gerar a próxima migration.

A API sobe em `http://localhost:3333`. Confira com `curl localhost:3333/health`.

### Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `PORT` | Porta do servidor. Em produção vem do ambiente. |
| `DATABASE_URL` | Conexão da aplicação. No Neon, a **pooled**, ex. `postgresql://usuario:senha@host-pooler.regiao.aws.neon.tech/neondb?sslmode=require&pgbouncer=true`. |
| `DIRECT_URL` | Conexão **direta**, sem o pooler. Usada só pelo `prisma migrate`. |
| `GOOGLE_BOOKS_BASE_URL` | Base da API do Google Books. |
| `OPEN_LIBRARY_BASE_URL` | Base das capas do Open Library, usada quando o Google não tem imagem. |
| `GOOGLE_BOOKS_API_KEY` | Opcional, mas recomendada. Veja abaixo. |
| `DEFAULT_USER_ID` | Id do usuário criado no seed. |

### Chave da API do Google Books

A busca por ISBN **funciona sem chave**. A diferença é a cota: sem chave o Google
conta por IP e devolve `429` em rede compartilhada (faculdade, cowork, VPN), o
que vira `502` na nossa API com a mensagem "Muitas consultas ao Google Books
agora". Com chave a cota é da sua conta, o que é o que você quer numa
apresentação.

Para criar:

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto (ou use um existente).
3. Em **APIs e serviços → Biblioteca**, ative a **Books API**.
4. Em **APIs e serviços → Credenciais**, clique em **Criar credenciais → Chave de API**.
5. Restrinja a chave à Books API.

Depois cole no `backend/.env`:

```
GOOGLE_BOOKS_API_KEY=AIza...
```

O `.env` está no `.gitignore` — a chave não vai para o repositório. Em produção,
coloque a mesma variável no painel do serviço (Render), nunca no código.

Quando a variável está vazia ou ausente, a requisição sai sem o parâmetro `key`
e continua funcionando. Os dois caminhos estão cobertos.

### Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Sobe com recarga automática. |
| `npm run build` | Compila para `dist/`. |
| `npm start` | Roda o build (usado em produção). |
| `npm test` | Roda os testes do domínio (`node --test`, sem framework). |
| `npm run seed` | Garante o usuário padrão. |
| `npm run prisma:migrate` | Cria/aplica migration em desenvolvimento. |
| `npm run prisma:deploy` | Aplica migrations em produção. |

## API

Todas as respostas de erro têm o formato `{ "error": "mensagem em português" }`.

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/health` | Checagem de vida. |
| `GET` | `/livros` | Lista. Aceita `status`, `genre` e `search` (busca por título). |
| `GET` | `/livros/:id` | Detalha. |
| `POST` | `/livros` | Cria. |
| `PUT` | `/livros/:id` | Atualiza (envie só os campos que mudaram). |
| `DELETE` | `/livros/:id` | Remove. |
| `GET` | `/books/isbn/:isbn` | Busca os dados do livro no Google Books. |

Códigos: `200`, `201`, `204`, `400` (validação), `404` (não encontrado), `409`
(ISBN já na estante), `502` (Google Books fora do ar ou com cota estourada).

### Exemplos

```bash
# dados do livro pelo código de barras
curl localhost:3333/books/isbn/9788535902770

# cadastrar
curl -X POST localhost:3333/livros -H 'Content-Type: application/json' \
  -d '{"isbn":"9788535902770","title":"Dom Casmurro","author":"Machado de Assis","totalPages":256,"genre":"Fiction"}'

# filtrar
curl 'localhost:3333/livros?status=reading&genre=Fiction&search=vento'

# atualizar progresso
curl -X PUT localhost:3333/livros/<id> -H 'Content-Type: application/json' \
  -d '{"pagesRead":100,"rating":5}'
```

## Deploy do backend (Render)

O serviço lê a porta de `PORT` e já tem script de start.

- **Build command:** `npm install && npm run build && npx prisma migrate deploy`
- **Start command:** `npm start`
- **Environment:** `DATABASE_URL` (a mesma do Neon/Supabase) e `GOOGLE_BOOKS_API_KEY`.

O banco fica fora do Render, num Postgres gratuito, então o deploy não apaga os
dados. O disco do plano gratuito do Render continua efêmero, mas isso deixou de
importar: o serviço não guarda nada em disco.

## Rodando o app

### Pré-requisitos

| O quê | Versão | Observação |
|---|---|---|
| Node | 20+ | |
| **JDK** | **17 ou 21** | **Não use JDK 24+**: o Gradle recusa com `Unsupported class file major version`. |
| Android Studio | Ladybug+ | Para o SDK e o `adb`. |
| Android SDK | API 36 | Em *SDK Manager → SDK Platforms*. |
| Build Tools | 36.x | Em *SDK Manager → SDK Tools*. |

No macOS, o JDK 17 sai com:

```bash
brew install openjdk@17
```

Essa instalação não se registra no sistema, então `/usr/libexec/java_home -v 17`
não a encontra. Aponte o `JAVA_HOME` direto para ela no seu `~/.zshrc`:

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@17
```

Confira com `$JAVA_HOME/bin/java -version`, que deve dizer `17`.

> Se preferir instalar o JDK pelo instalador oficial (`brew install --cask temurin@17`
> ou o site da Adoptium), aí sim use `export JAVA_HOME=$(/usr/libexec/java_home -v 17)`.

O `ANDROID_HOME` também precisa estar no ambiente:

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

### Configuração

```bash
cd app
npm install
cp .env.example .env
```

No `.env`, aponte para o IP da sua máquina na rede local — **nunca `localhost`**,
porque no celular `localhost` é o próprio celular:

```
API_BASE_URL=http://192.168.0.10:3333
```

Descubra o IP com `ipconfig getifaddr en0` (Wi-Fi) ou `ipconfig getifaddr en1`.
O celular e o computador precisam estar na mesma rede.

### Rodando no celular físico por USB

1. No celular, ative **Opções do desenvolvedor** (toque 7 vezes em *Número da
   versão*, em *Sobre o telefone*).
2. Ative **Depuração USB**.
3. Conecte por cabo e autorize a chave RSA que aparece na tela.
4. Confira que o aparelho aparece:

   ```bash
   adb devices
   ```

5. Com o backend rodando, suba o app:

   ```bash
   npm run android
   ```

Se o app abrir numa **tela cinza vazia**, o Metro não está alcançável. O túnel
que o `npm run android` cria cai sozinho quando o cabo sai, quando o celular
reconecta ou quando o servidor do adb reinicia. Confirme no log — vai aparecer
`Failed to connect to localhost/127.0.0.1:8081 ... ECONNREFUSED` — e recrie:

```bash
adb reverse tcp:8081 tcp:8081
```

Isso vale só em desenvolvimento. O APK de release carrega o bundle embutido e
não depende do Metro nem do cabo.

> O mesmo truque serve para a API em desenvolvimento: `adb reverse tcp:3333 tcp:3333`
> deixa você usar `API_BASE_URL=http://localhost:3333` no cabo, sem depender de IP.

### Permissões

O app pede cada permissão na hora em que ela é usada e segue funcionando se
você negar:

| Permissão | Quando é pedida | Se negar |
|---|---|---|
| Câmera | Ao abrir a tela de adicionar | A tela explica e oferece digitar o ISBN na mão |
| Notificações | Ao ligar o lembrete no perfil | O lembrete fica desligado, o resto funciona |
| Biometria | Ao ligar o bloqueio no perfil | O bloqueio fica desligado |

O APK declara mais permissões do que essas quatro. As extras vêm do merge de
manifest das bibliotecas: o notifee traz `VIBRATE`, `WAKE_LOCK`,
`RECEIVE_BOOT_COMPLETED`, `SCHEDULE_EXACT_ALARM` e `FOREGROUND_SERVICE` para
reagendar as notificações depois de o aparelho reiniciar, e o keychain traz
`USE_FINGERPRINT`, a versão antiga da biometria. O app não usa nenhuma delas
diretamente.

### Gerando o APK de release assinado

**1. Crie a keystore** (uma vez só, fora do repositório):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore minha-estante.keystore -alias minha-estante -keyalg RSA -keysize 2048 -validity 10000
```

Guarde o arquivo em `app/android/app/minha-estante.keystore`.

**2. Guarde as senhas fora do Git.** Crie `app/android/keystore.properties`:

```properties
MINHA_ESTANTE_STORE_FILE=minha-estante.keystore
MINHA_ESTANTE_KEY_ALIAS=minha-estante
MINHA_ESTANTE_STORE_PASSWORD=sua-senha
MINHA_ESTANTE_KEY_PASSWORD=sua-senha
```

Tanto `*.keystore` quanto `keystore.properties` já estão no `.gitignore`. **Nunca
commite nenhum dos dois** — quem tem a keystore e a senha consegue publicar uma
atualização se passando pelo seu app. Guarde uma cópia em lugar seguro (gerenciador
de senhas); se perder, não dá para atualizar o app publicado.

**3. Gere:**

```bash
cd app/android
./gradlew assembleRelease
```

O APK sai em `app/android/app/build/outputs/apk/release/app-release.apk`.

**Mudou o `app/.env`? Apague o bundle antes de recompilar.** O `API_BASE_URL`
entra no bundle JavaScript em tempo de build, mas o Gradle não sabe que o
`.env` mudou: ele vê as tarefas como atualizadas, termina em segundos e
reempacota o bundle antigo. O APK sai com o endereço anterior, sem nenhum
aviso.

```bash
cd app/android
rm -rf app/build/generated/assets/react app/build/intermediates/assets/release
./gradlew assembleRelease
```

Para conferir qual endereço ficou dentro do APK:

```bash
unzip -p app/build/outputs/apk/release/app-release.apk assets/index.android.bundle | grep -ao 'https\?://[^"]*' | sort -u | head
```

## Estado do projeto

**Backend:** completo. 20 chamadas conferidas no curl, 8 testes de domínio, e as
mesmas rotas rodadas contra SQLite, Postgres local e o Neon.

**App:** as quatro telas prontas e verificadas rodando num aparelho físico
(Samsung SM-A576B, Android 17), não só compilando:

| Verificado no aparelho | Como |
|---|---|
| Câmera lendo código de barras | dois livros reais adicionados por leitura |
| Google Books com dados reais | título, autor, gênero e sinopse preenchidos |
| Gravação no Neon | status, progresso e nota conferidos no banco |
| Filtros e busca | status, gênero e busca sem diferenciar maiúsculas |
| Regra de domínio ponta a ponta | salvar páginas levou o status de `want_to_read` para `reading` sozinho |
| Lembrete semanal | permissão concedida, canal criado e job na fila do WorkManager |
| Biometria | prompt do sistema subindo a cada abertura, com operação de keystore bem-sucedida |
| Tema escuro | as quatro telas |
| Busca de livro por nome | lista de resultados, escolha e gravação no Neon |
| Escolher capa da galeria | abre o Android Photo Picker; cancelar não quebra o app |
| **APK de release no 4G** | **instalado, Wi-Fi desligado, estante carregada do Render** |

**Backend publicado:** `https://minha-estante.onrender.com` (Render, plano
gratuito). O APK aponta para lá, então o app funciona em qualquer rede sem
nada rodando na máquina de desenvolvimento.

A instância gratuita hiberna com inatividade: a primeira chamada depois de um
tempo parado pode levar cerca de 50 segundos. Abra o app alguns minutos antes
de uma demonstração para acordar o servidor.

**Ainda não verificado:**

- A notificação semanal disparando de fato (só acontece domingo às 19h).
- O tema claro em aparelho — o celular de teste estava no escuro.

**Uma pendência conhecida:** não há keystore de release neste repositório, por
decisão de quem mantém o projeto. Sem `keystore.properties`, o Gradle assina
com a chave de debug, e o `apksigner` do APK mostra `CN=Android Debug` — chave
pública do template, que qualquer um reassina. O app instala e funciona assim;
para distribuir de verdade, siga a seção da keystore acima e recompile.

Sobre HTTP puro: o plugin Gradle do React Native põe `usesCleartextTraffic=false`
em release, verificado no manifest final do APK. Por isso o `API_BASE_URL`
precisa ser `https://` — um IP de rede local via `http://` faz toda chamada
falhar e a estante aparecer vazia.
