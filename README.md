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

## Rodando o backend

Pré-requisitos: Node 20 ou mais novo e um banco PostgreSQL.

### 1. Banco

Você não precisa instalar Postgres na máquina. Crie um banco gratuito no
[Neon](https://neon.tech) ou no [Supabase](https://supabase.com) e copie a
connection string — é o caminho mais rápido e é o mesmo banco que o app vai usar
na apresentação. Se preferir rodar local, qualquer Postgres serve (Docker,
Postgres.app, Homebrew).

> No Neon, use a string **pooled** (com `-pooler` no host). Em plano gratuito o
> número de conexões diretas é baixo e o Prisma abre várias.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # cole a sua DATABASE_URL aqui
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
| `DATABASE_URL` | Connection string do Postgres, ex. `postgresql://usuario:senha@host:5432/minha_estante?sslmode=require`. |
| `GOOGLE_BOOKS_BASE_URL` | Base da API do Google Books. |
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

## App

Em construção.
