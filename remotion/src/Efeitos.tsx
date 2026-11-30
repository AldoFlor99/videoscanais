import React from 'react';
import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Efeitos de movimento reaproveitáveis. Cada cena pode ter um ou mais via "efeitos": ["dinheiro", "aviao", ...]
export type Efeito = 'filme' | 'vhs' | 'play' | 'chinelos' | 'parede-chinelos' | 'mapa' | 'misterio' | 'montanha' | 'dinheiro' | 'moedas' | 'dolares' | 'reais' | 'pilha' | 'aviao' | 'queda' | 'subida' | 'carimbo' | 'confete' | 'calendario' | 'raios' | 'alerta' | 'avioes';

// ---------- Fundos ----------
export const PALETA = [
	{fundo: '#FFF4D6', padrao: '#F5DFA0'}, // creme
	{fundo: '#DDF1FF', padrao: '#B5DDF7'}, // céu
	{fundo: '#FFE1D6', padrao: '#F7BFAA'}, // pêssego
	{fundo: '#E3F7E1', padrao: '#BCE6B7'}, // menta
	{fundo: '#ECE4FF', padrao: '#CDBEF5'}, // lavanda
	{fundo: '#1E2A44', padrao: '#2C3B5E'}, // noite (momentos tensos)
];
export type Fundo = {cor: number; padrao: 'bolinhas' | 'raios' | 'grade' | 'listras'};

export const FundoAnimado: React.FC<{fundo: Fundo}> = ({fundo}) => {
	const frame = useCurrentFrame();
	const c = PALETA[fundo.cor % PALETA.length];
	if (fundo.padrao === 'raios') {
		const rays = Array.from({length: 16});
		return (
			<AbsoluteFill style={{backgroundColor: c.fundo, overflow: 'hidden'}}>
				<svg width={2400} height={2400} viewBox="-1200 -1200 2400 2400" style={{position: 'absolute', left: -660, top: -240, transform: `rotate(${frame * 0.4}deg)`}}>
					{rays.map((_, i) => {
						const a1 = (i / rays.length) * Math.PI * 2, a2 = a1 + Math.PI / rays.length;
						return <path key={i} d={`M0 0 L${Math.cos(a1) * 1700} ${Math.sin(a1) * 1700} L${Math.cos(a2) * 1700} ${Math.sin(a2) * 1700} Z`} fill={c.padrao} opacity={0.7} />;
					})}
				</svg>
			</AbsoluteFill>
		);
	}
	const off = (frame * 1.2) % 120;
	let bg = '';
	if (fundo.padrao === 'bolinhas') bg = `radial-gradient(${c.padrao} 14px, transparent 15px)`;
	if (fundo.padrao === 'grade') bg = `linear-gradient(${c.padrao} 4px, transparent 4px), linear-gradient(90deg, ${c.padrao} 4px, transparent 4px)`;
	if (fundo.padrao === 'listras') bg = `repeating-linear-gradient(45deg, ${c.padrao} 0 30px, transparent 30px 60px)`;
	return <AbsoluteFill style={{backgroundColor: c.fundo, backgroundImage: bg, backgroundSize: fundo.padrao === 'listras' ? undefined : '120px 120px', backgroundPosition: `${off}px ${off}px`}} />;
};

