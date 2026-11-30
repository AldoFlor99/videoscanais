import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Mascote, Pose} from './Mascote';
import {AviaoSVG, ChineloCfg, ChineloHeroi, Camera, Efeito, Efeitos, Frota, Fundo, FundoAnimado, PALETA, Pilha} from './Efeitos';

// Um episódio é descrito por um JSON (public/episodios/<slug>/episodio.json) que o Diretor de cenas gera.
// O Tico é o apresentador: aparece em quase todas as cenas, fala (boca sincronizada com a narração)
// e interage com fotos, números e etiquetas que surgem na tela.
export type Etiqueta = {texto: string; em: number; x?: number; y?: number; cor?: string}; // em = segundos desde o início da cena
export type Cena = {
	inicio: number; // segundos (absoluto)
	fim: number;
	// imagem: foto em tela cheia (Tico pequeno no canto se mascoteCanto)
	// quadro: foto num quadro/polaroid e o Tico ao lado apontando com a varinha
	// numero: número gigante + Tico reagindo
	// mascote: só o Tico, grande, falando
	tipo: 'imagem' | 'quadro' | 'numero' | 'mascote' | 'video';
	video?: string; // tipo 'video': clipe pronto (ex.: render 3D), sem som
	videoInicio?: number; // segundos do clipe onde começar
	imagem?: string;
	credito?: string;
	movimento?: 'zoom-in' | 'zoom-out' | 'pan-esq' | 'pan-dir';
	pose?: Pose;
	poseAnterior?: Pose;
	varinha?: boolean;
	mascoteCanto?: boolean;
	numero?: string;
	rotulo?: string;
	legendaQuadro?: string; // texto escrito embaixo da polaroid (ex.: "1927")
	etiquetas?: Etiqueta[];
	efeitos?: Efeito[]; // dinheiro, moedas, aviao, avioes, queda, subida, carimbo, confete, calendario, alerta
	textoCarimbo?: string;
	grafico?: {titulo?: string; inicio?: string; fim?: string};
	fundo?: Fundo; // {cor: 0-5, padrao: bolinhas|raios|grade|listras}; padrão automático por cena
	frota?: {de: number; ate?: number; colunas?: number}; // aviõezinhos mostrando quantidade
	chinelo?: ChineloCfg; // chinelo grande na parte de baixo da cena
	acao?: 'voa-aviao' | 'pula' | 'cai' | 'no-dinheiro'; // o Tico participa da cena
	contagem?: {de: number; ate: number; prefixo?: string; sufixo?: string}; // número que conta na tela
};
export type Palavra = {texto: string; inicio: number; fim: number; destaque?: boolean};
export type EpisodioProps = {
	titulo: string;
	audio?: string;
	cor: string;
	cenas: Cena[];
	palavras: Palavra[];
	duracao: number;
};

const FUNDO = '#F4EFE6';
const FONTE = 'Inter, sans-serif';
const FalaCtx = createContext<Palavra[]>([]);

// O Tico fala quando há uma palavra sendo dita neste instante (pausas curtas entre palavras não fecham a boca)
const useFalando = () => {
	const palavras = useContext(FalaCtx);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return {palavras, fps, frame};
};

const Tico: React.FC<{cena: Cena; tamanho: number; padrao: Pose; varinha?: boolean; espelhado?: boolean}> = ({cena, tamanho, padrao, varinha, espelhado}) => {
	const {palavras, fps, frame} = useFalando();
	const t = cena.inicio + frame / fps;
	const falando = palavras.some((p) => t >= p.inicio - 0.03 && t <= p.fim + 0.08);
	const entrada = spring({frame, fps, config: {damping: 11}});
	const dur = (cena.fim - cena.inicio) * fps;
	let tf = `translateY(${(1 - entrada) * 60}px)`;
	let pose: Pose = cena.pose ?? padrao;
	if (cena.acao === 'pula') {
		tf += ` translateY(${-Math.abs(Math.sin(frame / 5)) * 110}px)`;
		pose = 'comemorando';
	}
	if (cena.acao === 'cai') {
		const cai = spring({frame: frame - dur * 0.25, fps, config: {damping: 8, mass: 0.7}});
		const levanta = spring({frame: frame - dur * 0.7, fps, config: {damping: 10}});
		const q = cai - levanta;
		tf += ` translateY(${q * 60}px) rotate(${q * -38}deg)`;
		if (q > 0.3) pose = 'chocado';
	}
	return (
		<div style={{transform: tf, transformOrigin: 'bottom center'}}>
			<Mascote pose={pose} poseAnterior={cena.acao ? undefined : cena.poseAnterior} falando={falando} tamanho={tamanho} varinha={varinha ?? cena.varinha} espelhado={espelhado} />
		</div>
	);
};

