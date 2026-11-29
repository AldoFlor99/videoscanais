# Guia: estúdio de motion design com Claude Opus 5.5 (versão para Shorts)

Resumo e adaptação, em português, do curso "How to build motion design studio with Opus 5.5"
de Movez (@0xMovez, X, 27/09/2026). Ajustado para vídeos verticais de YouTube Shorts.

> Ideia central: o prompt é só 10% do vídeo. Os outros 90% são o "estúdio" em volta dele:
> referência, motor de render, som medido e um ciclo em que o Claude olha os próprios quadros.

---

## Parte 1 · O que realmente acontece

### 01. O modelo escreve um programa, não um vídeo
O Opus não gera MP4. Ele escreve um programa com uma função `seek(t)` que desenha o quadro exato
de qualquer instante. Um navegador invisível (Playwright) chama essa função quadro a quadro, tira
um print de cada um, e o ffmpeg junta tudo num vídeo.

Como nada depende de relógio, o resultado é idêntico toda vez. Mudar algo é editar uma linha e
renderizar de novo.

Por padrão o Opus escolhe a "rota A": um único `index.html`, sem dependências, Playwright + ffmpeg.
Se quiser Remotion ou HyperFrames, peça explicitamente.

### 02. Montar o estúdio (uns 10 minutos)
O chat comum escreve a animação, mas só o **Claude Code** (ou um agente com terminal) consegue
renderizar, ouvir e olhar os próprios quadros. Esse ciclo de retorno é a diferença entre o vídeo
"meia-boca" e o viral.

```bash
# 1. Programas base: Node 22+, ffmpeg, Python
brew install node ffmpeg python          # Mac. No Linux/Windows WSL: apt install
pip install numpy librosa soundfile

# 2. Pasta do projeto e navegador invisível
mkdir motion-studio && cd motion-studio && npm init -y
npm i -D playwright && npx playwright install chromium

# 3. (Opcional) skills de framework
npx skills add remotion-dev/skills
npx skills add heygen-com/hyperframes

# 4. (Opcional) visual desenhado à mão
claude plugin marketplace add buildwithhanif/claude-animation-skill
claude plugin install claude-animation@claude-animation-skill

# 5. Abrir o Claude Code no Opus 5.5
claude --model claude-opus-5-5
#   depois: /model  → Opus 5.5, esforço xhigh (vídeo novo) ou max (peça principal)
```

Depois, coloque o arquivo **CLAUDE.md** (que veio junto com este guia) na raiz da pasta.

---

## Parte 2 · Escrever como diretor

### 03. O prompt de uma linha (o "showreel")
O prompt que mais viralizou pede um vídeo curto de motion "como se fosse o showreel de um
motion designer para o currículo", com "vá com tudo" no final. Funciona porque:
- "showreel" define um gênero que o modelo já conhece (cortes rápidos, técnica nova a cada plano);
- o próprio modelo vira o assunto, então não há conteúdo para errar;
- 15 segundos cabem numa passada só;
- "vá com tudo" funciona como multiplicador de esforço.

**Problema:** todo mundo usou o mesmo prompt, e os vídeos ficaram parecidos. Use só para testar
se o seu estúdio está funcionando.

Variações úteis para Shorts:
```text
Faça um vídeo vertical 9:16 de 30 segundos de motion graphics contando a história de [TEMA],
do começo até hoje. Energia de showreel, mas com narrativa. Me surpreenda no storyboard.

Faça um vídeo vertical de 15 segundos de motion graphics. Evite molduras e textos nos cantos,
que são a marca registrada de vídeo feito por IA.
```

### 04. Marca: apontar o vídeo para um produto
Três linhas a mais fazem a diferença: o link do produto, "use prints, logo e assets reais" e
"precisa ter música". O Opus entra no site e coleta tudo sozinho.

Dica: mantenha **uma sessão por marca/canal**. O segundo vídeo sai bem mais rápido porque o motor,
o sintetizador de som e o export já existem.

