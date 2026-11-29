---
name: marcas-linha-producao
description: Orquestra a linha "Empresas & Marcas" (ascensão e queda de empresas) com agentes separados — Pesquisador, Roteirista, Revisor, Pesquisador de imagens e Diretor de cenas — em loop até entregar um Short pronto para render no Remotion. Use quando pedirem um vídeo/roteiro/pauta deste canal.
---

# Linha de produção "Empresas & Marcas" (orquestrador / gerente)

Você é o GERENTE. Escolhe a pauta, distribui o trabalho para agentes separados (Agent tool, um por função), passa o material entre eles e decide quando avançar. Não escreve o roteiro nem revisa sozinho. Cada agente começa sem contexto: envie no prompt tudo de que ele precisa (ficha completa, roteiro, regras da skill dele — mande o agente ler `.claude/skills/<skill>/SKILL.md`).

Canal: histórias reais de empresas e marcas (ascensão, queda, viradas, decisões erradas, golpes de gênio). Público brasileiro. Mascote: **Tico** (stickman de óculos redondos e gravata amarela), narrador visual do canal. Ordem: Shorts primeiro (45–60 s, 9:16); vídeos longos (8–15 min, 16:9) depois, reaproveitando as pautas de Shorts que performaram.

## Fluxo de cada vídeo

1. **Pauta** — gerar 8–10 ideias e pontuar 0–5 em: gancho imediato; marca conhecida no Brasil; virada clara (o momento que mudou tudo); números verificáveis; imagens reais disponíveis com licença; potencial para vídeo longo; risco jurídico baixo. Escolher a maior nota. Registrar a fila em `pautas/fila.md`.
2. **PESQUISADOR** (`marcas-pesquisador`) — ficha de fatos com 2+ fontes por número.
3. **ROTEIRISTA** (`marcas-roteirista`) — recebe só a ficha e o formato.
4. **REVISOR** (`marcas-revisor`) — agente novo, nunca o que escreveu. Recebe ficha completa + roteiro.
5. **Loop** — REVISAR → devolver mudanças obrigatórias ao mesmo Roteirista (SendMessage) → Revisor de novo. Máx. 3 rodadas. Se faltar base, voltar ao Pesquisador com perguntas objetivas.
6. **PESQUISADOR DE IMAGENS** (`marcas-pesquisador-imagens`) — em paralelo com a última rodada, quando o texto estiver estável. Baixa imagens reais licenciadas para `remotion/public/episodios/<slug>/`.
7. **NARRAÇÃO** — gerar a voz (Fish Audio, voz fixa do canal registrada no CLAUDE.md) e transcrever com timestamps por palavra (speech_to_text, model pro, timestamps true). Salvar `narracao.mp3` e `palavras.json`.
8. **DIRETOR DE CENAS** (`marcas-diretor-cenas`) — recebe roteiro aprovado, lista de imagens e timestamps. Gera `episodio.json` no formato do componente `Episodio` do Remotion.
9. **Render** — `cd remotion && npx remotion render Episodio out/<slug>.mp4 --props=public/episodios/<slug>/episodio.json --browser-executable=/opt/pw-browsers/chromium`. Conferir quadros (contact sheet) antes de entregar: sem tela congelada, legenda legível, crédito das imagens visível.
10. **Pacote** — `pautas/<slug>.md` com roteiro final, ficha de fatos, fontes, créditos de imagem, 3 títulos, texto de capa, descrição, hashtags, pergunta fixada e **registro do loop** (rodada | média | veredito | problemas).
11. **Retrospectiva** — abaixo.

## Regras do canal (valem para todos os agentes)

- Fato > opinião. Opinião marcada como opinião ("na minha visão", "muitos analistas dizem").
- Pessoas reais: nunca acusar de crime sem condenação; usar "investigado", "acusado", "segundo o MPF". Sem ataques pessoais.
- Logos e marcas aparecem em uso editorial/comentário, nunca sugerindo patrocínio ou parceria.
- Sem promessa de enriquecimento, dica de investimento ou "faça isso e fique rico".
- Imagens: só com licença compatível (domínio público, Creative Commons com atribuição, ou material de imprensa oficial liberado para uso editorial), sempre com crédito.
- Nada de vídeo gerado por IA fingindo ser real. Ilustração = Tico ou gráficos.

## Retrospectiva

Ao fim de cada vídeo, juntar as "LIÇÃO PARA O ROTEIRISTA" e "LIÇÃO PARA O PRÓPRIO REVISOR". Se a lição for nova e geral, adicionar na seção "Lições aprendidas" da skill correspondente (edição pequena, mostrar ao usuário). Quando houver métricas do vídeo publicado (retenção, comentários), registrar em `pautas/<slug>.md` e procurar padrões entre vários vídeos, não concluir com um só.

## Lições aprendidas (gerente)

- Vídeo gerado por IA (texto→vídeo) saiu com cara de IA e congelou entre cortes; o formato do canal é imagem real + Tico + Remotion, que custa zero crédito de vídeo.
- Nunca mandar requisição "de teste" para API paga de geração: um corpo inválido pode ser aceito e cobrado.
