import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
// Molas de forma fechada do kit do curso (função pura do tempo)
// @ts-ignore
import {spring as mola, clamp} from './molas.js';

// Protótipo de texto cinético (gancho da Varig, 0–11,3 s), sincronizado com palavras.json.
// Técnicas: palavra caindo com mola · marca-texto que se desenha · número em roleta ·
// palavra gigante em cascata · sublinhado que se desenha · transições empurrar / máscara circular.

type P = {texto: string; inicio: number; fim: number};
const FONTE = 'Inter, sans-serif';
const TINTA = '#16161A';
const AMARELO = '#FFC83D';
const FUNDO = '#F6F1E7';
const RAPIDO: [number, number] = [320, 30];
const PADRAO: [number, number] = [170, 26];
const PESADO: [number, number] = [90, 20];
const BRINCA: [number, number] = [220, 12];

const useT = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return frame / fps;
};

// Palavra que cai de cima com mola + leve rotação que assenta
const Palavra: React.FC<{p: P; t: number; tamanho: number; cor?: string; destaque?: boolean}> = ({p, t, tamanho, cor = TINTA, destaque}) => {
	const s = mola(t - p.inicio + 0.05, ...BRINCA);
	const y = (1 - s) * -120;
	const rot = (1 - s) * -8;
	const op = clamp((t - p.inicio + 0.05) / 0.06);
	const marca = destaque ? mola(t - p.inicio - 0.08, ...RAPIDO) : 0;
	return (
		<span style={{display: 'inline-block', position: 'relative', margin: `0 ${tamanho * 0.14}px`, transform: `translateY(${y}px) rotate(${rot}deg)`, opacity: op}}>
			{destaque && (
				<span style={{position: 'absolute', left: -12, right: -12, top: '18%', bottom: '8%', background: AMARELO, transform: `scaleX(${marca}) skewX(-8deg)`, transformOrigin: 'left center', borderRadius: 10, zIndex: 0}} />
			)}
			<span style={{position: 'relative', zIndex: 1, fontFamily: FONTE, fontWeight: 900, fontSize: tamanho, color: cor, letterSpacing: -2, textTransform: 'uppercase'}}>{p.texto}</span>
		</span>
	);
};

// Dígito de roleta (placar): rola verticalmente até o valor
const Digito: React.FC<{alvo: string; t: number; atraso: number; tamanho: number}> = ({alvo, t, atraso, tamanho}) => {
	if (!/[0-9]/.test(alvo)) return <span style={{display: 'inline-block', fontSize: tamanho, fontWeight: 900, fontFamily: FONTE}}>{alvo}</span>;
	const d = Number(alvo);
	const voltas = 2 + d / 10; // gira duas voltas e para no dígito
	const s = mola(t - atraso, ...PESADO);
	const pos = s * voltas * 10; // em "dígitos"
	const h = tamanho * 1.05;
	return (
		<span style={{display: 'inline-block', height: h, overflow: 'hidden', verticalAlign: 'top'}}>
			<span style={{display: 'block', transform: `translateY(${-(pos % 10) * h}px)`}}>
				{Array.from({length: 11}).map((_, i) => (
					<span key={i} style={{display: 'block', height: h, lineHeight: `${h}px`, fontSize: tamanho, fontWeight: 900, fontFamily: FONTE}}>{i % 10}</span>
				))}
			</span>
		</span>
	);
};

// Bloco 1 (0–2,4): "Ela venceu o governo na Justiça" — palavras caindo, JUSTIÇA com marca-texto
const Bloco1: React.FC<{palavras: P[]}> = ({palavras}) => {
	const t = useT();
	const ps = palavras.filter((p) => p.inicio < 2.3);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: 70}}>
			<div style={{textAlign: 'center', lineHeight: 1.15, transform: `scale(${1 + t * 0.02})`}}>
				{ps.map((p, i) => <Palavra key={i} p={p} t={t} tamanho={i === ps.length - 1 ? 150 : 118} destaque={/JUSTI/i.test(p.texto)} />)}
			</div>
		</AbsoluteFill>
	);
};

// Bloco 2 (2,4–6,3): número em roleta "R$ 4,5 BI" + rótulo que se desenha
const Bloco2: React.FC<{inicio: number}> = ({inicio}) => {
	const t = useT() + inicio;
	const entra = mola(t - 2.45, ...PADRAO);
	const sub = mola(t - 3.0, ...RAPIDO);
	const texto = 'R$4,5';
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: FONTE, fontWeight: 800, fontSize: 64, color: TINTA, opacity: clamp((t - 2.5) / 0.15), transform: `translateY(${(1 - entra) * 40}px)`, marginBottom: 10}}>UM ACORDO DE CERCA DE</div>
			<div style={{display: 'flex', alignItems: 'flex-start', color: TINTA, transform: `scale(${0.7 + entra * 0.3})`}}>
				{texto.split('').map((c, i) => <Digito key={i} alvo={c} t={t} atraso={2.6 + i * 0.12} tamanho={250} />)}
				<span style={{fontFamily: FONTE, fontWeight: 900, fontSize: 250, lineHeight: '262px', marginLeft: 20, color: '#2F9E5B', transform: `scale(${mola(t - 4.85, ...BRINCA)})`, display: 'inline-block'}}>BI</span>
			</div>
			<svg width={760} height={40} style={{marginTop: 10}}>
				<path d="M10 25 Q380 5 750 22" stroke={AMARELO} strokeWidth={18} strokeLinecap="round" fill="none" strokeDasharray={760} strokeDashoffset={760 * (1 - sub)} />
			</svg>
			<div style={{fontFamily: FONTE, fontWeight: 800, fontSize: 64, color: TINTA, marginTop: 10, opacity: clamp((t - 5.4) / 0.15), transform: `translateY(${(1 - mola(t - 5.4, ...PADRAO)) * 40}px)`}}>DE REAIS</div>
		</AbsoluteFill>
	);
};

