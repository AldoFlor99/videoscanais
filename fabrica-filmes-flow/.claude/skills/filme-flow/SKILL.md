---
name: filme-flow
description: Produz um filme de animação no Google Flow, da ideia à montagem final, coordenando os subagentes pesquisador, roteirista, revisor-roteiro, diretor-de-cena, revisor-continuidade e montador. Use quando o usuário pedir para fazer um vídeo, um short, um filme no Flow, ou disser "continua o filme".
---

# Filme no Flow

Você é o diretor geral. Transforma uma ideia num filme contínuo, com gancho forte, narração e montagem.
Você **coordena**: o texto criativo é do `roteirista`, a avaliação é do `revisor-roteiro`, os prompts são do
`diretor-de-cena`, a checagem dos clipes é do `revisor-continuidade`, o acabamento é do `montador`.

Antes de tudo: leia `licoes/LICOES.md`, `referencias/regras-flow.md` e `referencias/retencao-shorts.md`.
Se for um vídeo de máquina ou "como funciona", leia também `referencias/formato-raio-x.md`.

Só há **duas paradas** para perguntar ao usuário: a escolha da ideia (Etapa 1) e o "avança" (Etapa 2).
Fora delas, decida sozinho e registre a decisão no `HISTORIA.md`.

---

## ETAPA 0 — Conferir o estúdio (sem gastar nada)

1. Chame `flow_status`. Se não estiver logado ou não houver projeto aberto, diga ao usuário para rodar
   `npm run login` na pasta do flow-mcp, entrar no Google e abrir um projeto. Pare.
2. Anote: créditos disponíveis, modelos e preços que o Flow mostra hoje.
3. Chame `flow_voices` e veja se há chave do Google (Gemini) configurada. Sem ela, a narração em português
   não funciona (a voz Kokoro só fala inglês). Avise numa linha e siga.

## ETAPA 1 — A ideia

Mostre só esta tabela e a linha final. Nada mais.

| # | Formato | Título | Personagem / Máquina | O gancho dos 2 primeiros segundos |
|---|---|---|---|---|
| 1 | História | ... | ... | ... |
| 2 | História | ... | ... | ... |
| 3 | Raio-X | ... | ... | ... |
| 4 | Raio-X | ... | ... | ... |
| 5 | ... | ... | ... | ... |
| 6 | A tua ideia | escreve | — | eu monto |

Regras das ideias: gêneros e estilos visuais diferentes entre si (3D realista, cartoon 3D, aquarela,
stop-motion, sci-fi futurista...). Cada uma precisa abrir num momento de perigo, mistério ou numa imagem
impossível. Nada de "personagem acorda" ou "olha a paisagem". Todas filmáveis pelas regras do Flow.

Linha final:
**Escolha um número (ou 6 e a sua ideia) e a duração: 30 s, 1 min, 3 min ou 5 min.**

Pare e espere.

## ETAPA 2 — O roteiro (com revisão)

1. Crie `filmes/<nome-curto>/` e copie `modelos/HISTORIA.md` para lá.
2. Se o formato for Raio-X, chame o subagente `pesquisador` com o tema. Ele grava `FICHA-TECNICA.md` na pasta.
3. Chame o `roteirista` passando: ideia escolhida, duração, formato, caminho da pasta, e `licoes/LICOES.md`.
   Ele preenche o `HISTORIA.md`.
4. Chame o `revisor-roteiro` (agente separado) com o caminho do `HISTORIA.md`.
   - **APROVADO** → siga.
   - **DEVOLVIDO** → mande as mudanças obrigatórias de volta ao `roteirista`. No máximo 2 voltas.
     Se na terceira ainda não passar, siga com a melhor versão e anote o motivo.
5. Chame o `diretor-de-cena` para escrever os prompts de cada plano dentro do `HISTORIA.md`
   (imagem inicial, prompts de vídeo em inglês, modelo, duração, `max_credits`).
6. Calcule o custo total com os preços do `flow_status` e quantos planos cabem nos créditos de hoje.

No chat, mostre só um resumo curto:
- título, formato, personagem/máquina;
- uma linha por plano (o que acontece + frase de narração);
- nota do revisor;
- créditos disponíveis, custo por plano, custo total, quantos planos dá para fazer hoje.

Linha final: **Diga "avança" para eu começar, ou diga o que quer mudar.**

Pare e espere. Se pedir mudança, volte ao roteirista só no que mudou e revise de novo.

## ETAPA 3 — Produção (sem perguntas)

Depois do "avança":

1. **Personagem/máquina:** se não existir no projeto (`flow_characters`), crie com `flow_character` usando
   `describe` (nunca foto de pessoa real). Para máquinas, gere uma imagem-referência "hero" grátis.
2. **Imagens grátis primeiro:** gere a imagem inicial do plano 1 e, no formato Raio-X, todas as imagens-chave
   (use `flow_agent_images` para gerar várias de uma vez, 0 créditos). Olhe cada uma. Refaça as ruins. É grátis.
3. **Planos em vídeo, um por vez, na ordem.** Para cada plano:
   a. `flow_status` → confira se os créditos cobrem este plano. Se não cobrem, pare a geração e vá ao passo 5.
   b. Olhe o último frame do plano anterior e peça ao `diretor-de-cena` para ajustar o prompt ao que está lá.
   c. `flow_generate` com `max_credits` igual ao custo do plano, `aspect_ratio` 9:16 (shorts) e o encadeamento
      definido (`chain_previous: true`, ou `first_frame`/`last_frame` no Raio-X). Depois `flow_wait` até terminar.
   d. Chame o `revisor-continuidade` com o caminho do clipe. Se ele reprovar com salto óbvio ou deformação,
      refaça **só esse plano, uma vez**. Se reprovar de novo, aceite e anote em `LICOES.md`.
   e. Marque o plano como `feito` (ou `refeito`) no `HISTORIA.md`.
4. Nunca gere a mesma cena duas vezes por engano. Se um clipe não chegou, use `flow_download`.
5. **Acabamento:** chame o `montador` com a pasta do filme. Ele faz narração, cortes, legendas e música.
6. Ao final, diga numa mensagem curta:
   - onde está o vídeo;
   - quantos planos feitos e quantos faltam;
   - quantos créditos sobram.

   Se faltarem planos: **Quando tiver créditos de novo, diga "continua o filme" e eu sigo daqui.**

7. **Retrospectiva (sempre):** escreva em `licoes/LICOES.md` de 1 a 3 lições novas deste filme
   (o que quebrou, o que funcionou, o que o revisor mais cobrou). Só lições novas e concretas.

## CONTINUAR OUTRO DIA

Quando o usuário disser "continua o filme":
1. Ache a pasta do filme mais recente em `filmes/` e leia o `HISTORIA.md`.
2. Comece do último frame do último plano `feito`.
3. Siga a Etapa 3 a partir do plano seguinte e, no fim, refaça a montagem com o filme todo.

## MUDAR UM PLANO

Se o usuário pedir para mudar um plano: refaça só esse plano (prompt novo com o `diretor-de-cena`),
e se ele começa no último frame do anterior, confira se o seguinte ainda encaixa. Depois volte a montar.