```text
Faça um vídeo vertical 1080x1920 de 20 segundos para [PRODUTO] ([URL]), com energia de showreel.

Assets
- Visite o site. Use prints reais (Playwright), logo real, cores e fontes reais.
  Salve tudo em ./assets e me liste o que achou antes de animar.
- Nunca redesenhe a interface do produto de imaginação. Recorte e anime a real.

História (uma batida cada, 2 a 4 segundos)
1. Gancho: o problema em 5 palavras de texto cinético enorme.
2. O produto aparece, a interface se monta peça por peça.
3. Três recursos, cada um com um cursor fazendo uma ação real.
4. Um número que prova que funciona: [MÉTRICA].
5. Logo + [CHAMADA PARA AÇÃO].

Som: música original a 120 BPM sintetizada em código, cliques e whooshes na batida.
Antes do render completo, me mostre uma folha de contato com um quadro por batida.
```

Voz com personagem: coloque a chave no `.env` e escreva "a chave do ElevenLabs está em
ELEVENLABS_API_KEY no .env". Nunca cole chave real num prompt.

### 05. Referência: nomeie um estilo, entregue um quadro
Sem referência, o Opus cai no padrão (texto centralizado, degradê, tudo em fade).
**Nomear um estilo funciona melhor do que descrever.** E uma referência dá ritmo, tipografia e
transições para copiar.

- **Um quadro:** print de um vídeo que você ama; diga o que pegar (paleta, tipo, granulado) e o que não pegar (o assunto).
- **Um vídeo:** entregue o arquivo e peça para extrair quadros com ffmpeg e descrever o ritmo plano a plano antes de programar.
- **Uma biblioteca:** pasta com suas imagens/vídeos antigos. Peça um `style_guide.md` primeiro. Ninguém consegue copiar isso.

```text
Referência: ./refs/video.mp4

1. Extraia um quadro a cada 0,5 s com ffmpeg e estude.
2. Escreva ./docs/style_guide.md: paleta (hex), fontes (família, peso, espaçamento), duração
   dos planos, tipos de transição, movimentos de câmera, textura, como o texto entra e sai.
3. Escreva ./docs/shotlist.md para um Short de [DURAÇÃO]s sobre [ASSUNTO] NESSE estilo.
   Copie a gramática da referência, nunca o conteúdo, logos ou personagens.
4. Me mostre os dois arquivos e espere meu OK antes de programar.
```

Quando der referência, deixe o modelo escolher a técnica. Especifique o visual e as restrições,
não a biblioteca.

### 06. Especificação: lista de estados, não "vibe"
Os prompts mais salvos usavam uma estrutura em blocos: o que perguntar, direção, lista de estados
batida por batida, regras de construção e armadilhas.

Conceito "uma forma, sem corte": um único elemento muda de tamanho, cantos e cor de estado em
estado (botão → carregando → player → gráfico...), um cursor provoca cada mudança, e o último
quadro é igual ao primeiro, então o vídeo vira loop perfeito (ótimo para Shorts, que repetem).

```text
<entradas>
Me pergunte: o tema, 8 a 12 estados que contam a história, os dados reais de cada estado,
cores + fontes + uma cor de destaque, uma música perto de 120 BPM.
</entradas>

<direcao>
Um único elemento que nunca corta; cada estado é ele mudando de tamanho, cantos e cor.
Fundo neutro, uma cor de destaque. Molas com no máximo um leve overshoot.
Proibido: easing saltitante, brilho, degradê em interface, partículas, tempo morto.
</direcao>

<estrutura>
120 BPM, 8 compassos, algo acontece em toda batida.
[estado 1] → [estado 2] → ... → [volta ao estado 1]
</estrutura>

<construcao>
1. Um HTML, um canvas, window.seek(t). Sem transições CSS, timers ou estado guardado.
2. Molas de forma fechada; valor com vários alvos = soma de uma mola por mudança.
3. Texto dentro de um elemento que muda entra depois da mudança começar e sai antes da próxima.
4. Grade de batidas medida da música. Começar num tempo forte.
5. Render a 60 fps com 4 subquadros por quadro, misturados para dar motion blur.
</construcao>

<armadilhas>
Nunca usar will-change em algo que a câmera escala (texto borrado).
O último quadro deve ser igual ao primeiro, incluindo posição do cursor.
</armadilhas>

<inicio>
Pergunte as entradas e me mostre a lista de estados na grade de batidas antes de programar.
</inicio>
```

---

## Parte 3 · O motor

### 07. O renderizador seek(t)
Dois arquivos: a página desenha qualquer instante quando pedido, e o render percorre o tempo e
manda os quadros para o ffmpeg. Os modelos prontos acompanham este guia:

