import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig, spring} from 'remotion';

// "Tico", o mascote do canal: stickman analista com óculos redondos e gravata amarela.
// Poses reaproveitáveis. Todas as coordenadas num viewBox 200x300.
export type Pose =
	| 'neutro'
	| 'apontando'
	| 'chocado'
	| 'pensando'
	| 'comemorando'
	| 'cabisbaixo'
	| 'explicando'
	| 'professor';

type Membros = {
	bracoE: [number, number, number, number]; // ombro->cotovelo->mão (x1,y1 = cotovelo, x2,y2 = mão)
	bracoD: [number, number, number, number];
	pernaE: [number, number, number, number];
	pernaD: [number, number, number, number];
	cabecaY: number;
	boca: 'reta' | 'sorriso' | 'o' | 'triste';
	sobrancelha: number; // -1 brava, 0 normal, 1 surpresa
};

const POSES: Record<Pose, Membros> = {
	neutro: {bracoE: [80, 150, 78, 190], bracoD: [120, 150, 122, 190], pernaE: [90, 235, 85, 285], pernaD: [110, 235, 115, 285], cabecaY: 0, boca: 'reta', sobrancelha: 0},
	apontando: {bracoE: [80, 150, 78, 190], bracoD: [140, 115, 185, 95], pernaE: [90, 235, 85, 285], pernaD: [110, 235, 115, 285], cabecaY: 0, boca: 'sorriso', sobrancelha: 0},
	chocado: {bracoE: [65, 105, 70, 60], bracoD: [135, 105, 130, 60], pernaE: [85, 235, 72, 285], pernaD: [115, 235, 128, 285], cabecaY: -6, boca: 'o', sobrancelha: 1},
	pensando: {bracoE: [80, 150, 78, 190], bracoD: [130, 140, 108, 78], pernaE: [90, 235, 85, 285], pernaD: [110, 235, 115, 285], cabecaY: 2, boca: 'reta', sobrancelha: -0.5},
	comemorando: {bracoE: [62, 95, 55, 45], bracoD: [138, 95, 145, 45], pernaE: [85, 235, 75, 280], pernaD: [115, 235, 125, 280], cabecaY: -8, boca: 'sorriso', sobrancelha: 1},
	cabisbaixo: {bracoE: [85, 160, 88, 200], bracoD: [115, 160, 112, 200], pernaE: [93, 240, 90, 285], pernaD: [107, 240, 110, 285], cabecaY: 10, boca: 'triste', sobrancelha: -1},
	professor: {bracoE: [75, 150, 88, 185], bracoD: [138, 112, 168, 68], pernaE: [90, 235, 85, 285], pernaD: [110, 235, 115, 285], cabecaY: -3, boca: 'sorriso', sobrancelha: 0.4},
	explicando: {bracoE: [70, 140, 50, 125], bracoD: [130, 140, 150, 125], pernaE: [90, 235, 85, 285], pernaD: [110, 235, 115, 285], cabecaY: 0, boca: 'sorriso', sobrancelha: 0},
};

const lerp = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t) as any;

