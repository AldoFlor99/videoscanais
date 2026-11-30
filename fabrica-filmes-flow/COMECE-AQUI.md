# Comece aqui — passo a passo

Este kit transforma o Claude Code num estúdio com equipe: roteirista, revisor, diretor de cena,
continuísta e montador. Ele usa o Google Flow pelo flow-mcp, que roda **no seu computador** (Mac ou Windows).
Não funciona em celular nem na nuvem, porque ele controla uma janela do Chrome na sua máquina.

---

## Passo 1 — Instalar o flow-mcp (uma vez só)

Abra o Claude Code no computador e cole isto:

> Instale o Flow MCP de https://github.com/GTAI-1/flow-mcp para mim. Instale o que faltar
> (Node.js 22 ou mais novo, Google Chrome, FFmpeg e whisper.cpp), coloque na minha pasta pessoal
> (não em Desktop, Documentos ou Downloads), faça o build, conecte ao Claude Code com
> `claude mcp add --scope user flow -- node <caminho>/dist/index.js` e depois rode `npm run login`.

Ele vai pedir permissão a cada passo: diga sim.

**Só você pode fazer:**
- digitar a senha do computador, se ele pedir;
- entrar na sua conta Google na janela do Chrome que abrir, abrir (ou criar) um projeto no Flow
  e **deixar essa janela aberta**.

## Passo 2 — Chave grátis para narração em português

A voz que já vem no flow-mcp (Kokoro) só fala inglês. Para narrar em português:
1. Entre em https://aistudio.google.com/apikey e crie uma chave grátis.
2. No navegador, abra http://127.0.0.1:8787 (o painel Flow Studio, abre enquanto o Claude Code está aberto).
3. Aba **Voice** → campo **Google AI Studio key** → cole → **Save key**.

Nunca cole essa chave no chat.

## Passo 3 — Colocar este kit no lugar

1. Descompacte o `fabrica-filmes-flow.zip` na sua pasta pessoal
   (ex.: `/Users/seunome/fabrica-filmes-flow` ou `C:\Users\seunome\fabrica-filmes-flow`).
2. Abra o Claude Code **dentro dessa pasta** (no terminal: `cd ~/fabrica-filmes-flow` e depois `claude`;
   ou no app, escolha essa pasta).
3. Feche e abra o Claude Code uma vez, para ele ler as skills e os subagentes novos.

## Passo 4 — Testar sem gastar nada

Digite:
> Confira minha sessão do Flow.

Ele deve responder com o seu plano e os créditos. Depois:
> /agents

Devem aparecer os 6 subagentes: pesquisador, roteirista, revisor-roteiro, diretor-de-cena,
revisor-continuidade, montador.

## Passo 5 — Primeiro short

Digite:
> /filme-flow

Ele mostra 6 ideias. Para o primeiro teste, escolha uma e **30 s**. Ele escreve o roteiro, passa no
revisor e mostra o resumo com o custo. Só gasta créditos depois que você disser **"avança"**.

---

## Quanto custa (preços de novembro de 2026, ele confere antes de cada filme)

A conta grátis dá **50 créditos por dia**, que não acumulam. Imagens são grátis.

| Duração | Planos de 8 s no Veo 3.1 Lite (10 cada) | Planos de 10 s no Omni 1.2 Flash 720p (30 cada) |
|---|---|---|
| 30 s | 4 planos = 40 créditos (1 dia) | 3 planos = 90 créditos (2 dias) |
| 1 min | 8 planos = 80 (2 dias) | 6 planos = 180 (4 dias) |
| 3 min | 23 planos = 230 (5 dias) | 18 planos = 540 (11 dias) |
| 5 min | 38 planos = 380 (8 dias) | 30 planos = 900 (18 dias) |

**Sugestão para o primeiro teste:** fazer o mesmo plano nos dois modelos e comparar a qualidade.
Se o Veo 3.1 Lite segurar bem a personagem, ele faz o filme sair 3 vezes mais barato.
Vídeos de 3 e 5 minutos ficam viáveis com um plano pago do Google AI (mais créditos por dia)
ou produzindo aos poucos com "continua o filme".

---

## Comandos do dia a dia

| Você diz | Ele faz |
|---|---|
| `/filme-flow` | Começa um filme novo |
| "avança" | Começa a gastar créditos e produzir |
| "continua o filme" | Segue de onde parou, outro dia |
| "refaz o plano 3 com ..." | Refaz só esse plano e monta de novo |
| "confira minha sessão do Flow" | Mostra créditos e se está logado |

## Se algo der errado

| O que aparece | O que fazer |
|---|---|
| "Not signed in" ou "no project open" | Na pasta do flow-mcp, rode `npm run login`, entre, abra um projeto, deixe a janela aberta |
| Tudo dá tempo esgotado | A janela do Chrome do Flow fechou ou o computador dormiu. Rode `npm run login` de novo |
| O vídeo foi gerado mas o arquivo não chegou | Peça: "baixa de novo do Flow". É grátis. Nunca gere de novo |
| Mac: `EPERM: operation not permitted` | A pasta do flow-mcp está em Desktop/Documentos/Downloads. Mova para a pasta pessoal |
| Os subagentes não aparecem | Confira se abriu o Claude Code **dentro** da pasta `fabrica-filmes-flow` e reinicie |

**Aviso do próprio flow-mcp:** ele automatiza a página do Flow. Pode parar de funcionar se o Google mudar a
página, e uso automatizado pode ir contra os termos do Google. Use na sua conta, por sua conta e risco.
