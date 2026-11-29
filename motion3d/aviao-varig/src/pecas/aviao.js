// Avião comercial em miniatura de estúdio, com a pintura clássica (fuselagem branca, faixa azul, rosa-dos-ventos na
// deriva). Base em y = 0 (rodas), frente para +z. Comprimento ≈ 4,2.
import * as THREE from 'three';
import { torno, extrusao, cyl, sph, M, canvasTex } from '../lib/formas.js';

const AZUL = '#1B4DA8', BRANCO = '#F4F4F1', DOURADO = '#E8B53A', CINZA = '#B9BEC6', ESCURO = '#20262E';

// rosa-dos-ventos desenhada em canvas (estrela de 8 pontas azul e dourada dentro de um círculo)
function texRosa() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = AZUL; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.fillStyle = BRANCO; g.beginPath(); g.arc(0, 0, 200, 0, 6.2832); g.fill();
    const ponta = (r1, r2, n, cor, giro = 0) => {
      g.fillStyle = cor; g.beginPath();
      for (let i = 0; i < n * 2; i++) { const a = giro + (i * Math.PI) / n, r = i % 2 ? r2 : r1; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
      g.closePath(); g.fill();
    };
    ponta(185, 55, 4, DOURADO, Math.PI / 4);
    ponta(195, 50, 4, AZUL, 0);
    g.fillStyle = BRANCO; g.beginPath(); g.arc(0, 0, 30, 0, 6.2832); g.fill();
  }, { repetir: false });
}

export default function criar() {
  const g = new THREE.Group();
  const pintura = M(BRANCO, { r: 0.28, verniz: 1 });
  const azul = M(AZUL, { r: 0.3, verniz: 1 });
  const metal = M(CINZA, { r: 0.35, m: 0.8 });
  const vidro = M(ESCURO, { r: 0.12, verniz: 1 });

  // fuselagem: torno de trás (h = 0) para frente (h = 4.2), deitado no eixo z
  const perfil = [[0.02, 0], [0.12, 0.15], [0.26, 0.55], [0.36, 1.1], [0.4, 1.6], [0.4, 3.2], [0.37, 3.6], [0.3, 3.9], [0.18, 4.1], [0.02, 4.22]];
  const fus = torno(perfil, pintura);
  fus.rotation.x = Math.PI / 2; fus.position.set(0, 0.95, -2.1);
  g.add(fus);

  // faixa azul (cheatline) na altura das janelas e barriga azul-clara não: só a faixa, como na pintura clássica
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 2.9, 48, 1, true, Math.PI * 0.18, Math.PI * 0.64), azul);
  faixa.rotation.x = Math.PI / 2; faixa.rotation.z = Math.PI / 2; faixa.position.set(0, 0.95, 0.25); faixa.scale.set(1, 1, 0.22);
  // duas faixas finas, uma de cada lado
  for (const lado of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 2.9), azul);
    f.position.set(lado * 0.402, 0.98, 0.25); g.add(f);
    // janelas: fileira de pontinhos escuros logo acima da faixa
    for (let i = 0; i < 16; i++) {
      const j = sph(0.028, vidro, lado * 0.392, 1.08, -1.0 + i * 0.16);
      j.scale.set(0.4, 1, 1); g.add(j);
    }
  }
  // cabine (para-brisa)
  for (const lado of [-1, 1]) {
    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.16), vidro);
    pb.position.set(lado * 0.27, 1.1, 1.9); pb.rotation.y = lado * -0.45; g.add(pb);
  }

  // asas (enflechadas), extrusão no plano xz
  const asa = extrusao([[0, 0.55], [2.2, -0.45], [2.2, -0.78], [0, -0.35]], 0.06, pintura, 0.015);
  for (const lado of [-1, 1]) {
    const a = asa.clone(); a.rotation.x = Math.PI / 2; a.scale.x = lado; a.position.set(lado * 0.3, 0.8, 0.2); g.add(a);
    // motor sob a asa
    const mot = cyl(0.14, 0.12, 0.62, metal, 0, 0, 0); mot.rotation.x = Math.PI / 2; mot.position.set(lado * 0.95, 0.62, 0.35); g.add(mot);
    const boca = cyl(0.11, 0.11, 0.02, vidro, 0, 0, 0); boca.rotation.x = Math.PI / 2; boca.position.set(lado * 0.95, 0.62, 0.67); g.add(boca);
    const est = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.35), pintura); est.position.set(lado * 0.95, 0.74, 0.25); g.add(est);
  }
  // estabilizadores horizontais
  const est = extrusao([[0, 0.22], [0.85, -0.18], [0.85, -0.36], [0, -0.2]], 0.04, pintura, 0.01);
  for (const lado of [-1, 1]) { const e = est.clone(); e.rotation.x = Math.PI / 2; e.scale.x = lado; e.position.set(lado * 0.08, 1.05, -1.75); g.add(e); }

  // deriva (cauda vertical) azul com a rosa-dos-ventos dos dois lados
  const deriva = extrusao([[0, 0], [0.75, 0], [0.35, 1.05], [0.05, 1.05]], 0.05, azul, 0.012);
  deriva.rotation.y = -Math.PI / 2; deriva.position.set(0.025, 1.2, -1.95); g.add(deriva);
  const rosa = new THREE.MeshPhysicalMaterial({ map: texRosa(), roughness: 0.3, clearcoat: 1 });
  for (const lado of [-1, 1]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.27, 48), rosa);
    d.position.set(lado * 0.05, 1.66, -1.6); d.rotation.y = lado * Math.PI / 2; g.add(d);
  }

  // trem de pouso
  for (const [x, z] of [[-0.35, 0.1], [0.35, 0.1], [0, 1.6]]) {
    g.add(cyl(0.025, 0.025, 0.5, metal, x, 0.32, z));
    const roda = cyl(0.08, 0.08, 0.07, vidro, 0, 0, 0); roda.rotation.z = Math.PI / 2; roda.position.set(x, 0.08, z); g.add(roda);
  }

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { grupo: g, pose() {} };
}
