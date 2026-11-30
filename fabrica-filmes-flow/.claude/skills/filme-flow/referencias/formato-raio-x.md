# Formato Raio-X: "Como funciona por dentro"

Vídeos de máquinas (tanque, motor a jato, submarino, relógio, foguete) mostradas de forma realista ou
futurista, desmontadas ou com a câmera entrando nas peças. É o formato mais visualmente forte, mas também o
que mais esbarra nos limites dos modelos de vídeo. A regra é: **o "uau" está nas imagens; o vídeo só move a câmera.**

## Por que mudar a abordagem

O modelo de vídeo quebra quando muitas peças pequenas se mexem ao mesmo tempo. Um tanque "explodindo" em
500 peças vai virar uma massa deformada. Então:

1. **Imagens grátis fazem o trabalho pesado.** Gere com Nano Banana (0 créditos):
   - a máquina inteira ("hero shot", fundo de estúdio escuro, luz de recorte);
   - vista em corte ("cutaway", metade da blindagem transparente);
   - vista explodida **em poucos blocos grandes** (torre, casco, motor, esteiras: 4 a 6 peças, não 500);
   - close de cada sistema (motor, canhão, esteira, cabine).
2. **O vídeo anima entre duas imagens** com `first_frame` + `last_frame`:
   - inteira → vista explodida em blocos (as peças se afastam devagar, em linha reta);
   - exterior → corte (a blindagem fica transparente);
   - plano aberto → close do motor (slow push-in).
3. **Ou o vídeo só move a câmera** sobre uma imagem parada: slow orbit, slow push-in, slow crane up.
   A máquina fica imóvel, a câmera passeia. Isso quase nunca quebra.

## Regras extras do Raio-X

- Fundo limpo (estúdio escuro, chão espelhado, ou névoa). Fundo cheio de coisas = mais deformação.
- Peças se movem **devagar, em linha reta, sem girar**. No máximo 4 a 6 blocos se movendo num plano.
- Nada de faíscas, fumaça densa, munição voando, explosões.
- A mesma descrição da máquina, palavra por palavra, em todos os prompts (cor, número de rodas, formato da torre).
- **Rótulos e números entram na montagem**, nunca no prompt.
- Testar a primeira transição "explodida" em **360p** (barato) antes de gastar em 720p.

## Conteúdo e precisão

- Os fatos vêm do `pesquisador` (`FICHA-TECNICA.md`), com fonte. O roteirista não inventa números.
- Nível de explicação de documentário/museu: como a blindagem protege, como a esteira distribui o peso,
  como o motor gera força, como a tripulação trabalha. Nada de instruções de fabricação ou de uso de armas.
- Máquina **fictícia e futurista** (ex.: "tanque conceito ano 2080") dá liberdade visual e evita marcas.
  Máquina real: deixe claro na narração o que é real e o que é conceito.

## Estrutura sugerida (short de 40 s, 5 planos de 8 s)

| Plano | Imagem / movimento | Narração (ideia) |
|---|---|---|
| 1 | Máquina inteira surgindo da névoa, slow push-in | Gancho: o número mais absurdo dela |
| 2 | Inteira → explodida em blocos (first/last frame) | "Para entender, vamos abrir ela." |
| 3 | Push-in no motor | Como ela se move |
| 4 | Corte da blindagem | Como ela se protege |
| 5 | Blocos voltam ao lugar, slow orbit final | A revelação + frase que liga ao começo |
