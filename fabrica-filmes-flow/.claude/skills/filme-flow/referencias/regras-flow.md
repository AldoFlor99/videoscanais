# Regras do Flow (o que funciona e o que quebra)

Resumo do "playbook" do próprio flow-mcp, mais as regras de continuidade do prompt original.
O `flow_status` devolve o playbook atualizado: se houver conflito, vale o que o `flow_status` disser.

## Continuidade

1. Uma personagem (ou máquina) principal, criada uma vez e usada como referência em todas as cenas.
   A descrição completa dela é **repetida em todos os prompts**: o Flow não lembra nada entre cenas.
2. Cada plano tem **uma só ação física, com começo e fim**, que caiba no tempo do plano:
   abrir uma porta, dar alguns passos, sentar, olhar para trás, a torre girar 90°.
   Nunca "atravessar a cidade" ou "subir a torre" num plano só.
3. **História:** cada plano começa no último frame do anterior (`chain_previous: true`). Sem imagem de fim.
   **Raio-X:** pode usar `first_frame` + `last_frame` (duas imagens grátis) para transições controladas.
4. Cenário e luz iguais dentro de cada sequência. Mudar de lugar só entre sequências, com um plano de
   passagem (sai por uma porta, a câmera recua).
5. Câmera parada ou acompanhando devagar. Um só movimento de câmera por plano, com nome:
   "static locked-off", "slow push-in", "slow orbit", "slow crane up".
6. Todo prompt de vídeo termina com:
   `one single continuous shot, no cuts, no jumps, nothing appears out of nowhere, the subject always visible, same style and same face as the first frame.`
7. Se uma cena não cabe nas regras, **simplifique a cena, não as regras.**

## Escrita dos prompts

- Inglês. Ordem: sujeito e ação → enquadramento e câmera → lugar → estilo visual → luz → som.
- Linha do tempo segundo a segundo: `0-3 s: ... ; 3-7 s: ... ; 7-10 s: ...`
- Nunca citar um objeto que você **não** quer na imagem, nem para negar ("sem celular" faz aparecer celular).
- Se a narração fala de algo ("olha o motor"), o prompt precisa mostrar esse algo no mesmo segundo.
- Nada de diálogo com lábios sincronizados: quem fala é a narração.
- Personagem para vídeo sempre **desenhada a partir de descrição**. Foto de pessoa real pode ser recusada.

## O que os modelos de vídeo quebram (evitar sempre)

- Muitas peças pequenas se mexendo: faíscas, confete, respingos, destroços voando, parafusos soltos.
- Multidões reagindo.
- Coisas sendo jogadas, caindo ou sendo pegas; objetos passando de mão em mão.
- Objetos que aparecem do nada.
- Veículos fazendo curva com a câmera ao lado ou à frente (parece que desliza de lado).
- Objeto girando de ponta-cabeça (a tampa troca de lado no meio).
- Qualquer texto na imagem.
- Mudança de lugar com horário no meio do clipe ("aos 7 s a rua vira praia") → vira corte seco.

## Encadeamento e clipes

- Mande as cenas de um filme num único `flow_generate` quando possível, para numeração e encadeamento.
- Clipes rodam um por vez, com pausa de 25 a 70 s entre eles (comportamento humano, não mexer).
- Respostas com `task_id`: chame `flow_wait` com esse id, nunca repita a chamada.
- Para começar do último frame **e** manter a personagem presa, use `flow_continue` (modo agente).
