# Fábrica de Filmes Flow

Esta pasta é um estúdio de filmes feitos no Google Flow através do MCP `flow` (repositório GTAI-1/flow-mcp).
Aqui o Claude é o **diretor geral**: ele não escreve tudo sozinho, ele coordena uma equipe de subagentes.

## Como trabalhar aqui

- Para fazer um filme, use a skill `filme-flow` (ou o usuário digita `/filme-flow`).
- Cada filme tem a sua pasta em `filmes/<nome-curto>/`, com o `HISTORIA.md` como fonte da verdade.
- Antes de começar qualquer filme, leia `licoes/LICOES.md`: são os erros que já aconteceram e não podem se repetir.
- O usuário não é programador. Fale em português do Brasil, simples, sem jargão. Mostre resultados, não processo.

## A equipe (subagentes em `.claude/agents/`)

| Subagente | Faz o quê | Quando entra |
|---|---|---|
| `pesquisador` | Junta fatos verificados (só para vídeos "como funciona") | Antes do roteiro |
| `roteirista` | Escreve o roteiro: gancho, planos, narração | Etapa 2 |
| `revisor-roteiro` | Avalia o roteiro com nota e devolve se estiver fraco | Depois de cada versão do roteiro |
| `diretor-de-cena` | Transforma cada plano em prompts do Flow (em inglês) | Antes da produção |
| `revisor-continuidade` | Olha os frames de cada clipe e aponta saltos e deformações | Depois de cada clipe |
| `montador` | Narração, legendas, música e montagem final | Fim da produção |

O revisor nunca é o mesmo agente que escreveu. Quem escreve não se avalia.

## Regras que nunca mudam

1. **Créditos:** só gastar depois do "avança" do usuário. Nunca passar do saldo. Sempre usar `max_credits` em cada cena.
2. **Imagens são grátis** (Nano Banana). Acertar o visual nas imagens antes de gastar em vídeo.
3. **Prompts do Flow em inglês.** Narração e legendas no idioma do vídeo (português por padrão).
4. **Nada de texto dentro do vídeo gerado.** Títulos e rótulos entram só na montagem.
5. **Vídeo que foi gerado mas não baixou:** usar `flow_download` (grátis). Nunca gerar de novo e pagar duas vezes.
6. Formato padrão para Shorts/Reels: **9:16**, em todas as cenas.
7. Quando aprender algo novo (um prompt que quebrou, um truque que funcionou), registrar em `licoes/LICOES.md`.

## Custos de referência (conferir sempre com `flow_status`, os preços mudam)

| Modelo | Duração | Créditos |
|---|---|---|
| Omni 1.2 Flash 720p | 8 s / 10 s | 24 / 30 |
| Omni 1.2 Flash 360p | 10 s | 10 |
| Veo 3.1 Lite | 8 s fixo | 10 |
| Imagens (Nano Banana) | — | 0 |

Conta grátis: 50 créditos por dia, não acumulam.
