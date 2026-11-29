// Esqueleto de um motion 3D em three.js. A cena de exemplo (três peças que brotam e um plano fechado) existe só
// para provar que o pipeline roda: troque tudo que está marcado com TROCAR e apague o que não usar.
//
// A regra que sustenta o resto: renderAt(t) recalcula a cena INTEIRA para o instante t. Nada de relógio, nada de
// "+=" entre quadros, nada de sorteio sem semente. Assim qualquer quadro sai sozinho, fora de ordem, sempre igual,
// e dá para refazer um trecho, conferir um card ou comparar com a referência instante a instante.
import * as THREE from 'three';
import { cl, mix, ss, seg, outBack, outCubic, inOut, baque, planoEm } from './lib/tempo.js';
import { criarCamera, aplicarCamera, entreCameras, cameraDeTexto, naTela, enquadrar, cameraPorChaves } from './lib/camera.js';
import { rb, cyl, sph, M, granulado, canvasTex } from './lib/formas.js';
import { criarPipeline } from './lib/pos.js';
import { carregarFontes, criarTexto, zonaSegura } from './lib/texto.js';
import { carregarPeca, pecasQueFaltam } from './lib/pecas.js';
import { DS } from './ds.js';
import { montarLuz } from './luz.js';

// ---------------------------------------------------------------- 1 · formato e qualidade (o render.mjs manda pela URL)
const qs = new URLSearchParams(location.search);
const W = Number(qs.get('w') || 1920), H = Number(qs.get('h') || 1080), FPS = Number(qs.get('fps') || 30);
const RASCUNHO = qs.get('q') === 'rascunho', ALFA = qs.has('alfa');
const S = Math.min(W / 1920, H / 1080) * (W < H ? 1.6 : 1);   // escala de tudo que é medido em px (texto, traço)

// ---------------------------------------------------------------- 2 · sistema de design: mora em src/ds.js (cores, luz, imagem)
//                                                                  e a luz em src/luz.js; a cena e o banco de peças usam os mesmos

// ---------------------------------------------------------------- 3 · linha do tempo
const DUR = 6;
const T = { entra: 0.0, pousa: 0.9, titulo: 1.6, fimTitulo: 5.4 };
// plano único: câmera orbitando devagar e aproximando um pouco (cameraPorChaves)
const CHAVES = [
  { t: 0, cam: { az: 38, el: 20, dist: 22, alvo: [0, 1.1, 0], fov: 30 } },
  { t: 6, cam: { az: 8, el: 14, dist: 18.5, alvo: [0, 1.15, 0], fov: 30 } },
];
const PLANOS = [{ t0: 0, cam: CHAVES[0].cam }];
const KEYS = [
  { id: '01-pousa', t: 1.2, titulo: 'Avião pousa na plataforma' },
  { id: '02-gira', t: 3.2, titulo: 'Girando, câmera orbita' },
  { id: '03-final', t: 5.6, titulo: 'Fim' },
];

// ---------------------------------------------------------------- 4 · cena
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;   // o PCFSoft saiu no r187; a maciez vem da luz de área

const scene = new THREE.Scene();
const LUZ = montarLuz(scene, renderer);
if (!ALFA) scene.background = canvasTex(1024, 576, (g, w, h) => {
  const d = g.createRadialGradient(w / 2, h * 0.52, 0, w / 2, h * 0.52, w * 0.7);
  d.addColorStop(0, DS.fundo[0]); d.addColorStop(1, DS.fundo[1]); g.fillStyle = d; g.fillRect(0, 0, w, h);
}, { repetir: false });

// chão que só recebe sombra: o objeto "flutua" sobre o fundo e a sombra dá o peso
const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: DS.sombra.cor, opacity: DS.sombra.opacidade }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);

// TROCAR: as peças do filme. Objeto que precisa ficar bom mora em src/pecas/NOME.js e entra por carregarPeca(nome,
// [largura, altura, profundidade]): se o arquivo ainda não existe, entra um substituto desse tamanho, e a cena, a
// câmera e a animação avançam enquanto a peça é feita (por você, depois, ou por outra frente, em paralelo).
const HEROI = await carregarPeca('aviao', [5.03, 2.26, 4.24]);
const palco = new THREE.Group(); scene.add(palco);
// plataforma giratória de estúdio: disco azul-marinho com aro dourado
const disco = cyl(3.1, 3.2, 0.32, M('#16244A', { r: 0.35, verniz: 1 }), 0, 0.16, 0);
const aro = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.045, 16, 128), M('#E8B53A', { r: 0.25, m: 0.9 }));
aro.rotation.x = Math.PI / 2; aro.position.y = 0.33;
palco.add(disco, aro);
disco.receiveShadow = true;
const giro = new THREE.Group(); giro.position.y = 0.32; giro.add(HEROI.grupo); palco.add(giro);
HEROI.grupo.position.set(0, 0, -0.1);

