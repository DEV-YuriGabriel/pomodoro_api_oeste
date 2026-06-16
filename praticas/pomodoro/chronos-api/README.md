# 🍅 Chronos API

API REST para o app Pomodoro Chronos — Node.js + TypeScript + Express + Prisma + MySQL.

---

## Requisitos

- Node.js 20+
- MySQL 8 **ou** Docker + Docker Compose

---

## Setup rápido (sem Docker)

```bash
# 1. Instalar dependências
npm install

# 2. Copiar e preencher variáveis de ambiente
cp .env.example .env
# Edite DATABASE_URL com suas credenciais MySQL

# 3. Rodar migration (cria tabelas)
npm run prisma:migrate

# 4. Iniciar em modo dev
npm run dev
```

API disponível em `http://localhost:3333`

---

## Setup com Docker Compose (recomendado)

```bash
docker compose up --build
```

Sobe MySQL + API automaticamente. Migration é executada no boot.

---

## Endpoints

### Health

| Método | Rota      | Descrição          |
|--------|-----------|--------------------|
| GET    | /health   | Verifica se a API está no ar |

**Resposta:**
```json
{ "ok": true }
```

---

### Settings

| Método | Rota       | Descrição                         |
|--------|------------|-----------------------------------|
| GET    | /settings  | Retorna configurações (cria defaults se vazio) |
| PUT    | /settings  | Atualiza configurações            |

**GET /settings — Resposta:**
```json
{
  "id": 1,
  "workTime": 25,
  "shortBreakTime": 5,
  "longBreakTime": 15,
  "updatedAt": "2024-06-01T12:00:00.000Z"
}
```

**PUT /settings — Body:**
```json
{
  "workTime": 30,
  "shortBreakTime": 10,
  "longBreakTime": 20
}
```

> Validação: todos os campos são obrigatórios, inteiros e maiores que zero. Retorna `400` se inválido.

---

### Tasks

| Método | Rota                        | Descrição                     |
|--------|-----------------------------|-------------------------------|
| GET    | /tasks                      | Lista todas as tasks (desc)   |
| POST   | /tasks                      | Cria nova task                |
| PATCH  | /tasks/:id/complete         | Marca task como concluída     |
| PATCH  | /tasks/:id/interrupt        | Marca task como interrompida  |
| DELETE | /tasks                      | Apaga todo o histórico        |

**POST /tasks — Body:**
```json
{
  "id": "uuid-ou-timestamp",
  "name": "Estudar TypeScript",
  "duration": 25,
  "type": "workTime",
  "startDate": 1717200000000
}
```
> Retorna `201` com a task criada.

**PATCH /tasks/:id/complete — Body:**
```json
{ "completeDate": 1717201500000 }
```

**PATCH /tasks/:id/interrupt — Body:**
```json
{ "interruptDate": 1717201200000 }
```

**DELETE /tasks** — Retorna `204 No Content`.

---

## Erros comuns

| Código | Causa                                      |
|--------|--------------------------------------------|
| 400    | Payload inválido (tipos errados ou campos faltando) |
| 404    | Task não encontrada (id inexistente)       |
| 409    | Task com esse id já existe                 |
| 500    | Erro interno (verifique conexão com MySQL) |

---

## Scripts disponíveis

```bash
npm run dev           # Inicia em modo desenvolvimento (hot-reload)
npm run build         # Compila TypeScript
npm start             # Executa build compilado
npm run prisma:migrate  # Roda migrations
npm run prisma:studio   # Abre Prisma Studio (visualizador do banco)
```

---

## Estrutura do projeto

```
chronos-api/
├── prisma/
│   └── schema.prisma       # Modelos Settings e Task
├── src/
│   ├── lib/
│   │   └── prisma.ts       # Instância do PrismaClient
│   ├── routes/
│   │   ├── settings.routes.ts
│   │   └── tasks.routes.ts
│   ├── app.ts              # Express + middlewares + rotas
│   └── server.ts           # Ponto de entrada
├── .env.example
├── docker-compose.yml
├── Dockerfile
└── package.json
```
