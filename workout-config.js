export const basePlan = {
	A: {
		name: 'Treino A', focus: 'Peito, ombros, tríceps e core', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Flexão', sets: 3, reps: '8–15 repetições', cue: 'Mantenha o corpo alinhado e desça com controle. Sem faixa; use uma faixa nas costas se ficar fácil.', type: 'push' },
			{ name: 'Supino com halteres no banco', sets: 3, reps: '8–12 repetições', cue: 'Apoie cabeça e costas no banco firme, pés no chão. Desça os halteres até uma amplitude confortável e empurre sem bater os pesos.', type: 'push' },
			{ name: 'Desenvolvimento sentado com halteres', sets: 2, reps: '8–12 repetições', cue: 'Sente com as costas apoiadas e os pés firmes. Empurre sem travar os cotovelos nem arquear a lombar.', type: 'push' },
			{ name: 'Elevação lateral com halteres', sets: 2, reps: '12–15 repetições', cue: 'Use carga leve, cotovelos soltos e eleve até perto da linha dos ombros sem embalo.', type: 'push' },
			{ name: 'Extensão de tríceps deitado com halter', sets: 2, reps: '10–12 repetições', cue: 'Deitado no banco, mantenha os braços apontados para cima e dobre os cotovelos com controle. Use um halter seguro com as duas mãos.', type: 'push' },
			{ name: 'Extensão de tríceps com elástico', sets: 2, reps: '12–15 repetições', cue: 'Prenda o elástico em uma ancoragem alta apropriada, conforme as instruções do kit. Mantenha os cotovelos junto ao corpo e estenda os braços sem balançar o tronco.', type: 'band' },
			{ name: 'Dead bug', sets: 2, reps: '8–12 por lado', cue: 'Deitado, mantenha a lombar apoiada e estenda braço e perna opostos sem perder o controle.', type: 'plank' },
			{ name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' }
		]
	},
	B: {
		name: 'Treino B', focus: 'Costas, bíceps e core', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Barra supinada', sets: 3, reps: '5–10 repetições', cue: 'Palmas voltadas para você. Se precisar, use uma faixa própria de assistência presa à barra conforme as instruções do kit; teste a fixação antes e controle a descida.', type: 'pull' },
			{ name: 'Remada unilateral com halter apoiada no banco', sets: 3, reps: '8–12 por lado', cue: 'Apoie uma mão e o joelho no banco firme. Puxe o halter em direção ao quadril sem girar o tronco.', type: 'pull' },
			{ name: 'Rosca direta com halteres', sets: 2, reps: '8–12 repetições', cue: 'Fique em pé com tronco estável e cotovelos junto ao corpo. Suba e desça sem balançar.', type: 'pull' },
			{ name: 'Rosca martelo com halteres', sets: 2, reps: '8–12 repetições', cue: 'Mantenha as palmas voltadas uma para a outra e os cotovelos perto do corpo; evite usar o embalo.', type: 'pull' },
			{ name: 'Face pull com elástico', sets: 2, reps: '12–15 repetições', cue: 'Use uma ancoragem apropriada e firme na altura do rosto ou um pouco acima. Puxe a faixa em direção ao rosto com os cotovelos abertos e volte devagar.', type: 'band' },
			{ name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' },
			{ name: 'Dead bug', sets: 2, reps: '8–12 por lado', cue: 'Deitado, mantenha a lombar apoiada e estenda braço e perna opostos sem perder o controle.', type: 'plank' }
		]
	},
	C: {
		name: 'Treino C', focus: 'Pernas e abdômen', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Agachamento goblet com halter', sets: 3, reps: '8–12 repetições', cue: 'Segure um halter junto ao peito, desça só até onde mantém os pés apoiados e o tronco firme. Comece leve.', type: 'push' },
			{ name: 'Terra romeno com halteres', sets: 3, reps: '8–12 repetições', cue: 'Com joelhos levemente flexionados, leve o quadril para trás e os pesos junto às pernas. Mantenha a coluna neutra e pare antes de perder a postura.', type: 'push' },
			{ name: 'Agachamento búlgaro com apoio no banco', sets: 2, reps: '8–10 por perna', cue: 'Apoie o peito do pé no banco estável e use o peso do corpo até dominar o equilíbrio. Desça em amplitude confortável; depois, se quiser, segure halteres leves.', type: 'push' },
			{ name: 'Prancha', sets: 2, reps: '30–45 segundos', cue: 'Mantenha o corpo alinhado e respire sem prender o ar.', type: 'plank' },
			{ name: 'Abdominal reverso', sets: 2, reps: '12–15 repetições', cue: 'Enrole a pelve para trazer os joelhos em direção ao tronco, sem embalo.', type: 'plank' },
			{ name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' },
			{ name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' },
			{ name: 'Pelvic tilt (inclinação pélvica posterior)', sets: 2, reps: '10–15 repetições', cue: 'Deitado de costas com os joelhos dobrados, contraia suavemente o abdômen e role a pelve para aproximar a lombar do chão. Volte devagar sem forçar nem prender a respiração.', type: 'plank' }
		]
	}
}
export const equipmentTransitionDate = '2027-01-06'
export const preDumbbellPlan = structuredClone(basePlan)
const replaceExercise = (key, name, replacement) => {
	const exercises = preDumbbellPlan[key].exercises
	const index = exercises.findIndex(exercise => exercise.name === name)
	if (index >= 0) exercises[index] = replacement
}
replaceExercise('A', 'Supino com halteres no banco', { name: 'Supino no chão com elástico', sets: 3, reps: '8–12 repetições', cue: 'Passe a faixa pelas costas e segure as pontas. Empurre para cima sem arquear a lombar e confira a faixa antes de cada série.', type: 'band' })
replaceExercise('A', 'Desenvolvimento sentado com halteres', { name: 'Desenvolvimento de ombros com elástico', sets: 2, reps: '8–12 repetições', cue: 'Pise no centro da faixa e empurre as mãos para cima com controle. Mantenha o tronco firme e verifique a faixa.', type: 'band' })
replaceExercise('A', 'Elevação lateral com halteres', { name: 'Elevação lateral com elástico', sets: 2, reps: '12–15 repetições', cue: 'Pise no centro da faixa e eleve as mãos para os lados até perto dos ombros, sem embalo.', type: 'band' })
replaceExercise('A', 'Extensão de tríceps deitado com halter', { name: 'Extensão de tríceps com elástico', sets: 2, reps: '12–15 repetições', cue: 'Prenda a faixa em uma ancoragem alta apropriada, conforme as instruções do kit. Mantenha os cotovelos junto ao corpo e estenda os braços sem balançar o tronco.', type: 'band' })
preDumbbellPlan.A.exercises = preDumbbellPlan.A.exercises.filter((exercise, index) => exercise.name !== 'Extensão de tríceps com elástico' || index === preDumbbellPlan.A.exercises.findIndex(item => item.name === exercise.name))
replaceExercise('B', 'Remada unilateral com halter apoiada no banco', { name: 'Remada com elástico', sets: 3, reps: '10–15 repetições', cue: 'Prenda a faixa em um ponto firme à frente, puxe os cotovelos para trás e retorne devagar. Confira a ancoragem antes de começar.', type: 'band' })
replaceExercise('B', 'Rosca direta com halteres', { name: 'Rosca direta com elástico', sets: 2, reps: '10–15 repetições', cue: 'Pise no centro da faixa, mantenha os cotovelos junto ao corpo e flexione os braços sem balançar o tronco.', type: 'band' })
replaceExercise('B', 'Rosca martelo com halteres', { name: 'Rosca martelo com elástico', sets: 2, reps: '10–15 repetições', cue: 'Pise no centro da faixa e segure as pontas com as palmas voltadas uma para a outra. Flexione os cotovelos sem embalo.', type: 'band' })
replaceExercise('C', 'Agachamento goblet com halter', { name: 'Agachamento com elástico', sets: 3, reps: '10–15 repetições', cue: 'Pise no centro da faixa e segure as pontas junto aos ombros. Agache com os pés apoiados e o tronco firme.', type: 'band' })
replaceExercise('C', 'Terra romeno com halteres', { name: 'Terra romeno com elástico', sets: 3, reps: '10–15 repetições', cue: 'Pise na faixa e segure as pontas. Leve o quadril para trás com joelhos levemente flexionados, mantendo a coluna neutra.', type: 'band' })
export const getPlanForDate = (date, currentPlan, temporaryPlan = preDumbbellPlan) => date <= equipmentTransitionDate ? temporaryPlan : currentPlan
export const videoGuides = {
	'Pull-apart com elástico': 'smSSXITNpCI',
	'Face pull com elástico': 'nLA5q0gyI_Y',
	'Supino com halteres no banco': 'tDxKGeY-hjQ',
	'Desenvolvimento sentado com halteres': 'dgnvHzvNOIk',
	'Elevação lateral com halteres': 'jannLx4RxKo',
	'Extensão de tríceps deitado com halter': '_Oviuheo98s',
	'Remada unilateral com halter apoiada no banco': '1jVhayykw_4',
	'Rosca direta com halteres': 'cNBC1seGpqo',
	'Rosca martelo com halteres': 'b1OqzgTGlFY',
	'Agachamento goblet com halter': 'uLYM3X-B2SA',
	'Terra romeno com halteres': 'OE6ulD2F-dc',
	'Agachamento búlgaro com apoio no banco': 'MzjO0-M-wns',
	'Flexão': 'IODxDxX7oi4',
	'Supino no chão com elástico': 'WKc2lEP7QoE',
	'Desenvolvimento de ombros com elástico': 'Y4Q93V0lEQ4',
	'Elevação lateral com elástico': 'G9RUg4kcBxo',
	'Extensão de tríceps com elástico': 'wpfScyVOyzs',
	'Barra supinada': 'E2aC7iPfKD4',
	'Remada com elástico': 'H1gynQCzeBw',
	'Rosca direta com elástico': 'A-PgnsVCaHU',
	'Rosca martelo com elástico': 'CTTsTVZM3Uk',
	'Agachamento com elástico': '13rt06PvZKY',
	'Terra romeno com elástico': '2QEWOq03UnE',
	'Afundo': 'xn9x5RXbTK4',
	'Prancha': 'fKwi_vkODy8',
	'Abdominal reverso': 'lncZxHLN88M',
	'Dead bug': '4XLEnwUr1d8',
	'Prancha lateral': 'RPr51FgCYbA',
	'Mountain climber controlado': 'hZb6jTbCLeE',
	'Inclinação pélvica posterior': '1ABX1NeGgA8'
}
export const shortVideoIds = new Set(['G9RUg4kcBxo', 'CTTsTVZM3Uk', '13rt06PvZKY', 'fKwi_vkODy8', 'hZb6jTbCLeE', 'cNBC1seGpqo', 'b1OqzgTGlFY', '_Oviuheo98s', 'nLA5q0gyI_Y', 'wpfScyVOyzs', 'OE6ulD2F-dc', '1ABX1NeGgA8'])
