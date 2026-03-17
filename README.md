# TPS.AI API

API para apoio à **Terapia Ocupacional** — processamento e integração sensorial. Permite que profissionais (terapeutas) cadastrem pacientes, avaliações estruturadas e observações não estruturadas, e obtenham sugestões de hipóteses, atividades e escalas via IA.

**Stack:** Fastify, Prisma, PostgreSQL, better-auth, Vercel AI SDK (Google Gemini).

---

## Pré-requisitos

- [Bun](https://bun.sh) ou Node.js
- PostgreSQL (ou use Docker Compose, se disponível)

---

## Instalação

```bash
bun install
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto. Use o `.env.example` como referência:

```bash
cp .env.example .env
# Edite .env com seus valores
```

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `PORT` | Não (padrão: 8080) | Porta do servidor |
| `DATABASE_URL` | Sim | URL PostgreSQL (`postgresql://user:pass@host:port/dbname`) |
| `BETTER_AUTH_SECRET` | Sim | Segredo para sessões (gerar string aleatória longa) |
| `API_BASE_URL` | Não (padrão: http://localhost:8080) | URL base da API (usada pelo better-auth e docs) |
| `WEB_APP_BASE_URL` | Sim | URL do frontend (CORS e cookies) |
| `GOOGLE_CLIENT_ID` | Sim | OAuth Google (login do profissional) |
| `GOOGLE_CLIENT_SECRET` | Sim | OAuth Google |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Sim | Chave da API Google Generative AI (Gemini) para geração de análise |
| `OPENAI_API_KEY` | Não | Opcional, para uso futuro com OpenAI |
| `NODE_ENV` | Não (padrão: development) | `development` \| `production` \| `test` |
| `AI_GENERATE_RATE_LIMIT_PER_MINUTE` | Não (padrão: 10) | Limite de gerações de análise por usuário por minuto; `0` = sem limite |

---

## Migrations (Prisma)

Após configurar o `DATABASE_URL`:

```bash
bunx prisma migrate dev
```

Para criar uma nova migração após alterar o schema:

```bash
bunx prisma migrate dev --name nome_da_alteracao
```

Status das migrações:

```bash
bunx prisma migrate status
```

---

## Scripts

| Comando | Descrição |
|---------|------------|
| `bun run dev` | Desenvolvimento com hot reload (tsx) |
| `bun run build` | Gera Prisma Client e compila TypeScript |
| `bun run start` | Roda a build em produção (`dist/index.js`) |
| `bun run test` | Roda os testes (Vitest) |
| `bun run test:watch` | Roda os testes em modo watch |

---

## Documentação da API

Com o servidor rodando:

- **Swagger / Scalar:** [http://localhost:8080/docs](http://localhost:8080/docs) (ajuste a porta se usar outra)
- **OpenAPI JSON:** `GET /swagger.json`
- **Auth (better-auth):** documentação exposta em `/docs` (slug `auth-api`)

---

## Endpoints principais

Todos os endpoints de domínio exigem **autenticação** (sessão better-auth). Em caso de não autorizado: **401** com `{ "error": "Não autorizado", "code": "UNAUTHORIZED" }`.

| Recurso | Método | Caminho | Descrição |
|---------|--------|---------|-----------|
| **Me** | GET | `/me` | Dados do profissional logado |
| **Pacientes** | GET | `/patients` | Lista pacientes do usuário |
| | POST | `/patients` | Cria paciente |
| | GET | `/patients/:patientId` | Obtém paciente |
| | PATCH | `/patients/:patientId` | Atualiza paciente |
| **Protocolos** | GET | `/protocols` | Lista protocolos (tipos de avaliação) |
| | GET | `/protocols/:protocolId` | Obtém protocolo |
| **Avaliações estruturadas** | GET | `/patients/:patientId/assessments` | Lista avaliações do paciente |
| | POST | `/patients/:patientId/assessments` | Cria avaliação (protocolId, payload, assessedAt) |
| | GET | `/patients/:patientId/assessments/:assessmentId` | Obtém avaliação |
| | PATCH | `/patients/:patientId/assessments/:assessmentId` | Atualiza avaliação |
| **Observações não estruturadas** | GET | `/patients/:patientId/observations` | Lista observações do paciente |
| | POST | `/patients/:patientId/observations` | Cria observação (content, observedAt, tags?) |
| | GET | `/patients/:patientId/observations/:observationId` | Obtém observação |
| | PATCH | `/patients/:patientId/observations/:observationId` | Atualiza observação |
| **Análise IA** | POST | `/patients/:patientId/ai-responses/generate` | Gera análise (hipóteses, atividades, escalas) com IA; body opcional: `{ assessmentIds?, observationIds? }` |
| | GET | `/patients/:patientId/ai-responses` | Lista respostas da IA do paciente |
| | GET | `/patients/:patientId/ai-responses/:aiResponseId` | Obtém resposta da IA |
| | POST | `/patients/:patientId/ai-responses` | Registra resposta manualmente (hypotheses, activitiesJson?, scalesJson?, inputSummary?) |

Recursos (pacientes, avaliações, observações, respostas IA) são **vinculados ao usuário logado**; tentativa de acessar recurso de outro usuário retorna **404**. Ver `docs/AUTH.md` para detalhes.

---

## Estrutura do projeto

```
src/
  __tests__/    # Testes (schemas Zod, use cases com Prisma mockado)
  lib/          # auth, authHelpers, db, env, rateLimit
  routes/       # me, patients, protocols, assessments, observations, ai-responses
  schemas/      # Zod (patient, protocol, assessment, observation, aiResponse)
  usecases/     # Por domínio: patient, protocol, assessment, observation, ai
  errors/
  index.ts
prisma/
  schema.prisma
  migrations/
docs/
  AUTH.md       # Autenticação e autorização
vitest.config.ts
```

---

## Referências

- [README principal do TPS.AI](../README.md) — planejamento do produto
- [docs/AUTH.md](docs/AUTH.md) — autenticação e autorização
- [../docs/API-PARA-FRONTEND.md](../docs/API-PARA-FRONTEND.md) — guia para o front-end consumir a API
- [TODO.md](TODO.md) — tarefas da API
