# TODO — API TPS.AI

Tarefas da API alinhadas ao contexto de Terapia Ocupacional (processamento e integração sensorial).  
Ordem sugerida: banco → use cases e rotas → IA.

---

## Banco de dados (Prisma)

- [x] Ajustar schema: remover modelos de workout (WorkoutPlan, WorkoutDay, WorkoutExercise, WorkoutSession, WeekDay)
- [x] Ajustar User: remover campos de treino (weightInGrams, heightInCentimeters, age, bodyFatPercentage), manter auth
- [x] Adicionar modelo Patient (paciente/caso vinculado ao profissional)
- [x] Adicionar modelo Protocol (tipos de avaliação: SPM, SPM-P, EASI, etc.)
- [x] Adicionar modelo StructuredAssessment (avaliação estruturada: protocolo + itens/escores por paciente)
- [x] Adicionar modelo UnstructuredObservation (observações não estruturadas: texto de sessão/dinâmicas)
- [x] Adicionar modelo AiResponse (retorno da IA: hipóteses, atividades sugeridas, escalas sugeridas)
- [x] Rodar migração inicial (`bunx prisma migrate dev --name tps-ai-domain`)
- [ ] (Opcional) Seed de protocolos iniciais (SPM, SPM-P, EASI, Sensory Profile, etc.)

---

## Use cases e rotas (refatoração)

- [x] Remover ou arquivar use cases de workout (CreateWorkoutPlan, ListWorkoutPlans, GetWorkoutPlan, GetWorkoutDay, StartWorkoutSession, UpdateWorkoutSession, GetStats, GetHomeData, GetUserTrainData, UpsertUserTrainData)
- [x] Remover ou arquivar rotas de workout e stats/home que dependem de workout
- [x] Criar use cases e rotas para **Patient** (CRUD: criar, listar, obter, atualizar, inativar)
- [x] Criar use cases e rotas para **Protocol** (listar, obter; criação/edição pode ser admin/seed)
- [x] Criar use cases e rotas para **StructuredAssessment** (criar, listar por paciente, obter, atualizar)
- [x] Criar use cases e rotas para **UnstructuredObservation** (criar, listar por paciente, obter, atualizar)
- [x] Criar use case e rota para **AiResponse** (registrar resposta da IA; listar/obter por paciente). Geração com IA em etapa posterior.
- [x] Ajustar rota `/me` e dados do usuário logado (remover referências a workout/train data)
- [x] Atualizar Swagger/OpenAPI: título e descrição para "TPS.AI API"
- [x] Garantir que todas as rotas de domínio exijam autenticação e que Patient seja filtrado por userId (profissional dono)

---

## Integração IA

- [x] ~~Refatorar rota `/ai`~~ (rota antiga removida; nova rota POST /patients/:patientId/ai-responses/generate)
- [x] Definir novo system prompt para contexto TO: processamento sensorial, hipóteses, atividades, escalas
- [x] Implementar fluxo: receber patientId (e opcionalmente assessmentIds/observationIds) → buscar dados do paciente → montar contexto → chamar IA (generateObject) → salvar AiResponse e retornar
- [x] Retorno estruturado (Zod schema) com hipóteses, atividades e escalas para persistir em AiResponse
- [x] Tratar erros de IA (502 com mensagem amigável; detecção de rate limit/quota/API)
- [x] (Opcional) Rate limit por usuário no endpoint de geração (AI_GENERATE_RATE_LIMIT_PER_MINUTE, padrão 10; 0 = sem limite). Header Retry-After em 429.

---

## Autenticação e autorização

- [x] Manter better-auth; uso da API é para profissional (terapeuta) — ver `docs/AUTH.md`
- [x] Todas as rotas de Patient, Assessment, Observation, AiResponse validam que o recurso pertence ao user logado (use cases); helper `getSessionOr401` centraliza a exigência de sessão
- [ ] **(Futuro)** Clínica/instituição: multi-tenant por organização

---

## Documentação e ambiente

- [x] Atualizar README.md da API: descrição TPS.AI, variáveis de ambiente necessárias, como rodar migrations
- [x] Documentar no README os endpoints principais (pacientes, protocolos, avaliações, observações, análise IA)
- [x] Criar .env.example com todas as variáveis (incluindo GOOGLE_GENERATIVE_AI_API_KEY e opcional OPENAI_API_KEY)

---

## Testes e qualidade

- [x] Testes unitários para use cases críticos (CreatePatient, CreateAiResponse) com Prisma mockado
- [x] Testes de validação dos schemas Zod (patient, assessment, aiResponse) — entradas válidas e inválidas
- [x] Vitest configurado; scripts `test` e `test:watch` no package.json

---

_Atualizado conforme o planejamento do [README principal](../README.md)._