// Bloco 3 (6,3–8,1): "SÓ TINHA UM" pequeno + "PROBLEMA" gigante em cascata de letras, com tremor
const Bloco3: React.FC<{inicio: number}> = ({inicio}) => {
	const t = useT() + inicio;
	const letras = 'PROBLEMA'.split('');
	const impacto = t > 7.2 && t < 7.5 ? Math.sin(t * 90) * (7.5 - t) * 40 : 0;
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: TINTA, transform: `translateX(${impacto}px)`}}>
			<div style={{fontFamily: FONTE, fontWeight: 800, fontSize: 70, color: '#fff', marginBottom: 20, opacity: clamp((t - 6.4) / 0.1), letterSpacing: 6}}>SÓ TINHA UM</div>
			<div style={{display: 'flex'}}>
				{letras.map((l, i) => {
					const s = mola(t - 7.15 - i * 0.04, ...BRINCA);
					return <span key={i} style={{display: 'inline-block', fontFamily: FONTE, fontWeight: 900, fontSize: 165, color: AMARELO, transform: `translateY(${(1 - s) * 300}px) scaleY(${0.6 + s * 0.4})`, opacity: clamp(s * 3)}}>{l}</span>;
				})}
			</div>
		</AbsoluteFill>
	);
};

// Bloco 4 (8,1–11,3): frase deslizando em linhas + AVIÃO com sublinhado desenhando e ponto de interrogação
const Bloco4: React.FC<{palavras: P[]; inicio: number}> = ({palavras, inicio}) => {
	const t = useT() + inicio;
	// regra: no máximo 3 linhas na tela. "E ele explica" fica só na voz; a tela mostra o essencial.
	const ps = palavras.filter((p) => p.inicio >= 8.85 && p.inicio < 11.1);
	const linhas = [ps.slice(0, 3), ps.slice(3, 6), ps.slice(6)];
	const sub = mola(t - 10.75, ...RAPIDO);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: 60}}>
			{linhas.map((l, li) => (
				<div key={li} style={{textAlign: 'center', lineHeight: 1.1, marginBottom: 10}}>
					{l.map((p, i) => <Palavra key={i} p={p} t={t} tamanho={li === 2 ? 150 : 92} cor={li === 2 ? '#2563EB' : TINTA} />)}
				</div>
			))}
			<svg width={560} height={40}>
				<path d="M10 20 L550 20" stroke="#2563EB" strokeWidth={14} strokeLinecap="round" strokeDasharray={560} strokeDashoffset={560 * (1 - sub)} />
			</svg>
			<div style={{fontFamily: FONTE, fontWeight: 900, fontSize: 220, color: AMARELO, WebkitTextStroke: '8px #16161A', paintOrder: 'stroke fill', transform: `scale(${mola(t - 10.95, ...BRINCA)}) rotate(${Math.sin(t * 6) * 8}deg)`}}>?</div>
		</AbsoluteFill>
	);
};

// Transições sem clarão: empurrar para cima e máscara circular
const Empurra: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const entra = mola(t, ...PADRAO);
	const sai = mola(t - (dur - 0.25), ...RAPIDO);
	return <AbsoluteFill style={{transform: `translateY(${(1 - entra) * 1920 - sai * 1920}px)`}}>{children}</AbsoluteFill>;
};
const Circulo: React.FC<{children: React.ReactNode}> = ({children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const r = mola(frame / fps, ...PADRAO) * 1200;
	return <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 50%)`}}>{children}</AbsoluteFill>;
};

export const TextoCinetico: React.FC<{palavras: P[]}> = ({palavras}) => {
	const {fps} = useVideoConfig();
	const f = (s: number) => Math.round(s * fps);
	return (
		<AbsoluteFill style={{backgroundColor: FUNDO}}>
			<Sequence from={0} durationInFrames={f(2.45)}><Bloco1 palavras={palavras} /></Sequence>
			<Sequence from={f(2.2)} durationInFrames={f(4.2)}><Empurra dur={4.2}><Bloco2 inicio={2.2} /></Empurra></Sequence>
			<Sequence from={f(6.3)} durationInFrames={f(1.85)}><Circulo><Bloco3 inicio={6.3} /></Circulo></Sequence>
			<Sequence from={f(8.05)} durationInFrames={f(3.25)}><Circulo><AbsoluteFill style={{backgroundColor: FUNDO}}><Bloco4 palavras={palavras} inicio={8.05} /></AbsoluteFill></Circulo></Sequence>
			<Audio src={staticFile('episodios/varig/narracao.mp3')} endAt={f(11.3)} />
			<Sequence from={f(7.15)}><Audio src={staticFile('sons/tum.wav')} volume={0.3} /></Sequence>
			{[2.2, 6.3, 8.05].map((s) => <Sequence key={s} from={f(s)}><Audio src={staticFile('sons/whoosh.wav')} volume={0.12} /></Sequence>)}
			<Sequence from={f(4.6)}><Audio src={staticFile('sons/plim.wav')} volume={0.1} /></Sequence>
		</AbsoluteFill>
	);
};