export const Mascote: React.FC<{
	pose: Pose;
	poseAnterior?: Pose;
	falando?: boolean;
	tamanho?: number;
	cor?: string;
	varinha?: boolean; // varinha de professor na mão direita
	espelhado?: boolean; // vira o boneco para a esquerda
}> = ({pose, poseAnterior, falando = false, tamanho = 600, cor = '#111', varinha = false, espelhado = false}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = poseAnterior ? spring({frame, fps, config: {damping: 12, mass: 0.6}}) : 1;
	const A = POSES[poseAnterior ?? pose];
	const B = POSES[pose];
	const m: Membros = {
		bracoE: lerp(A.bracoE, B.bracoE, t),
		bracoD: lerp(A.bracoD, B.bracoD, t),
		pernaE: lerp(A.pernaE, B.pernaE, t),
		pernaD: lerp(A.pernaD, B.pernaD, t),
		cabecaY: A.cabecaY + (B.cabecaY - A.cabecaY) * t,
		boca: t > 0.5 ? B.boca : A.boca,
		sobrancelha: A.sobrancelha + (B.sobrancelha - A.sobrancelha) * t,
	};
	// respiração e piscada
	const resp = Math.sin(frame / 12) * 2;
	const piscando = frame % 90 > 84;
	const bocaAberta = falando ? Math.abs(Math.sin(frame / 2.3)) * 9 : 0;
	const hy = 62 + m.cabecaY + resp;
	const sw = 7;

	const boca = () => {
		if (falando) return <ellipse cx={100} cy={hy + 20} rx={8} ry={2 + bocaAberta / 2} fill={cor} />;
		if (m.boca === 'o') return <circle cx={100} cy={hy + 21} r={7} fill="none" stroke={cor} strokeWidth={4} />;
		if (m.boca === 'sorriso') return <path d={`M88 ${hy + 16} Q100 ${hy + 28} 112 ${hy + 16}`} fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round" />;
		if (m.boca === 'triste') return <path d={`M88 ${hy + 25} Q100 ${hy + 15} 112 ${hy + 25}`} fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round" />;
		return <line x1={90} y1={hy + 20} x2={110} y2={hy + 20} stroke={cor} strokeWidth={4} strokeLinecap="round" />;
	};

	const ombro = 110 + resp;
	const quadril = 210 + resp / 2;
	return (
		<svg width={tamanho} height={tamanho * 1.5} viewBox="0 0 200 300" style={{overflow: 'visible', transform: espelhado ? 'scaleX(-1)' : undefined}}>
			<g stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
				{/* corpo */}
				<line x1={100} y1={hy + 38} x2={100} y2={quadril} />
				{/* braços */}
				<polyline points={`100,${ombro} ${m.bracoE[0]},${m.bracoE[1]} ${m.bracoE[2]},${m.bracoE[3]}`} />
				<polyline points={`100,${ombro} ${m.bracoD[0]},${m.bracoD[1]} ${m.bracoD[2]},${m.bracoD[3]}`} />
				{/* pernas */}
				<polyline points={`100,${quadril} ${m.pernaE[0]},${m.pernaE[1]} ${m.pernaE[2]},${m.pernaE[3]}`} />
				<polyline points={`100,${quadril} ${m.pernaD[0]},${m.pernaD[1]} ${m.pernaD[2]},${m.pernaD[3]}`} />
			</g>
			{varinha && (() => {
				const [ex, ey, hx, hy2] = m.bracoD;
				const dx = hx - ex, dy = hy2 - ey; const len = Math.hypot(dx, dy) || 1;
				const balanco = Math.sin(frame / 6) * 0.08;
				const ang = Math.atan2(dy, dx) + balanco;
				const L = 95;
				const tx = hx + Math.cos(ang) * L, ty = hy2 + Math.sin(ang) * L;
				return (
					<g>
						<line x1={hx - Math.cos(ang) * 10} y1={hy2 - Math.sin(ang) * 10} x2={tx} y2={ty} stroke="#7A4A1E" strokeWidth={5} strokeLinecap="round" />
						<circle cx={tx} cy={ty} r={5} fill="#E53935" />
					</g>
				);
			})()}
			{/* gravata amarela (marca fixa) */}
			<path d={`M100 ${hy + 40} L92 ${hy + 50} L100 ${hy + 95} L108 ${hy + 50} Z`} fill="#FFC400" stroke={cor} strokeWidth={3} />
			{/* cabeça */}
			<circle cx={100} cy={hy} r={38} fill="#fff" stroke={cor} strokeWidth={sw} />
			{/* óculos redondos */}
			<g stroke={cor} strokeWidth={3.5} fill="none">
				<circle cx={86} cy={hy - 4} r={11} />
				<circle cx={114} cy={hy - 4} r={11} />
				<line x1={97} y1={hy - 4} x2={103} y2={hy - 4} />
			</g>
			{/* olhos */}
			{piscando ? (
				<g stroke={cor} strokeWidth={3}>
					<line x1={81} y1={hy - 4} x2={91} y2={hy - 4} />
					<line x1={109} y1={hy - 4} x2={119} y2={hy - 4} />
				</g>
			) : (
				<g fill={cor}>
					<circle cx={86} cy={hy - 4} r={3.5} />
					<circle cx={114} cy={hy - 4} r={3.5} />
				</g>
			)}
			{/* sobrancelhas */}
			<g stroke={cor} strokeWidth={4} strokeLinecap="round">
				<line x1={78} y1={hy - 20 - m.sobrancelha * 5} x2={94} y2={hy - 20 + m.sobrancelha * -2 + (m.sobrancelha < 0 ? 4 : 0)} />
				<line x1={106} y1={hy - 20 + m.sobrancelha * -2 + (m.sobrancelha < 0 ? 4 : 0)} x2={122} y2={hy - 20 - m.sobrancelha * 5} />
			</g>
			{boca()}
		</svg>
	);
};

export const entradaPop = (frame: number, fps: number) =>
	interpolate(spring({frame, fps, config: {damping: 10}}), [0, 1], [0.6, 1]);