// ---------- Câmera: deriva contínua (zoom + pan leve + leve rotação) ----------
export const Camera: React.FC<{dur: number; semente: number; children: React.ReactNode}> = ({dur, semente, children}) => {
	const frame = useCurrentFrame();
	const p = frame / Math.max(1, dur);
	const modo = semente % 4;
	const z = modo === 1 ? 1.12 - p * 0.1 : 1.02 + p * 0.1;
	const x = modo === 2 ? -20 + p * 40 : modo === 3 ? 20 - p * 40 : 0;
	const y = Math.sin(frame / 25) * 6;
	const r = Math.sin(frame / 40 + semente) * 0.6;
	return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${z}) rotate(${r}deg)`}}>{children}</AbsoluteFill>;
};

// ---------- Elementos ----------
const Nota: React.FC<{cor?: string}> = ({cor = '#3FAE5A'}) => (
	<svg width={170} height={85} viewBox="0 0 170 85">
		<rect x={2} y={2} width={166} height={81} rx={8} fill={cor} stroke="#111" strokeWidth={4} />
		<rect x={12} y={12} width={146} height={61} rx={4} fill="none" stroke="#1E6B33" strokeWidth={3} />
		<circle cx={85} cy={42} r={20} fill="#BFE8C8" stroke="#1E6B33" strokeWidth={3} />
		<text x={85} y={52} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#1E6B33">R$</text>
	</svg>
);

const Dinheiro: React.FC<{tipo: 'nota' | 'moeda'}> = ({tipo}) => {
	const frame = useCurrentFrame();
	const n = tipo === 'nota' ? 26 : 30;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const x = random(`x${i}`) * 1080;
				const atraso = random(`d${i}`) * 40;
				const vel = 9 + random(`v${i}`) * 10;
				const f = frame - atraso;
				if (f < 0) return null;
				const y = -150 + f * vel;
				const balanco = Math.sin(f / 8 + i) * 40;
				const rot = Math.sin(f / 10 + i) * 35 + random(`r${i}`) * 90;
				return (
					<div key={i} style={{position: 'absolute', left: x + balanco, top: y, transform: `rotate(${rot}deg) rotateX(${(f * 6 + i * 30) % 360}deg)`}}>
						{tipo === 'nota' ? <Nota /> : (
							<svg width={70} height={70}><circle cx={35} cy={35} r={30} fill="#FFC400" stroke="#111" strokeWidth={4} /><text x={35} y={46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30}>$</text></svg>
						)}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};


// ---------- Dinheiro real (fotos de cédulas de domínio público em public/elementos) ----------
const CedulasCaindo: React.FC<{src: string; n?: number}> = ({src, n = 18}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const x = random(`cx${src}${i}`) * 1000 - 60;
				const atraso = random(`cd${src}${i}`) * 35;
				const vel = 8 + random(`cv${src}${i}`) * 9;
				const f = frame - atraso;
				if (f < 0) return null;
				const y = -200 + f * vel;
				const bal = Math.sin(f / 9 + i) * 50;
				const rot = Math.sin(f / 11 + i) * 40 + random(`cr${src}${i}`) * 60 - 30;
				const flip = Math.cos(f / 7 + i);
				return (
					<Img key={i} src={staticFile(src)} style={{position: 'absolute', left: x + bal, top: y, width: 260, borderRadius: 6, boxShadow: '4px 6px 10px rgba(0,0,0,0.35)', transform: `rotate(${rot}deg) scaleY(${0.35 + Math.abs(flip) * 0.65})`}} />
				);
			})}
		</AbsoluteFill>
	);
};

// Montinho de cédulas crescendo (camadas empilhando de baixo para cima)
export const Pilha: React.FC<{src?: string; x?: number; y?: number; camadas?: number; atraso?: number; largura?: number}> = ({src = 'elementos/dolar-1.jpg', x = 140, y = 1560, camadas = 16, atraso = 0, largura = 360}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: x, top: y, pointerEvents: 'none'}}>
			{Array.from({length: camadas}).map((_, i) => {
				const f = frame - atraso - i * 2.2;
				if (f < 0) return null;
				const queda = interpolate(f, [0, 6], [-300, 0], {extrapolateRight: 'clamp'});
				const jitter = (random(`p${i}`) - 0.5) * 30;
				return (
					<Img key={i} src={staticFile(src)} style={{position: 'absolute', left: jitter, top: -i * (largura / 22) + queda, width: largura, borderRadius: 4, border: '2px solid #2b4a2b', boxShadow: '0 4px 4px rgba(0,0,0,0.3)', transform: `rotate(${(random(`pr${i}`) - 0.5) * 8}deg) skewX(-18deg) scaleY(0.55)`}} />
				);
			})}
		</div>
	);
};

const FotoDinheiro: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 6, fps, config: {damping: 10}});
	return (
		<div style={{position: 'absolute', left: 90, top: 1330, transform: `scale(${s}) rotate(-6deg)`, background: '#fff', padding: 14, boxShadow: '0 15px 30px rgba(0,0,0,0.35)'}}>
			<Img src={staticFile('elementos/pilha-dinheiro.jpg')} style={{width: 460, display: 'block'}} />
		</div>
	);
};

// Avião desenhado reaproveitável (o Tico pode montar nele)
export const AviaoSVG: React.FC<{largura?: number}> = ({largura = 260}) => (
	<svg width={largura} height={largura / 2} viewBox="0 0 260 130">
		<path d="M20 70 Q130 40 240 62 Q250 70 240 78 Q130 96 20 80 Z" fill="#fff" stroke="#111" strokeWidth={5} />
		<path d="M110 66 L70 10 L100 10 L160 64 Z" fill="#1F5FBF" stroke="#111" strokeWidth={5} />
		<path d="M110 82 L80 125 L108 125 L160 80 Z" fill="#1F5FBF" stroke="#111" strokeWidth={5} />
		<path d="M30 70 L10 30 L40 30 L60 68 Z" fill="#FFC400" stroke="#111" strokeWidth={5} />
		{[150, 175, 200].map((cx) => <circle key={cx} cx={cx} cy={70} r={6} fill="#9FD3FF" stroke="#111" strokeWidth={2} />)}
	</svg>
);


// Sprites de dinheiro com fundo transparente (public/elementos/dinheiro/*.png)
const NOTAS_SOLTAS = ['01-nota-reta', '02-nota-inclinada', '03-nota-ondulada', '04-nota-dobrada', '16-notas-voando-2'];
const SpritesCaindo: React.FC<{n?: number}> = ({n = 16}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const src = `elementos/dinheiro/${NOTAS_SOLTAS[i % NOTAS_SOLTAS.length]}.png`;
				const x = random(`sx${i}`) * 960 - 80;
				const f = frame - random(`sd${i}`) * 30;
				if (f < 0) return null;
				const y = -260 + f * (7 + random(`sv${i}`) * 8);
				const rot = Math.sin(f / 12 + i) * 30;
				const w = 200 + random(`sw${i}`) * 90;
				return <Img key={i} src={staticFile(src)} style={{position: 'absolute', left: x + Math.sin(f / 9 + i) * 60, top: y, width: w, transform: `rotate(${rot}deg) scaleX(${0.6 + Math.abs(Math.cos(f / 8 + i)) * 0.4})`, filter: 'drop-shadow(4px 8px 6px rgba(0,0,0,0.3))'}} />;
			})}
		</AbsoluteFill>
	);
};
const SpritePop: React.FC<{src: string; x: number; y: number; w: number; atraso?: number}> = ({src, x, y, w, atraso = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - atraso, fps, config: {damping: 9}});
	const flutua = Math.sin(frame / 14) * 6;
	return <Img src={staticFile(`elementos/dinheiro/${src}.png`)} style={{position: 'absolute', left: x, top: y + flutua, width: w, transform: `scale(${s})`, transformOrigin: 'bottom center', filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.3))'}} />;
};


// Objeto misterioso: avião coberto por um pano, com "?" pulando (representa "ela" no gancho sem revelar)
const Misterio: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame, fps, config: {damping: 11}});
	const balanco = Math.sin(frame / 10) * 4;
	const pulo = Math.abs(Math.sin(frame / 7)) * 40;
	return (
		<div style={{position: 'absolute', left: 120, top: 1480, transform: `scale(${s})`, transformOrigin: 'bottom center'}}>
			<svg width={840} height={420} viewBox="0 0 840 420">
				<ellipse cx={420} cy={400} rx={380} ry={18} fill="rgba(0,0,0,0.18)" />
				{/* pano cobrindo um avião: corpo, asa e cauda marcam o volume */}
				<path d={`M60 390 Q90 250 220 230 Q330 210 470 225 L560 120 Q600 100 620 120 L600 235 Q720 245 780 300 Q810 340 790 390 Z`} fill="#8E8E9A" stroke="#111" strokeWidth={7} transform={`skewX(${balanco * 0.3})`} />
				<path d="M200 240 Q230 320 210 390 M340 222 Q370 310 350 390 M480 228 Q520 320 500 390 M640 245 Q670 320 660 390" stroke="#6E6E7A" strokeWidth={6} fill="none" />
				<path d="M300 228 L250 160 L330 150 L390 222" fill="#9C9CA8" stroke="#111" strokeWidth={6} />
			</svg>
			<div style={{position: 'absolute', left: 375, top: -60 - pulo, fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 170, color: '#FFC400', WebkitTextStroke: '10px #111', paintOrder: 'stroke fill', transform: `rotate(${balanco * 2}deg)`}}>?</div>
		</div>
	);
};


// Chinelo de dedo desenhado (vista de cima): sola colorida + tiras em V
export const ChineloSVG: React.FC<{cor: string; tira: string; largura?: number}> = ({cor, tira, largura = 120}) => (
	<svg width={largura} height={largura * 2.2} viewBox="0 0 100 220">
		<path d="M50 6 C78 6 90 40 86 80 C83 110 76 130 78 160 C80 196 66 214 50 214 C34 214 20 196 22 160 C24 130 17 110 14 80 C10 40 22 6 50 6 Z" fill={cor} stroke="#111" strokeWidth={5} />
		<path d="M50 6 C74 8 84 38 80 78 C78 104 71 126 73 158 C75 190 63 206 50 206" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={6} />
		<path d="M18 92 Q34 70 50 46 Q66 70 82 92" fill="none" stroke={tira} strokeWidth={11} strokeLinecap="round" />
		<circle cx={50} cy={46} r={6} fill={tira} stroke="#111" strokeWidth={3} />
	</svg>
);
const CORES_CHINELO = [['#FFD23F', '#1B4DA8'], ['#EE4266', '#FFFFFF'], ['#1B4DA8', '#FFFFFF'], ['#3BCEAC', '#0E7C66'], ['#F4F4F1', '#1B4DA8'], ['#FF8C42', '#111111'], ['#9B5DE5', '#FFD23F'], ['#00BBF9', '#FFFFFF']];
const ChinelosCaindo: React.FC<{n?: number}> = ({n = 22}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const [c, t] = CORES_CHINELO[i % CORES_CHINELO.length];
				const x = random(`hx${i}`) * 1000 - 40;
				const f = frame - random(`hd${i}`) * 30;
				if (f < 0) return null;
				const y = -300 + f * (9 + random(`hv${i}`) * 9);
				const rot = random(`hr${i}`) * 360 + f * (random(`hw${i}`) - 0.5) * 8;
				return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(4px 8px 6px rgba(0,0,0,0.25))'}}><ChineloSVG cor={c} tira={t} largura={90 + random(`hs${i}`) * 50} /></div>;
			})}
		</AbsoluteFill>
	);
};
// Parede de chinelos: grade enchendo em cascata (para "variedade de cores" / escala)
const ParedeChinelos: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const col = 8, lin = 4;
	return (
		<div style={{position: 'absolute', left: 60, top: 1330, width: 960, display: 'flex', flexWrap: 'wrap', gap: 6, pointerEvents: 'none'}}>
			{Array.from({length: col * lin}).map((_, i) => {
				const [c, t] = CORES_CHINELO[(i * 3) % CORES_CHINELO.length];
				const sp = spring({frame: frame - i * 1.5, fps, config: {damping: 10}});
				return <div key={i} style={{width: 114, display: 'flex', justifyContent: 'center', transform: `scale(${sp}) rotate(${(i % 2 ? 1 : -1) * 6}deg)`}}><ChineloSVG cor={c} tira={t} largura={58} /></div>;
			})}
		</div>
	);
};
// Mapa-múndi estilizado: globo com pontos acendendo um a um (países)
const Mapa: React.FC<{n?: number}> = ({n = 100}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const giro = frame * 0.6;
	return (
		<div style={{position: 'absolute', left: 190, top: 1300, width: 700, height: 520, pointerEvents: 'none'}}>
			<svg width={700} height={520} viewBox="-350 -260 700 520">
				<ellipse cx={0} cy={0} rx={330} ry={240} fill="#DDF1FF" stroke="#1B4DA8" strokeWidth={6} />
				{[-160, -80, 0, 80, 160].map((y) => <ellipse key={y} cx={0} cy={y} rx={Math.sqrt(1 - (y / 240) ** 2) * 330} ry={6} fill="none" stroke="#9CC7F0" strokeWidth={2} />)}
				{[0, 1, 2, 3].map((k) => { const fase = ((giro + k * 45) % 180) / 180; return <ellipse key={k} cx={0} cy={0} rx={Math.abs(Math.cos(fase * Math.PI)) * 330} ry={240} fill="none" stroke="#9CC7F0" strokeWidth={2} />; })}
				{Array.from({length: n}).map((_, i) => {
					const a = random(`ma${i}`) * Math.PI * 2, r = Math.sqrt(random(`mr${i}`)) * 0.92;
					const x = Math.cos(a) * r * 330, y = Math.sin(a) * r * 240;
					const sp = spring({frame: frame - (i / n) * fps * 1.6, fps, config: {damping: 9}});
					return <circle key={i} cx={x} cy={y} r={9 * sp} fill={CORES_CHINELO[i % CORES_CHINELO.length][0]} stroke="#111" strokeWidth={2} />;
				})}
			</svg>
		</div>
	);
};


// Chinelo herói: um chinelo grande que entra com mola e balança; pode transformar (de → para) ou ciclar as cores
export type ChineloCfg = {cor: string; tira: string; de?: {cor: string; tira: string}; aos?: number; cicla?: boolean};
export const ChineloHeroi: React.FC<{c: ChineloCfg}> = ({c}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame, fps, config: {damping: 9}});
	let cor = c.cor, tira = c.tira, troca = 1;
	if (c.de) { troca = spring({frame: frame - (c.aos ?? 1) * fps, fps, config: {damping: 12}}); if (troca < 0.5) { cor = c.de.cor; tira = c.de.tira; } }
	if (c.cicla) { const k = Math.floor(frame / 7) % CORES_CHINELO.length; [cor, tira] = CORES_CHINELO[k]; }
	const flip = c.de ? Math.abs(Math.cos(troca * Math.PI)) : 1;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
			<div style={{transform: `scale(${s}) rotate(${-22 + Math.sin(frame / 10) * 6}deg) scaleX(${0.15 + flip * 0.85})`, filter: 'drop-shadow(10px 18px 14px rgba(0,0,0,0.3))'}}>
				<ChineloSVG cor={cor} tira={tira} largura={250} />
			</div>
		</div>
	);
};


// Fita VHS desenhada
export const VhsSVG: React.FC<{largura?: number; etiqueta?: string}> = ({largura = 220, etiqueta = '#FFC400'}) => (
	<svg width={largura} height={largura * 0.56} viewBox="0 0 220 124">
		<rect x={3} y={3} width={214} height={118} rx={10} fill="#1C1C22" stroke="#111" strokeWidth={5} />
		<rect x={30} y={14} width={160} height={34} rx={4} fill={etiqueta} stroke="#111" strokeWidth={3} />
		<rect x={52} y={60} width={116} height={46} rx={8} fill="#2E2E36" stroke="#111" strokeWidth={3} />
		<circle cx={80} cy={83} r={15} fill="#EDEDED" stroke="#111" strokeWidth={3} /><circle cx={80} cy={83} r={5} fill="#111" />
		<circle cx={140} cy={83} r={15} fill="#EDEDED" stroke="#111" strokeWidth={3} /><circle cx={140} cy={83} r={5} fill="#111" />
	</svg>
);
const VhsCaindo: React.FC<{n?: number}> = ({n = 16}) => {
	const frame = useCurrentFrame();
	const cores = ['#FFC400', '#1B4DA8', '#E53935', '#F4F4F1'];
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const x = random(`vx${i}`) * 960 - 60;
				const f = frame - random(`vd${i}`) * 30;
				if (f < 0) return null;
				const y = -200 + f * (10 + random(`vv${i}`) * 8);
				const rot = random(`vr${i}`) * 80 - 40 + f * (random(`vw${i}`) - 0.5) * 5;
				return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(4px 8px 6px rgba(0,0,0,0.3))'}}><VhsSVG largura={170 + random(`vs${i}`) * 60} etiqueta={cores[i % cores.length]} /></div>;
			})}
		</AbsoluteFill>
	);
};
// Botão de play gigante (streaming) pulsando
const Play: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame, fps, config: {damping: 9}}) * (1 + Math.sin(frame / 6) * 0.04);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
			<svg width={420} height={420} viewBox="0 0 100 100" style={{transform: `scale(${s})`, filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.3))'}}>
				<circle cx={50} cy={50} r={46} fill="#E50914" stroke="#111" strokeWidth={3} />
				<path d="M40 30 L72 50 L40 70 Z" fill="#fff" stroke="#111" strokeWidth={2.5} strokeLinejoin="round" />
			</svg>
		</div>
	);
};


// Rolo de filme fotográfico correndo pela tela (dois trilhos em sentidos opostos)
const Filme: React.FC = () => {
	const frame = useCurrentFrame();
	const quadro = (k: number, cor: string) => (
		<div key={k} style={{width: 220, height: 160, flex: '0 0 auto', background: cor, border: '6px solid #111', borderRadius: 6, margin: '0 10px'}} />
	);
	const tira = (y: number, dir: number, rot: number) => {
		const off = ((frame * 9 * dir) % 480 + 480) % 480 - 480;
		const cores = ['#FFC400', '#E53935', '#F2D7A6', '#9FD3FF', '#C8E6C9'];
		return (
			<div style={{position: 'absolute', left: -200, top: y, width: 1600, height: 260, background: '#17171C', transform: `rotate(${rot}deg)`, boxShadow: '0 12px 24px rgba(0,0,0,0.3)'}}>
				<div style={{position: 'absolute', top: 10, left: off, display: 'flex', gap: 24}}>{Array.from({length: 40}).map((_, i) => <div key={i} style={{width: 24, height: 18, background: '#F4EFE6', borderRadius: 3}} />)}</div>
				<div style={{position: 'absolute', bottom: 10, left: off, display: 'flex', gap: 24}}>{Array.from({length: 40}).map((_, i) => <div key={i} style={{width: 24, height: 18, background: '#F4EFE6', borderRadius: 3}} />)}</div>
				<div style={{position: 'absolute', top: 44, left: off, display: 'flex'}}>{Array.from({length: 12}).map((_, i) => quadro(i, cores[i % cores.length]))}</div>
			</div>
		);
	};
	return <AbsoluteFill style={{pointerEvents: 'none'}}>{tira(1330, 1, -6)}{tira(1640, -1, 5)}</AbsoluteFill>;
};

const Aviaozinho: React.FC<{indice?: number}> = ({indice = 0}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const p = frame / 60;
	const x = interpolate(p, [0, 1], [-300, 1300]) ;
	const y = 520 + indice * 220 + Math.sin(frame / 6) * 40;
	const rot = Math.cos(frame / 6) * 12 - 5;
	// rastro de fumaça
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: 8}).map((_, i) => (
				<div key={i} style={{position: 'absolute', left: x - 60 - i * 45, top: 520 + indice * 220 + Math.sin((frame - i * 3) / 6) * 40 + 30, width: 34 - i * 3, height: 34 - i * 3, borderRadius: '50%', background: '#fff', border: '3px solid #111', opacity: 0.8 - i * 0.09}} />
			))}
			<svg width={260} height={130} viewBox="0 0 260 130" style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`}}>
				<path d="M20 70 Q130 40 240 62 Q250 70 240 78 Q130 96 20 80 Z" fill="#fff" stroke="#111" strokeWidth={5} />
				<path d="M110 66 L70 10 L100 10 L160 64 Z" fill="#1F5FBF" stroke="#111" strokeWidth={5} />
				<path d="M110 82 L80 125 L108 125 L160 80 Z" fill="#1F5FBF" stroke="#111" strokeWidth={5} />
				<path d="M30 70 L10 30 L40 30 L60 68 Z" fill="#FFC400" stroke="#111" strokeWidth={5} />
				{[150, 175, 200].map((cx) => <circle key={cx} cx={cx} cy={70} r={6} fill="#9FD3FF" stroke="#111" strokeWidth={2} />)}
			</svg>
		</AbsoluteFill>
	);
};

