# Plano — próximo nível de motion (a partir do curso "motion design studio com Opus 5.5")

Base aprovada: `videos/varig-short-v6.mp4`. Nada aqui foi implementado ainda.

## O que já temos do curso
- **Motor determinístico (seek(t))**: o Remotion já é isso — cada quadro é função do tempo. Seguimos na "rota B" (Remotion), que o curso recomenda para séries com templates.
- **Ciclo de autocrítica**: já olho folhas de contato antes de entregar. Falta formalizar notas e log.
- **Som sintetizado**: whoosh/plim/tum/pop/dinheiro já gerados em código.

## O que entra (instalado nesta sessão)
- Skills oficiais do Remotion em `.claude/skills/remotion-*` (best-practices, captions, elements, markup, maps, render...).
- Kit do curso em `motion-studio/` (guia, regras, `lib/motion.js`, `beats.py`, render seek(t)). Molas copiadas para `remotion/src/molas.js`.
- Skill `motion-shorts` (sua conta) disponível para vídeos 100% motion.

## Mudanças propostas, por prioridade

### 1. Texto cinético (pedido principal)
- Legendas: cada palavra entra com mola (cai de cima / escala / desliza), palavra-chave ganha **marca-texto que se desenha por trás** e leve "punch" na batida.
- Números: **roleta** (dígitos girando como placar) em vez de contagem simples.
- Títulos de cena grandes (2–4 palavras) em **tipografia cinética**: letras entrando em cascata, pesos diferentes, uma palavra gigante ocupando a tela por 0,5 s nos momentos fortes.
- Avaliar estilos prontos de legenda das **Remotion Elements** (biblioteca de componentes) antes de escrever do zero.

### 2. Movimento "caro" (molas do curso)
- Trocar `interpolate` lineares por `spring`/`track()` de forma fechada (perfis: rápido, padrão, pesado, brincalhão-Tico).
- **Remover o clarão branco dos cortes** (causa provável da piscada) → transições: empurrar, máscara em círculo, zoom que atravessa um objeto, "chicote" de câmera com motion blur.
- Motion blur nos movimentos rápidos (subquadros, como no curso).

### 3. Fotos e cenário
- Zoom focado em detalhe da foto (recorta e amplia).
- Paralaxe 2.5D (frente e fundo em velocidades diferentes).
- Fundos mais suaves (pendente do seu retorno).

### 4. Tico mais imersivo
- Biblioteca de ações por tema: entrar/sair andando, empurrar objetos, escalar pilha, dirigir, segurar placa com o número.
- Molas "brincalhonas" (com overshoot) só no Tico.

### 5. Som na batida
- Trilha leve sintetizada (ou royalty-free) abaixo da voz, com `beats.py` medindo a grade; cortes e pops caindo nas batidas. Mix final em -14 LUFS.

### 6. Processo (portões do curso)
1. `docs/style_guide.md` + `docs/shotlist.md` (cada plano: tempo, câmera, texto, efeito, som) → **seu OK**.
2. Stills de cada plano → folha de contato → notas 1–10 (gancho, leitura a 360 px, movimento, variedade, composição, sincronia) → corrigir os 3 piores → repetir até tudo ≥ 8. Log em `docs/review_log.md`.
3. Só então o render completo.
- O Diretor de cenas passa a seguir esse portão; o Revisor ganha a rubrica visual.

## Pontos de atenção
- **Licença do Remotion**: grátis para pessoa física e empresas com até 3 funcionários; acima disso exige licença paga (ver skill `remotion-license`).
- Render a 60 fps dobra o tempo de render; proposta: 30 fps + motion blur nos movimentos rápidos.
- Não instalei o plugin `claude-animation` (comando de plugin do Claude Code não roda nesta sessão na nuvem) nem o HyperFrames (redundante com o Remotion).

## Próximo passo
Você traz as referências visuais (prints/vídeos). Eu extraio quadros, escrevo o `style_guide.md` e um protótipo de 10 s só de texto cinético para você aprovar o estilo antes do próximo vídeo.
