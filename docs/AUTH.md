# Autenticação e autorização — TPS.AI API

## Visão geral

- A API usa **[better-auth](https://www.better-auth.com/)** para autenticação (sessão, login social).
- O uso é voltado a **profissionais** (terapeutas ocupacionais). Qualquer usuário autenticado é tratado como profissional; não há roles distintos na primeira versão.
- Todas as rotas de domínio (pacientes, protocolos, avaliações, observações, respostas da IA) **exigem autenticação**. Recursos são sempre **vinculados ao usuário logado**.

---

## Autenticação

- **Sessão:** better-auth gerencia sessão (cookie, etc.). O frontend envia as credenciais (cookie ou token) em cada requisição.
- **Rotas protegidas:** Em todas as rotas que precisam de usuário logado, usamos o helper `getSessionOr401(request, reply)` (`src/lib/authHelpers.ts`). Se não houver sessão válida, a API responde **401 Unauthorized** com `{ error: "Não autorizado", code: "UNAUTHORIZED" }`.
- **Rotas públicas:** Apenas a rota de health check (`GET /`) e as rotas do better-auth (`/api/auth/`*) são públicas.

---

## Autorização (propriedade dos recursos)

- **Pacientes:** Cada paciente pertence a um único usuário (`Patient.userId`). Listagens e operações usam `userId` do usuário logado.
- **Avaliações estruturadas, observações não estruturadas e respostas da IA:** São sempre acessadas via `patientId`. Os use cases verificam que o paciente pertence ao usuário logado (ex.: `findFirst({ where: { patientId, patient: { userId } } })`). Se não pertencer, retornam **404** (para não revelar existência de dados de outros usuários).
- **Protocolos:** São catálogo global (não pertencem a um usuário). Qualquer usuário autenticado pode listar e obter protocolos.

Resumo: **toda operação que envolve paciente, avaliação, observação ou resposta da IA valida que o recurso pertence ao profissional logado.**

---

## Implementação


| O quê                                     | Onde                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| Obter sessão ou retornar 401              | `src/lib/authHelpers.ts` → `getSessionOr401()`                         |
| Configuração do better-auth               | `src/lib/auth.ts`                                                      |
| Validação de propriedade (patient.userId) | Use cases em `src/usecases/patient`, `assessment`, `observation`, `ai` |


---

## Futuro (multi-tenant)

- **Clínica/instituição:** Uma evolução possível é introduzir organização (clínica) e vincular usuários e pacientes à organização, com regras de acesso por papel (ex.: admin da clínica, profissional). Isso exigiria alteração no schema (ex.: `Organization`, `User.organizationId`) e nas regras de listagem e acesso.