// Gráfico "futurista": painel de vidro translúcido, linha com brilho, área em degradê, ponto pulsando
const Grafico: React.FC<{subindo: boolean; titulo?: string; inicio?: string; fim?: string}> = ({subindo, titulo, inicio, fim}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const W = 640, H = 300;
	const base = subindo ? [0.85, 0.72, 0.76, 0.5, 0.42, 0.12] : [0.12, 0.22, 0.18, 0.55, 0.66, 0.9];
	const pts = base.map((v, i) => [(i / (base.length - 1)) * W, v * H]);
	// curva suave (Catmull-Rom -> Bezier)
	let d = `M${pts[0][0]} ${pts[0][1]}`;
	for (let i = 0; i < pts.length - 1; i++) {
		const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
		d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
	}
	const prog = interpolate(frame, [4, fps * 1.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const ent = spring({frame, fps, config: {damping: 14}});
	const cor = subindo ? '#22E39A' : '#FF4D6D';
	const id = subindo ? 'gs' : 'gd';
	// posição aproximada da ponta
	const idx = prog * (pts.length - 1);
	const i0 = Math.min(pts.length - 2, Math.floor(idx)), t = idx - i0;
	const ponta = [pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * t, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * t];
	const pulso = 1 + Math.abs(Math.sin(frame / 6)) * 0.6;
	return (
		<div style={{position: 'absolute', left: 90, top: 1330, width: 760, height: 400, borderRadius: 36, padding: 40,
			background: 'linear-gradient(135deg, rgba(255,255,255,0.86), rgba(240,246,255,0.7))', border: '3px solid rgba(255,255,255,0.95)',
			boxShadow: '0 20px 60px rgba(20,30,60,0.25), inset 0 0 40px rgba(255,255,255,0.6)',
			transform: `translateY(${(1 - ent) * 120}px)`, opacity: ent}}>
			<div style={{position: 'absolute', left: 40, top: 18, fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 40, color: '#1B2440'}}>{titulo ?? (subindo ? 'SUBINDO' : 'CAINDO')}</div>
			<div style={{position: 'absolute', right: 36, top: 26, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 22, color: '#7A8099', letterSpacing: 2}}>ILUSTRATIVO</div>
			{inicio && <div style={{position: 'absolute', left: 40, bottom: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, color: '#1B2440'}}>{inicio}</div>}
			{fim && <div style={{position: 'absolute', right: 40, bottom: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, color: cor}}>{fim}</div>}
			<svg width={W} height={H - 40} viewBox={`0 -10 ${W} ${H + 20}`} preserveAspectRatio="none" style={{overflow: 'visible', marginTop: 40}}>
				<defs>
					<linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={cor} stopOpacity={0.45} /><stop offset="100%" stopColor={cor} stopOpacity={0} /></linearGradient>
					<clipPath id={`c${id}`}><rect x={0} y={-20} width={W * prog} height={H + 40} /></clipPath>
					<filter id={`g${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
				</defs>
				{[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={g * H} y2={g * H} stroke="rgba(30,40,70,0.15)" strokeWidth={2} strokeDasharray="6 10" />)}
				<g clipPath={`url(#c${id})`}>
					<path d={`${d} L${W} ${H} L0 ${H} Z`} fill={`url(#a${id})`} />
					<path d={d} fill="none" stroke={cor} strokeWidth={9} strokeLinecap="round" filter={`url(#g${id})`} />
				</g>
				<circle cx={ponta[0]} cy={ponta[1]} r={14 * pulso} fill={cor} opacity={0.25} />
				<circle cx={ponta[0]} cy={ponta[1]} r={10} fill="#fff" stroke={cor} strokeWidth={5} />
			</svg>
		</div>
	);
};

// Frota de aviõezinhos: mostra quantidade. "de" aviões surgem em grade; se "ate" < "de", os excedentes decolam e somem.
export const Frota: React.FC<{de: number; ate?: number; colunas?: number}> = ({de, ate, colunas = 12}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const tam = 66;
	const x0 = (1080 - colunas * (tam + 14)) / 2, y0 = 750;
	const tSurge = fps * 0.9; // tempo para todos surgirem
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: de}).map((_, i) => {
				const ap = frame - (i / de) * tSurge;
				if (ap < 0) return null;
				const s = spring({frame: ap, fps, config: {damping: 12}});
				const col = i % colunas, lin = Math.floor(i / colunas);
				let x = x0 + col * (tam + 14), y = y0 + lin * (tam * 0.5 + 8), rot = 0, op = 1;
				if (ate !== undefined && i >= ate) {
					const parte = frame - tSurge - fps * 0.2 - ((i - ate) / (de - ate)) * fps * 1.0;
					if (parte > 0) {
						const v = parte / fps;
						x += v * 900; y -= v * 700 + v * v * 300; rot = -25; op = Math.max(0, 1 - v * 1.4);
					}
				}
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${rot}deg)`, opacity: op}}>
						<AviaoSVG largura={tam} />
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// "Montanha" de pilhas de cédulas crescendo (para valores bilionários)
const Montanha: React.FC = () => (
	<>
		<SpritePop src="098-real-parede-macos" x={-20} y={1380} w={460} atraso={2} />
		<SpritePop src="091-real-monte-grande" x={380} y={1470} w={420} atraso={8} />
		<SpritePop src="086-real-torre-macos" x={790} y={1300} w={230} atraso={13} />
		<SpritePop src="088-real-piramide-macos" x={160} y={1620} w={380} atraso={18} />
		<SpritePop src="097-real-maco-vazando" x={560} y={1700} w={300} atraso={24} />
	</>
)

const Carimbo: React.FC<{texto?: string}> = ({texto = 'FALIU'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const f = frame - 8;
	if (f < 0) return null;
	const s = interpolate(spring({frame: f, fps, config: {damping: 9, stiffness: 220}}), [0, 1], [3, 1]);
	const op = interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
	const tremor = f < 8 ? Math.sin(f * 3) * (8 - f) : 0;
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', transform: `translateX(${tremor}px)`}}>
			<div style={{marginTop: -300, transform: `scale(${s}) rotate(-12deg)`, opacity: op, border: '16px solid #D32F2F', borderRadius: 24, padding: '10px 50px', color: '#D32F2F', fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 170, letterSpacing: 8, background: 'rgba(255,255,255,0.75)'}}>{texto}</div>
		</AbsoluteFill>
	);
};

const Confete: React.FC = () => {
	const frame = useCurrentFrame();
	const cores = ['#FFC400', '#E53935', '#1F5FBF', '#2E9E4F', '#9C27B0'];
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: 60}).map((_, i) => {
				const ang = random(`a${i}`) * Math.PI - Math.PI;
				const v = 25 + random(`v${i}`) * 30;
				const x = 540 + Math.cos(ang) * v * frame * 0.6;
				const y = 900 + Math.sin(ang) * v * frame * 0.6 + frame * frame * 0.35;
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18, height: 30, background: cores[i % cores.length], transform: `rotate(${frame * 12 + i * 40}deg)`}} />;
			})}
		</AbsoluteFill>
	);
};

const Calendario: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: 7}).map((_, i) => {
				const f = frame - i * 5;
				if (f < 0) return null;
				return (
					<div key={i} style={{position: 'absolute', left: 80 + i * 20, top: 1450 + f * f * 0.5, transform: `rotate(${f * 4 - 20}deg)`, width: 150, height: 170, background: '#fff', border: '5px solid #111', borderTop: '34px solid #E53935', borderRadius: 10, fontFamily: 'Inter', fontWeight: 900, fontSize: 70, textAlign: 'center', lineHeight: '130px', opacity: interpolate(f, [0, 30], [1, 0], {extrapolateRight: 'clamp'})}}>{(i * 4 + 3) % 31}</div>
				);
			})}
		</AbsoluteFill>
	);
};

const Alerta: React.FC = () => {
	const frame = useCurrentFrame();
	const op = 0.18 + Math.abs(Math.sin(frame / 5)) * 0.22;
	return <AbsoluteFill style={{boxShadow: `inset 0 0 220px 60px rgba(229,57,53,${op})`, pointerEvents: 'none'}} />;
};

export const Efeitos: React.FC<{lista?: Efeito[]; textoCarimbo?: string; grafico?: {titulo?: string; inicio?: string; fim?: string}}> = ({lista, textoCarimbo, grafico}) => {
	if (!lista?.length) return null;
	return (
		<>
			{lista.map((e, i) => {
				switch (e) {
					case 'dinheiro': return <React.Fragment key={i}><CedulasCaindo src="elementos/real-200.jpg" /><FotoDinheiro /></React.Fragment>;
					case 'moedas': return <Dinheiro key={i} tipo="moeda" />;
					case 'dolares': return <React.Fragment key={i}><SpritesCaindo /><SpritePop src="14-monte-macos" x={40} y={1420} w={430} atraso={6} /><SpritePop src="19-bloco-macos" x={520} y={1360} w={300} atraso={14} /><SpritePop src="17-rolos-notas-3" x={300} y={1560} w={260} atraso={22} /></React.Fragment>;
					case 'reais': return <CedulasCaindo key={i} src="elementos/real-200.jpg" />;
					case 'filme': return <Filme key={i} />;
					case 'vhs': return <VhsCaindo key={i} />;
					case 'play': return <Play key={i} />;
					case 'chinelos': return <ChinelosCaindo key={i} />;
					case 'parede-chinelos': return <ParedeChinelos key={i} />;
					case 'mapa': return <Mapa key={i} />;
					case 'misterio': return <Misterio key={i} />;
					case 'pilha': return <FotoDinheiro key={i} />;
					case 'montanha': return <React.Fragment key={i}><CedulasCaindo src="elementos/real-200.jpg" n={10} /><Montanha /></React.Fragment>;
					case 'aviao': return <Aviaozinho key={i} />;
					case 'avioes': return <React.Fragment key={i}><Aviaozinho indice={0} /><Aviaozinho indice={2} /></React.Fragment>;
					case 'queda': return <Grafico key={i} subindo={false} {...grafico} />;
					case 'subida': return <Grafico key={i} subindo {...grafico} />;
					case 'carimbo': return <Carimbo key={i} texto={textoCarimbo} />;
					case 'confete': return <Confete key={i} />;
					case 'calendario': return <Calendario key={i} />;
					case 'alerta': return <Alerta key={i} />;
					default: return null;
				}
			})}
		</>
	);
};
