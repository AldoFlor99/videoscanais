# Regras do estúdio de motion (Shorts 9:16)

Este arquivo fica na raiz da pasta do projeto. O Claude Code lê o CLAUDE.md toda vez que roda,
então estas regras valem para todo vídeo feito aqui sem precisar repetir.

## Formato padrão
- Vertical 1080x1920 (9:16), 60 fps, entre 15 e 60 segundos.
- Gancho visual forte nos primeiros 2 segundos (é o que segura o dedo no Shorts).
- Texto legível numa tela de celular com 360 px de largura. Nada importante nas bordas
  (a interface do YouTube cobre a parte de baixo e a lateral direita).
- Idioma do texto na tela: português do Brasil, salvo pedido diferente.

## Contrato de renderização
- Todo vídeo é uma função pura do tempo: `window.seek(t)` desenha exatamente o quadro do instante t.
- Proibido no modo render: transições CSS, setTimeout, requestAnimationFrame, estado guardado
  entre quadros e Math.random. Ruído só com semente (mulberry32).
- Renderizar com `node render.mjs`. Codificar em H.264 yuv420p, CRF 16.
- Se eu pedir Remotion ou HyperFrames, use. Se eu não pedir, use a rota A (um index.html + Playwright + ffmpeg).

## Visual
- Proibidos: título centralizado sobre degradê, tudo aparecendo com fade, rótulos nos cantos,
  molduras, brilho (glow) em interface, explosão genérica de partículas.
- Uma fonte de destaque e uma fonte de interface. Uma cor de destaque, salvo pedido.
- A cada 2 a 4 segundos algo novo precisa acontecer na tela.
- Movimento com molas (springs) de forma fechada, nunca easing linear. Pouquíssimo overshoot em
  interface, nenhum em texto grande.

## Som
- Trilha e efeitos sintetizados em código, a não ser que eu entregue uma música.
- Se eu entregar música: medir as batidas com `python beats.py musica.wav > beats.json` e colocar
  as mudanças nas batidas, os momentos grandes nos tempos fortes e os efeitos nos picos.
- Volume final em -14 LUFS.
- Chaves de API ficam no `.env` (ex.: ELEVENLABS_API_KEY). Nunca escrever chave real em prompt ou código.

## Ciclo obrigatório antes de me mostrar qualquer coisa
1. Renderizar uma folha de contato (um quadro por batida) e OLHAR a imagem.
2. Dar nota de 1 a 10 para: gancho nos 2 primeiros segundos, leitura no celular, qualidade do
   movimento, variedade, fidelidade à marca/estilo, sincronia com o som.
3. Corrigir os 3 piores problemas. Repetir até todas as notas ficarem 8 ou mais.
4. Só então fazer o render completo.

## Esforço do modelo
- medium: pequenos ajustes e re-renders.
- xhigh: vídeo novo.
- max: quando os 3 primeiros segundos precisam carregar um lançamento.
