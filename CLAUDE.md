# videoscanais

Produção de vídeos para canais do YouTube/TikTok/Reels com agentes.

## Canal deste repositório: Empresas & Marcas

- Nicho: histórias reais de empresas e marcas (ascensão, queda, viradas). Shorts 9:16 primeiro, vídeos longos 16:9 depois.
- Mascote: **Tico**, stickman de óculos redondos e gravata amarela (`remotion/src/Mascote.tsx`).
- Orquestração: skill `marcas-linha-producao` (gerente) + agentes `marcas-pesquisador`, `marcas-roteirista`, `marcas-revisor`, `marcas-pesquisador-imagens`, `marcas-diretor-cenas` em `.claude/skills/`.
- Voz do canal: ElevenLabs, voz "Marcio - Viral Hook Narrator" (`plASsyS7JE6GCAvx9uIc`), model `eleven_v4`, 1 geração. Timestamps por palavra: Fish Audio speech_to_text (pro, timestamps). Não usar vozes que imitam pessoas reais.
- Referência de qualidade aprovada: `videos/varig-short-v6.mp4` (fundos por cena, câmera, efeitos, sprites de dinheiro em `remotion/public/elementos/dinheiro/`, SFX suaves em `remotion/public/sons/`).
- Vídeo: Remotion, sem custo de geração. Imagens reais licenciadas + Tico + números animados + legendas palavra a palavra.

## Pastas

- `remotion/` — projeto de render. `public/episodios/<slug>/` guarda imagens, `narracao.mp3`, `palavras.json`, `episodio.json`.
- `pautas/` — fila de ideias (`fila.md`) e um pacote `.md` por vídeo.
- `videos/` — MP4 finais.

## Comandos

```bash
cd remotion && npm install
npx remotion render Episodio out/<slug>.mp4 --props=public/episodios/<slug>/episodio.json --browser-executable=/opt/pw-browsers/chromium
npx remotion studio   # pré-visualização
```

## Custos

- Higgsfield API (chave na plataforma): só se o usuário pedir. MAGI-2 não existe na API. Nunca enviar requisição de teste à API de geração: corpo inválido pode ser aceito e cobrado.
- Fish Audio: narração (~1 crédito por byte) e transcrição com timestamps (pro, 50 créditos/s).