const camera = criarCamera(W, H);
// o plano aberto se ajusta ao formato: a mesma cena cabe em 16:9, 9:16 e 1:1 sem cortar ninguém
const camInspecao = qs.get('cam') ? cameraDeTexto(qs.get('cam')) : null;

// ---------------------------------------------------------------- 5 · estado(t): a cena inteira em função do tempo
function estado(t) {
  // o avião desce do alto e pousa na plataforma com um leve quique (o "soco" do filme), depois gira devagar
  const pouso = outBack(seg(t, T.entra, T.pousa), 1.3);
  HEROI.grupo.position.y = (1 - pouso) * 3.2 + baque(t, T.pousa, 0.08, 4, 7);
  HEROI.grupo.rotation.z = (1 - pouso) * 0.25;
  giro.rotation.y = -0.9 + t * 0.42 + 0.02 * Math.sin(t * 2.1);
  aro.material.emissive?.set?.('#000');
  // câmera: órbita contínua
  aplicarCamera(camera, W, H, camInspecao || cameraPorChaves(CHAVES, t));
  scene.updateMatrixWorld(true);
}

// ---------------------------------------------------------------- 6 · texto e rótulos (2D, por cima do quadro pronto)
const texto = criarTexto(DS.fonte, S, DS.tinta), ZONA = zonaSegura(W, H);
function sobre(ctx, t) {
  if (ALFA) return;
  const a = ss(t, T.titulo, T.titulo + 0.5) * (1 - ss(t, T.fimTitulo, T.fimTitulo + 0.4));
  if (a > 0) {
    const sobe = (1 - outCubic(seg(t, T.titulo, 0.6))) * 30 * S;
    texto(ctx, '1927 → 2010', W / 2, ZONA.y0 + 90 * S + sobe, { tam: 78, alfa: a, alinha: 'center', max: ZONA.largura });
    texto(ctx, 'a estrela que sumiu do céu', W / 2, ZONA.y0 + 160 * S + sobe, { tam: 34, peso: 500, cor: DS.acento, alfa: a, alinha: 'center', max: ZONA.largura });
  }
}

// ---------------------------------------------------------------- 7 · render e contrato com o render.mjs
const pipe = criarPipeline(renderer, W, H, {
  fps: FPS, alfa: ALFA,
  sub: RASCUNHO ? 4 : 16,
  obturador: 0.5,
  // foco: { alvo: [0.2, 0.9, 0.2], abertura: 0.12 },   // profundidade de campo: ligue se a referência tiver (e suba sub para 32+)
  ...DS.imagem,
});
function renderAt(t) { pipe.render(t, { estado, scene, camera, porSubquadro: LUZ.porSubquadro, sobre }); return t; }

window.renderAt = renderAt;
window.grab = pipe.grab;
window.DURATION = DUR;
window.FPS = FPS;
window.KEYS = KEYS;
window.SHOTS = PLANOS.map(p => p.t0);
window.FALTAM = pecasQueFaltam();          // peças ainda em substituto: o render final recusa sair com alguma faltando
const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
window.gpuInfo = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'placa desconhecida';

// fontes antes do primeiro quadro: sem isso o primeiro card sai com a fonte reserva
const F = '/node_modules/@fontsource/inter/files/inter-latin-';
await carregarFontes([{ familia: 'Inter', peso: 500, url: F + '500-normal.woff2' }, { familia: 'Inter', peso: 800, url: F + '800-normal.woff2' }]);
await renderer.compileAsync(scene, camera).catch(() => {});
// no navegador: ?t=2.5 mostra um instante · ?key=1 mostra um card · sem nada, toca em laço para olhar o movimento
if (qs.has('t')) renderAt(Number(qs.get('t')));
else if (qs.has('key')) renderAt(KEYS[Number(qs.get('key'))].t);
else if (qs.has('toca')) { const t0 = performance.now(); (function laco() { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(laco); })(); }
else renderAt(0);
window.ready = true;