const Movimento: React.FC<{cena: Cena; children: React.ReactNode}> = ({cena, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = frame / ((cena.fim - cena.inicio) * fps);
	let tf = '';
	switch (cena.movimento ?? 'zoom-in') {
		case 'zoom-in': tf = `scale(${1.05 + p * 0.15})`; break;
		case 'zoom-out': tf = `scale(${1.2 - p * 0.15})`; break;
		case 'pan-esq': tf = `scale(1.2) translateX(${4 - p * 8}%)`; break;
		case 'pan-dir': tf = `scale(1.2) translateX(${-4 + p * 8}%)`; break;
	}
	return <AbsoluteFill style={{transform: tf}}>{children}</AbsoluteFill>;
};

const Etiquetas: React.FC<{lista?: Etiqueta[]; cor: string; evitarCentro?: boolean}> = ({lista, cor, evitarCentro}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (!lista) return null;
	return (
		<>
			{lista.map((e, i) => {
				const f = frame - Math.round(e.em * fps);
				if (f < 0) return null;
				const s = spring({frame: f, fps, config: {damping: 8, mass: 0.5}});
				const rot = ((i % 2) * 2 - 1) * 4;
				// nas cenas com o Tico grande no centro, selos vão para os cantos (nunca em cima da cabeça)
				// cenas com o Tico grande: selos no topo, encostados nas laterais (nunca cortados, nunca na cabeça)
				const lado = i % 2 === 0 ? 'esq' : 'dir';
				const topoPx = 110 + i * 125;
				return (
					<div key={i} style={{
						position: 'absolute',
						...(evitarCentro
							? {[lado === 'esq' ? 'left' : 'right']: 40, top: topoPx, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: lado === 'esq' ? 'left center' : 'right center'}
							: {left: `${e.x ?? 50}%`, top: `${e.y ?? 20}%`, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`}),
						maxWidth: 1000,
						background: e.cor ?? cor, color: '#111', fontFamily: FONTE, fontWeight: 900, fontSize: 64,
						padding: '12px 28px', borderRadius: 16, border: '6px solid #111', boxShadow: '8px 8px 0 #111',
						textTransform: 'uppercase', whiteSpace: 'nowrap',
					}}>{e.texto}</div>
				);
			})}
		</>
	);
};

const Credito: React.FC<{texto?: string; claro?: boolean}> = ({texto, claro}) =>
	texto ? (
		<div style={{position: 'absolute', left: 24, bottom: 24, color: claro ? '#fff' : '#333', opacity: 0.8, fontSize: 22, fontFamily: FONTE}}>{texto}</div>
	) : null;

const PADROES: Fundo['padrao'][] = ['bolinhas', 'raios', 'grade', 'listras'];
const SFX: React.FC<{cena: Cena; indice: number}> = ({cena, indice}) => {
	const {fps} = useVideoConfig();
	const fx = cena.efeitos ?? [];
	const temDinheiro = fx.some((e) => ['dinheiro', 'montanha', 'reais', 'dolares', 'moedas'].includes(e));
	return (
		<>
			{indice > 0 && <Audio src={staticFile('sons/whoosh.wav')} volume={0.12} />}
			{(cena.etiquetas ?? []).map((e, i) => (
				<Sequence key={i} from={Math.round(e.em * fps)}><Audio src={staticFile('sons/plim.wav')} volume={0.1} /></Sequence>
			))}
			{fx.includes('carimbo') && <Sequence from={8}><Audio src={staticFile('sons/tum.wav')} volume={0.35} /></Sequence>}
			{temDinheiro && <Sequence from={3}><Audio src={staticFile('sons/dinheiro.wav')} volume={0.12} /></Sequence>}
			{cena.frota && <Sequence from={2}><Audio src={staticFile('sons/pop.wav')} volume={0.12} /></Sequence>}
		</>
	);
};

const CenaView: React.FC<{cena: Cena; cor: string; indice: number}> = ({cena, cor, indice}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = (cena.fim - cena.inicio) * fps;
	const fundo: Fundo = cena.fundo ?? {cor: indice % 5, padrao: PADROES[indice % 4]};
	const fundoEl = <FundoAnimado fundo={fundo} />;
	const escuro = PALETA[fundo.cor % PALETA.length].fundo === '#1E2A44';
	const fx = <>{cena.chinelo && <ChineloHeroi c={cena.chinelo} />}<Efeitos lista={cena.efeitos} textoCarimbo={cena.textoCarimbo} grafico={cena.grafico} /></>;
	const punch = interpolate(frame, [0, 6], [1.06, 1], {extrapolateRight: 'clamp'});
	const flash = 0; // clarão branco removido (causava a piscada)
	const flashEl = <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />;

	if (cena.tipo === 'video') {
		return (
			<AbsoluteFill style={{backgroundColor: '#000'}}>
				<OffthreadVideo src={staticFile(cena.video!)} muted startFrom={Math.round((cena.videoInicio ?? 0) * fps)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				{cena.mascoteCanto !== false && (
					<div style={{position: 'absolute', left: 20, bottom: 40}}>
						<Tico cena={cena} tamanho={300} padrao="apontando" />
					</div>
				)}
				<Etiquetas lista={cena.etiquetas} cor={cor} />
			</AbsoluteFill>
		);
	}
	if (cena.tipo === 'imagem') {
		return (
			<AbsoluteFill style={{backgroundColor: '#000', transform: `scale(${punch})`}}>
				{/* fundo: a mesma foto desfocada; frente: a foto inteira (serve para foto horizontal em tela vertical) */}
				<Img src={staticFile(cena.imagem!)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.55)', transform: 'scale(1.2)'}} />
				<div style={{position: 'absolute', top: 280, left: 0, width: '100%', height: 760, overflow: 'hidden'}}>
					<Movimento cena={cena}>
						<Img src={staticFile(cena.imagem!)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</Movimento>
				</div>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />
				{cena.mascoteCanto !== false && (
					<div style={{position: 'absolute', right: 10, bottom: 60}}>
						<Tico cena={cena} tamanho={300} padrao="apontando" espelhado />
					</div>
				)}
				{fx}
				<Etiquetas lista={cena.etiquetas} cor={cor} />
				<Credito texto={cena.credito} claro />
				{flashEl}
			</AbsoluteFill>
		);
	}
	if (cena.tipo === 'quadro') {
		const s = spring({frame, fps, config: {damping: 10}});
		const rot = interpolate(s, [0, 1], [-14, -3]);
		return (
			<AbsoluteFill style={{transform: `scale(${punch})`}}>
				{fundoEl}
				<Camera dur={dur} semente={indice}>
				{/* quadro / polaroid */}
				<div style={{position: 'absolute', left: 90, top: 300, width: 900, background: '#fff', padding: '28px 28px 90px', boxShadow: '0 25px 50px rgba(0,0,0,0.35)', transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: 'center'}}>
					<div style={{width: '100%', height: 640, overflow: 'hidden', position: 'relative'}}>
						<Movimento cena={cena}>
							<Img src={staticFile(cena.imagem!)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						</Movimento>
					</div>
					{cena.legendaQuadro && <div style={{position: 'absolute', bottom: 18, width: 'calc(100% - 56px)', textAlign: 'center', fontFamily: FONTE, fontWeight: 900, fontSize: 54, color: '#111'}}>{cena.legendaQuadro}</div>}
				</div>
				{/* Tico apontando para o quadro com a varinha */}
				<div style={{position: 'absolute', left: 0, top: 1180}}>
					<Tico cena={cena} tamanho={360} padrao="professor" varinha={cena.varinha ?? true} />
				</div>
				</Camera>
				{fx}
				<Etiquetas lista={cena.etiquetas} cor={cor} />
				<Credito texto={cena.credito} />
				{flashEl}
			</AbsoluteFill>
		);
	}
	if (cena.tipo === 'numero') {
		const s = spring({frame, fps, config: {damping: 9}});
		let texto = cena.numero;
		if (cena.contagem) {
			const c = cena.contagem;
			const v = interpolate(frame, cena.frota?.ate !== undefined ? [fps * 1.1, fps * 2.4] : [4, Math.min(dur - 4, fps * 1.3)], [c.de, c.ate], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
			texto = `${c.prefixo ?? ''}${Math.round(v)}${c.sufixo ?? ''}`;
		}
		return (
			<AbsoluteFill style={{transform: `scale(${punch})`}}>
				{fundoEl}
				{fx}
				{cena.frota && <Frota {...cena.frota} />}
				<Camera dur={dur} semente={indice}>
				<AbsoluteFill style={{alignItems: 'center'}}>
				<div style={{marginTop: 420, fontFamily: FONTE, fontWeight: 900, fontSize: 180, color: cor, WebkitTextStroke: '8px #111', paintOrder: 'stroke fill', transform: `scale(${s}) rotate(${Math.sin(frame / 10) * 2}deg)`, textAlign: 'center', lineHeight: 1}}>{texto}</div>
				{cena.rotulo && <div style={{fontFamily: FONTE, fontWeight: 800, fontSize: 60, color: escuro ? '#fff' : '#111', marginTop: 30, textAlign: 'center', padding: '0 60px'}}>{cena.rotulo}</div>}
				<div style={{position: 'absolute', right: 30, top: 1250}}>
					<Tico cena={cena} tamanho={300} padrao="chocado" espelhado />
				</div>
				</AbsoluteFill>
				</Camera>
				<Etiquetas lista={cena.etiquetas} cor={cor} />
				{flashEl}
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{transform: `scale(${punch})`}}>
			{fundoEl}
			{fx}
			<Camera dur={dur} semente={indice}>
			<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 1000, width: 600, height: 8, background: escuro ? '#fff' : '#111', borderRadius: 4}} />
			{cena.acao === 'no-dinheiro' && <Pilha x={330} y={1010} camadas={22} />}
			{cena.acao === 'voa-aviao' ? (() => {
				// avião chega pela esquerda, o Tico pula nele e os dois saem voando pela direita
				const chega = Math.min(1, frame / (fps * 0.9));
				const salto = interpolate(frame, [fps * 0.9, fps * 1.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				// depois do embarque, o avião sobe um pouco e fica planando na tela até o fim (sem tela vazia)
				const sai = interpolate(frame, [fps * 1.3, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				const ax = interpolate(chega, [0, 1], [-700, 240]) + Math.sin(sai * Math.PI * 1.2) * 120;
				const ay = 900 - sai * 280 + Math.sin(frame / 6) * 15;
				const tx = salto < 1 ? 290 + salto * 150 : ax + 200;
				const ty = salto < 1 ? 260 + salto * 435 - Math.sin(salto * Math.PI) * 300 : ay - 205;
				return (
					<>
						<div style={{position: 'absolute', left: ax, top: ay, transform: `rotate(${-sai * 8}deg)`}}><AviaoSVG largura={600} /></div>
						<div style={{position: 'absolute', left: tx, top: ty, transform: `rotate(${-sai * 8}deg)`}}>
							<Tico cena={{...cena, pose: salto > 0 ? 'comemorando' : cena.pose}} tamanho={salto >= 1 ? 260 : 500 - salto * 240} padrao="comemorando" />
						</div>
					</>
				);
			})() : (
			<div style={{position: 'absolute', top: cena.acao === 'no-dinheiro' ? 140 : 260}}>
				<Tico cena={cena} tamanho={500} padrao="explicando" />
			</div>
			)}
			</AbsoluteFill>
			</Camera>
			<Etiquetas lista={cena.etiquetas} cor={cor} evitarCentro />
			{flashEl}
		</AbsoluteFill>
	);
};

// Legendas cinéticas (estilo aprovado no protótipo TextoCinetico): cada palavra cai com mola no instante em que é
// dita; palavra-chave ganha marca-texto que se desenha por trás. Blocos de até 3 palavras (nunca mais de 2 linhas).
// @ts-ignore
import {spring as mola} from './molas.js';
// Legendas "pop" (estilo Shorts virais): bloco de até 3 palavras entra subindo com mola e giro, sai encolhendo;
// a palavra falada ganha uma caixa colorida que surge atrás dela (karaokê), fica maior e inclinada; palavras-chave
// ficam maiores e na cor do episódio; números tremem no impacto. Nunca mais de 2 linhas.
const Legendas: React.FC<{palavras: Palavra[]; cor: string}> = ({palavras, cor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const blocos: Palavra[][] = [];
	palavras.forEach((p, i) => {
		const ant = palavras[i - 1];
		const atual = blocos[blocos.length - 1];
		if (!atual || atual.length >= 3 || (ant && p.inicio - ant.fim > 0.22)) blocos.push([]);
		blocos[blocos.length - 1].push(p);
	});
	const idx = blocos.findIndex((b) => t >= b[0].inicio - 0.08 && t < b[b.length - 1].fim + 0.12);
	if (idx < 0) return null;
	const bloco = blocos[idx];
	const t0 = bloco[0].inicio - 0.08, t1 = bloco[bloco.length - 1].fim + 0.12;
	const entra = mola(t - t0, 260, 16);
	const sai = Math.min(1, Math.max(0, (t - (t1 - 0.08)) / 0.08));
	const giro = (idx % 2 ? 1 : -1) * 4 * (1 - entra);
	return (
		<div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center', padding: '0 40px',
			transform: `translateY(${(1 - entra) * 70}px) scale(${(0.6 + entra * 0.4) * (1 - sai * 0.35)}) rotate(${giro}deg)`, opacity: 1 - sai}}>
			{bloco.map((p, i) => {
				const ativa = t >= p.inicio - 0.03 && t < p.fim + 0.06;
				const caixa = ativa ? mola(t - p.inicio + 0.03, 420, 22) : 0;
				const numero = /\d/.test(p.texto);
				const tremor = numero && ativa ? Math.sin((t - p.inicio) * 70) * Math.max(0, 1 - (t - p.inicio) * 4) * 6 : 0;
				const tam = p.destaque ? 112 : 94;
				const inclina = ativa ? (i % 2 ? 3 : -3) : 0;
				return (
					<span key={i} style={{display: 'inline-block', position: 'relative', margin: '6px 24px', transform: `translateX(${tremor}px) scale(${ativa ? 1.12 : 1}) rotate(${inclina}deg)`}}>
						<span style={{position: 'absolute', left: -13, right: -13, top: '4%', bottom: '0%', background: p.destaque ? cor : '#FFFFFF', borderRadius: 16, border: '6px solid #000',
							boxShadow: '0 8px 0 #000', transform: `scale(${caixa})`, opacity: caixa > 0.02 ? 1 : 0}} />
						<span style={{position: 'relative', fontFamily: FONTE, fontWeight: 900, fontSize: tam, textTransform: 'uppercase', lineHeight: 1.05,
							color: ativa ? '#111' : p.destaque ? cor : '#fff', WebkitTextStroke: ativa ? '0px' : '11px #000', paintOrder: 'stroke fill',
							textShadow: ativa ? 'none' : '0 8px 0 rgba(0,0,0,0.85)'}}>{p.texto}</span>
					</span>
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
		<FalaCtx.Provider value={palavras}>
			<AbsoluteFill style={{backgroundColor: FUNDO}}>
				{cenas.map((c, i) => (
					<Sequence key={i} from={Math.round(c.inicio * fps)} durationInFrames={Math.max(1, Math.round((c.fim - c.inicio) * fps))}>
						<CenaView cena={c} cor={cor} indice={i} />
						<SFX cena={c} indice={i} />
					</Sequence>
				))}
				<div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', opacity: tituloOp}}>
					<span style={{background: cor, color: '#111', fontFamily: FONTE, fontWeight: 900, fontSize: 76, padding: '14px 30px', borderRadius: 18, textTransform: 'uppercase', border: '6px solid #111', boxShadow: '0 10px 0 #111'}}>{titulo}</span>
				</div>
				<Legendas palavras={palavras} cor={cor} />
				{audio && <Audio src={staticFile(audio)} />}
			</AbsoluteFill>
		</FalaCtx.Provider>
	);
};