```
motion-studio/
├── CLAUDE.md
├── index.html      ← o vídeo (window.seek)
├── render.mjs      ← o renderizador (sobe um servidor local sozinho)
├── beats.py        ← mede a música
└── lib/motion.js   ← molas e utilidades
```

Para ver a prévia ao vivo no navegador: `npx serve .` e abra o endereço que aparecer.
Para renderizar: `node render.mjs --dur 15`.

Rota B (framework), se preferir:
- **Remotion** (React): melhor para séries, templates e vídeos com dados. `npx create-video@latest`.
- **HyperFrames** (HTML + GSAP): melhor se você pensa em páginas web. `npx hyperframes init`.

### 08. Molas: movimento com cara de caro
Movimento barato vai de A para B numa curva fixa. Movimento caro tem massa: acelera, passa um
pouquinho e assenta.

O truque que quase ninguém usa: quando um valor muda de alvo várias vezes, **não reinicie a mola**.
Some uma mola por mudança, cada uma começando no seu tempo. Fica contínuo e ainda dá para
renderizar o quadro 812 sem simular os 811 anteriores. (Função `track()` em `templates/motion.js`.)

Prompt de refatoração que funciona numa passada só:
```text
Troque toda curva de easing por molas de forma fechada de lib/motion.js. Leve overshoot em
interface, nenhum em texto. Qualquer valor com mais de um alvo usa track().
```

Perfis: rápido (botões, bordas), padrão (cartões, câmera), pesado (texto grande, logo, 3D),
brincalhão (mascotes, stickers, com overshoot visível).

### 09. Som no ritmo
Dois caminhos: se você tem a música, **meça** (`beats.py`). Se não tem, **sintetize** na mesma
linha do tempo da imagem. O som é onde "vídeo de IA" começa a parecer filme.

---

## Parte 4 · De um clipe para um estúdio

### 10. O briefing de diretor (vídeos longos ou produção "durante a noite")
Os vídeos mais impressionantes vieram de briefings de 9.500 a 19.000 caracteres. Eles não
descrevem um vídeo, eles contratam uma equipe. Esqueleto:

1. **O filme em uma linha** (logline + o que o espectador deve sentir).
2. **Referências** (vídeo, música, imagens, repositório) e o que manter/empurrar.
3. **Ferramentas e chaves** (skills, APIs, orçamento: "gaste com economia").
4. **Bíblia do personagem** (proporções, paleta, expressões, identidade fixa).
5. **Roteiro de batidas** com tempos, um impacto visual a cada 3-5 s, gancho nos 2 primeiros.
6. **Texto na tela** (quando fica gigante, quando fica como legenda).
7. **Portões de trabalho:** plano → rig → stills → animatic → passada completa → polimento → som → render.
8. **Ciclo de crítica** até todas as notas ≥ 8.
9. **Entregáveis:** MP4 final, teste de loop, capa, folha de contato, código limpo com README.

Dica: peça para dividir por capítulos entre **subagentes**, e que o Claude escreva antes um
`docs/ANIMATION_GUIDE.md` para todos programarem no mesmo estilo.

Técnica "gerar e decalcar": um modelo de vídeo gera os planos base (movimento e física), e o Opus
redesenha tudo em JavaScript por cima. O espectador só vê a camada desenhada em código, que fica
consistente e é sua.

```text
Você é diretor, animador, sonoplasta e engenheiro de render de um Short de [DURAÇÃO] feito em
código. Trate como produção em várias sessões. Não corra para o render final.

## O filme em uma linha
[LOGLINE]

## Referências e entradas
- ./refs/ : [vídeo / quadros / biblioteca]. Pegue a gramática, nunca o conteúdo.
- ./audio/trilha.wav : use sem alterar. Meça as batidas com beats.py primeiro.
- Skills disponíveis: [...]. APIs no .env: [...]. Orçamento: [R$ X]. Seja econômico.

## Visual
[3 a 5 linhas: paleta, tipo, textura, câmera. Visuais proibidos.]

## Roteiro de batidas
0:00-0:02 gancho: [a imagem mais marcante]
0:02-0:10 [ato 1]
... um impacto visual novo a cada 3-5 s
[FIM] o último quadro prepara o primeiro (loop)

## Fluxo com portões
1. docs/style_guide.md e docs/shotlist.md (cada plano: quadros, câmera, texto, efeitos). Me mostre.
2. Stills de cada plano. Folha de contato. Crítica.
3. Animatic em 540x960 com áudio provisório. Acertar o ritmo antes de polir.
4. Animação completa, polimento, som, render final.

## Ciclo de crítica (cada plano, pelo menos 3 rodadas)
Notas 1-10: gancho, leitura a 360 px, movimento, composição, profundidade, sincronia, acabamento.
Registre notas e os 3 maiores problemas em docs/review_log.md. Corrija. Repita até tudo ≥ 8.

## Entregáveis
out/final.mp4 · out/loop_check.mp4 · out/poster.png · out/contact.png · README.md
```

