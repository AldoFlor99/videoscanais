import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Mascote, Pose} from './Mascote';

// Um episódio é descrito por um JSON (public/episodios/<slug>.json) que o Diretor de cenas gera.
export type Cena = {
	inicio: number; // segundos
	fim: number;
	tipo: 'imagem' | 'mascote' | 'numero';
	imagem?: string; // caminho em public/, ex: "episodios/varig/01.jpg"
	credito?: string; // atribuição exigida pela licença
	movimento?: 'zoom-in' | 'zoom-out' | 'pan-esq' | 'pan-dir';
	pose?: Pose;
	poseAnterior?: Pose;
	mascoteCanto?: boolean; // mascote pequeno no canto por cima de uma imagem
	numero?: string; // tipo "numero": texto grande no centro
	rotulo?: string; // linha menor abaixo do número
};
export type Palavra = {texto: string; inicio: number; fim: number; destaque?: boolean};
export type EpisodioProps = {
	titulo: string; // gancho fixo no topo nos primeiros segundos
	audio?: string;
	cor: string; // cor de destaque do episódio
	cenas: Cena[];
	palavras: Palavra[];
	duracao: number;
};

const FUNDO = '#F4EFE6';

const Movimento: React.FC<{cena: Cena; children: React.ReactNode}> = ({cena, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const total = (cena.fim - cena.inicio) * fps;
	const p = frame / total;
	let tf = '';
	switch (cena.movimento ?? 'zoom-in') {
		case 'zoom-in': tf = `scale(${1.05 + p * 0.15})`; break;
		case 'zoom-out': tf = `scale(${1.2 - p * 0.15})`; break;
		case 'pan-esq': tf = `scale(1.2) translateX(${4 - p * 8}%)`; break;
		case 'pan-dir': tf = `scale(1.2) translateX(${-4 + p * 8}%)`; break;
	}
	return <AbsoluteFill style={{transform: tf}}>{children}</AbsoluteFill>;
};

const CenaView: React.FC<{cena: Cena; cor: string}> = ({cena, cor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	// corte com "punch": entra levemente maior, sem congelar no fim (o movimento continua até o último frame)
	const punch = interpolate(frame, [0, 6], [1.06, 1], {extrapolateRight: 'clamp'});
	const flash = interpolate(frame, [0, 4], [0.35, 0], {extrapolateRight: 'clamp'});
	if (cena.tipo === 'imagem') {
		return (
			<AbsoluteFill style={{backgroundColor: '#000', transform: `scale(${punch})`}}>
				<Movimento cena={cena}>
					<Img src={staticFile(cena.imagem!)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</Movimento>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />
				{cena.mascoteCanto && (
					<div style={{position: 'absolute', right: 30, bottom: 150}}>
						<Mascote pose={cena.pose ?? 'apontando'} poseAnterior={cena.poseAnterior} tamanho={260} />
					</div>
				)}
				{cena.credito && (
					<div style={{position: 'absolute', left: 24, bottom: 24, color: '#fff', opacity: 0.75, fontSize: 22, fontFamily: 'Inter, sans-serif'}}>
						{cena.credito}
					</div>
				)}
				<AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
			</AbsoluteFill>
		);
	}
	if (cena.tipo === 'numero') {
		const s = spring({frame, fps, config: {damping: 9}});
		return (
			<AbsoluteFill style={{backgroundColor: FUNDO, alignItems: 'center', justifyContent: 'center', transform: `scale(${punch})`}}>
				<div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 190, color: cor, transform: `scale(${s})`, textAlign: 'center', lineHeight: 1}}>
					{cena.numero}
				</div>
				{cena.rotulo && <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 64, color: '#111', marginTop: 30, textAlign: 'center', padding: '0 60px'}}>{cena.rotulo}</div>}
				<div style={{position: 'absolute', left: 40, bottom: 20}}>
					<Mascote pose={cena.pose ?? 'chocado'} poseAnterior={cena.poseAnterior} tamanho={300} />
				</div>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{backgroundColor: FUNDO, alignItems: 'center', justifyContent: 'center', transform: `scale(${punch})`}}>
			<div style={{position: 'absolute', top: 1110, width: 700, height: 8, background: '#111', borderRadius: 4}} />
			<div style={{position: 'absolute', top: 330}}>
				<Mascote pose={cena.pose ?? 'explicando'} poseAnterior={cena.poseAnterior} falando tamanho={620} />
			</div>
		</AbsoluteFill>
	);
};

const Legendas: React.FC<{palavras: Palavra[]; cor: string}> = ({palavras, cor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	// agrupa em blocos de até 3 palavras e mostra o bloco atual, com a palavra falada em destaque
	const blocos: Palavra[][] = [];
	palavras.forEach((p, i) => {
		if (i % 3 === 0) blocos.push([]);
		blocos[blocos.length - 1].push(p);
	});
	const bloco = blocos.find((b) => t >= b[0].inicio && t < (b[b.length - 1].fim + 0.15));
	if (!bloco) return null;
	const entrada = spring({frame: frame - Math.round(bloco[0].inicio * fps), fps, config: {damping: 14}});
	return (
		<div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', padding: '0 60px', transform: `scale(${0.85 + entrada * 0.15})`}}>
			{bloco.map((p, i) => {
				const ativa = t >= p.inicio && t < p.fim + 0.05;
				return (
					<span key={i} style={{
						fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 96, textTransform: 'uppercase',
						color: p.destaque ? cor : '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
						margin: '0 24px', display: 'inline-block', transform: ativa ? 'scale(1.12)' : 'scale(1)',
					}}>{p.texto}</span>
				);
			})}
		</div>
	);
};

export const Episodio: React.FC<EpisodioProps> = ({titulo, audio, cor, cenas, palavras}) => {
	const {fps} = useVideoConfig();
	const frame = useCurrentFrame();
	const tituloOp = interpolate(frame, [0, 6, 3 * fps, 3 * fps + 8], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{backgroundColor: FUNDO}}>
			{cenas.map((c, i) => (
				<Sequence key={i} from={Math.round(c.inicio * fps)} durationInFrames={Math.max(1, Math.round((c.fim - c.inicio) * fps))}>
					<CenaView cena={c} cor={cor} />
				</Sequence>
			))}
			<div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: tituloOp}}>
				<span style={{background: cor, color: '#111', fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 78, padding: '14px 30px', borderRadius: 18, textTransform: 'uppercase', boxShadow: '0 10px 0 #111'}}>{titulo}</span>
			</div>
			<Legendas palavras={palavras} cor={cor} />
			{audio && <Audio src={staticFile(audio)} />}
		</AbsoluteFill>
	);
};
