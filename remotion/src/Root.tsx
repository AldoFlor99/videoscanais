import React from 'react';
import {Composition} from 'remotion';
import {Episodio, EpisodioProps} from './Episodio';
import demo from '../public/episodios/demo/episodio.json';
import {TextoCinetico} from './TextoCinetico';
import palavrasVarig from '../public/episodios/varig/palavras.json';

// Renderizar outro episódio:  npx remotion render Episodio out/x.mp4 --props=public/episodios/<slug>/episodio.json
export const RemotionRoot: React.FC = () => (
	<>
	<Composition
		id="Episodio"
		component={Episodio}
		width={1080}
		height={1920}
		fps={30}
		durationInFrames={Math.round((demo as EpisodioProps).duracao * 30)}
		defaultProps={demo as EpisodioProps}
		calculateMetadata={({props}) => ({durationInFrames: Math.round(props.duracao * 30)})}
	/>
	<Composition id="TextoCinetico" component={TextoCinetico} width={1080} height={1920} fps={30} durationInFrames={339} defaultProps={{palavras: palavrasVarig as any}} />
	</>
);