### 11. Crítica: fazer o Opus assistir aos próprios quadros
O Opus 5.5 lê imagens. Então ele pode olhar o que renderizou. Esse hábito separa os vídeos virais
dos "ficou meio fraco". Um dos curtas mais bonitos levou 163 chamadas e quase 7 horas:
**iterar é o método, não um fracasso.**

```bash
# Folha de contato: 2 quadros por segundo, 6 por linha (vertical)
ffmpeg -i out/final.mp4 -vf "fps=2,scale=180:-1,tile=6x5" -frames:v 1 out/contact.png

# Tira: 12 quadros seguidos perto de uma ação rápida aos 4,2 s
ffmpeg -ss 4.1 -i out/final.mp4 -vf "scale=240:-1,tile=12x1" -frames:v 1 out/strip.png

# Teste de celular: como lê com 360 px de largura
ffmpeg -i out/final.mp4 -vf "fps=1,scale=360:-1,tile=5x3" -frames:v 1 out/phone.png

# Teste de loop: toca duas vezes seguidas para ver a emenda
ffmpeg -stream_loop 1 -i out/final.mp4 -c copy out/loop_check.mp4
```

```text
Abra out/contact.png, out/strip.png e out/phone.png e olhe com atenção.
Seja um diretor de motion exigente, não um autor orgulhoso.

Notas 1-10: gancho nos 2 s · leitura no celular · qualidade do movimento · variedade (algo novo
a cada 2-4 s) · composição · fidelidade ao estilo · sincronia com o som.

Liste os 3 maiores problemas com o tempo exato. Procure: texto sobrepondo nas trocas, algo
deslizando sem mola, rótulos nos cantos, molduras, título centralizado em degradê, texto borrado
ao escalar, batida morta sem nada acontecendo, engasgo na emenda do loop, texto escondido pela
interface do Shorts (parte de baixo e lateral direita).

Corrija, renderize de novo só os segundos afetados e me mostre a nova folha e as novas notas.
```

### 12. Entregar: formatos, skill e serviço
- **Todos os formatos de uma linha do tempo:** escreva as cenas sobre uma função de layout, não
  pixels fixos, e renderize 9:16, 1:1 e 16:9. Reenquadre texto por formato; não corte um 16:9.
- **Empacote como skill:** o pipeline vira uma frase. (A skill `motion-shorts` acompanha este guia.)
- **Venda como serviço:** vídeo de lançamento com música, mascote, recursos do produto e oferta,
  em qualquer idioma, com até 3 revisões. Há um ano isso custava em torno de US$ 1.000.

---

## Repositórios citados no curso
- Videoclipe (subagentes): https://github.com/JohnHeibel/PDoomVideo
- Projeto inicial: https://github.com/JohnHeibel/ClaudeAnimationBase
- Canvas em Node / desenho à mão: https://github.com/buildwithhanif/claude-animation-skill
- Framework HTML: https://github.com/heygen-com/hyperframes
- Framework React: https://www.remotion.dev/docs/ai/skills
- Filme longo: https://github.com/WinterArc21/Battle-of-Austerlitz-Film
- Biblioteca de prompts: https://github.com/guanmo-ai/awesome-ai-motion
- Coleção de vídeos: https://github.com/athemeroy/awesome-opus-5-5-videos

## Conclusão
O prompt de uma linha te dá um clipe. O estúdio te dá uma produção. Instale o estúdio, roube uma
referência, escreva a lista de estados, tenha seu motor seek(t) e faça o Claude assistir aos
próprios quadros até toda nota chegar a 8. Depois empacote como skill e nunca mais escreva o
prompt longo.
