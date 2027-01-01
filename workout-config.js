export const workoutIds = {
	A: '857e095e-6d27-4760-b5ce-74be52e00518',
	B: '269cd7d6-3a9f-47fa-9cb8-ce7552543beb',
	C: 'ce3903da-f5d5-4aa0-8211-7bd9ba8a108e'
}
export const exerciseIds = {
	pullApart: '0cb39a7b-7d45-43dd-b7aa-1cc74f9f254e',
	flexao: 'fc12755d-bb78-4875-a573-19f6326915c2',
	supinoHalter: '702d6cbf-98af-46f1-9f91-c4ea520f37aa',
	desenvolvimentoHalter: '44149207-a621-433d-b9fd-10f1575e236d',
	elevacaoLateralHalter: 'fd697d16-6c62-4541-a61c-290651ca2c8c',
	tricepsHalter: 'c5f39e50-a260-4c51-acf0-e299eec3a5e3',
	tricepsElastico: 'ea769e0d-3133-4e66-aab0-471302c271ca',
	deadBug: '26aac17f-0b52-4234-a24f-c2819f81705e',
	pranchaLateral: '536c0f09-d5e5-4dfc-adcb-7ca0f385a440',
	barraSupinada: '01e924f9-3312-41e0-8a11-028bfc605932',
	remadaHalter: '9db2936c-1f4d-4462-954e-d3162a09999e',
	roscaDiretaHalter: '256d04e9-d96a-46ea-aea0-4f117d73a5cc',
	roscaMarteloHalter: 'def99f06-9e0f-41b2-a87b-4d9c12ea58f0',
	facePull: '39c6883c-1e9d-426e-b0a6-b7684362130d',
	mountainClimber: 'b5f672c2-1393-4b36-ae91-60ea28e127f8',
	agachamentoGoblet: '01099617-1448-4813-9f80-ede75bcdd6c5',
	terraRomenoHalter: '68c09715-d6d8-4756-b890-0b7d1448558c',
	agachamentoBulgaro: 'd10d5522-474b-4158-aa38-fccc257fee7a',
	prancha: 'e824d754-09bb-4fd6-8ca5-dcb34467e6f5',
	abdominalReverso: 'f2b3447a-3708-458b-9d53-f6ebe0609e28',
	rodaAbdominal: '104d843a-1855-4aa2-91a0-0f890ae639a5',
	inclinacaoPelvicaAnterior: '0fd622b3-a13b-4c61-9b11-e4b554a9e93d',
	flexaoCervical: 'ceac8fc8-25c8-4da5-a6b4-f16b07cb3e7a',
	extensaoCervical: '90620e30-40a4-473d-afb9-86a497cf1bd7',
	flexaoLateralCervical: '345aac28-676b-44b2-a966-06e1441f9c3d',
	supinoElastico: '57615b81-e942-45da-8223-70e47e6e5022',
	desenvolvimentoElastico: 'd2fc41d9-a1b8-460c-a562-3c9e59d662ec',
	elevacaoLateralElastico: '72680f99-835c-4b4f-8164-264b04437694',
	remadaElastico: 'dfda600d-4565-4ba2-998b-26b98906e4c7',
	roscaDiretaElastico: 'b90a0035-c0c1-42ec-bfac-43a17a87e02c',
	roscaMarteloElastico: 'abc4604d-8ca9-495f-8724-3b62d23dd65e',
	agachamentoElastico: '4d37f06a-edb2-45d7-9272-c5b5df03bdd4',
	terraRomenoElastico: 'b2162037-9796-4f8d-aaf3-3b42d5e48547'
}
export const preDumbbellExerciseReplacements = new Map([
	[exerciseIds.supinoHalter, exerciseIds.supinoElastico],
	[exerciseIds.desenvolvimentoHalter, exerciseIds.desenvolvimentoElastico],
	[exerciseIds.elevacaoLateralHalter, exerciseIds.elevacaoLateralElastico],
	[exerciseIds.tricepsHalter, exerciseIds.tricepsElastico],
	[exerciseIds.remadaHalter, exerciseIds.remadaElastico],
	[exerciseIds.roscaDiretaHalter, exerciseIds.roscaDiretaElastico],
	[exerciseIds.roscaMarteloHalter, exerciseIds.roscaMarteloElastico],
	[exerciseIds.agachamentoGoblet, exerciseIds.agachamentoElastico],
	[exerciseIds.terraRomenoHalter, exerciseIds.terraRomenoElastico]
])

export const basePlan = {
	A: {
		id: workoutIds.A, name: 'Treino A', focus: 'Peito, ombros, tríceps e core', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ id: exerciseIds.flexao, name: 'Flexão', sets: 3, reps: '8–15 repetições', cue: 'Mantenha o corpo alinhado e desça com controle. Sem faixa; use uma faixa nas costas se ficar fácil.', type: 'push' },
			{ id: exerciseIds.supinoHalter, name: 'Supino com halteres no banco', sets: 3, reps: '8–12 repetições', cue: 'Apoie cabeça e costas no banco firme, pés no chão. Desça os halteres até uma amplitude confortável e empurre sem bater os pesos.', type: 'push' },
			{ id: exerciseIds.desenvolvimentoHalter, name: 'Desenvolvimento sentado com halteres', sets: 2, reps: '8–12 repetições', cue: 'Sente com as costas apoiadas e os pés firmes. Empurre sem travar os cotovelos nem arquear a lombar.', type: 'push' },
			{ id: exerciseIds.elevacaoLateralHalter, name: 'Elevação lateral com halteres', sets: 2, reps: '12–15 repetições', cue: 'Use carga leve, cotovelos soltos e eleve até perto da linha dos ombros sem embalo.', type: 'push' },
			{ id: exerciseIds.tricepsHalter, name: 'Extensão de tríceps deitado com halter', sets: 2, reps: '10–12 repetições', cue: 'Deitado no banco, mantenha os braços apontados para cima e dobre os cotovelos com controle. Use um halter seguro com as duas mãos.', type: 'push' },
			{ id: exerciseIds.tricepsElastico, name: 'Extensão de tríceps com elástico', sets: 2, reps: '12–15 repetições', cue: 'Prenda o elástico em uma ancoragem alta apropriada, conforme as instruções do kit. Mantenha os cotovelos junto ao corpo e estenda os braços sem balançar o tronco.', type: 'band' },
			{ id: exerciseIds.rodaAbdominal, name: 'Roda abdominal de 4 rodas ajoelhado', sets: 2, reps: '5–8 repetições', cue: 'Ajoelhe sobre um apoio e role a roda para a frente só até onde consegue manter o abdômen contraído e a lombar sem arquear. Volte devagar; comece com um percurso curto.', type: 'plank' },
			{ id: exerciseIds.pranchaLateral, name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' }
		]
	},
	B: {
		name: 'Treino B', focus: 'Costas, bíceps, core e pescoço', duration: '35–45 min', rest: '60–120 s', exercises: [
			{ id: exerciseIds.barraSupinada, name: 'Barra supinada', sets: 3, reps: '5–10 repetições', cue: 'Palmas voltadas para você. Se precisar, use uma faixa própria de assistência presa à barra conforme as instruções do kit; teste a fixação antes e controle a descida.', type: 'pull' },
			{ id: exerciseIds.remadaHalter, name: 'Remada unilateral com halter apoiada no banco', sets: 3, reps: '8–12 por lado', cue: 'Apoie uma mão e o joelho no banco firme. Puxe o halter em direção ao quadril sem girar o tronco.', type: 'pull' },
			{ id: exerciseIds.roscaDiretaHalter, name: 'Rosca direta com halteres', sets: 2, reps: '8–12 repetições', cue: 'Fique em pé com tronco estável e cotovelos junto ao corpo. Suba e desça sem balançar.', type: 'pull' },
			{ id: exerciseIds.roscaMarteloHalter, name: 'Rosca martelo com halteres', sets: 2, reps: '8–12 repetições', cue: 'Mantenha as palmas voltadas uma para a outra e os cotovelos perto do corpo; evite usar o embalo.', type: 'pull' },
			{ id: exerciseIds.facePull, name: 'Face pull com elástico', sets: 2, reps: '12–15 repetições', cue: 'Use uma ancoragem apropriada e firme na altura do rosto ou um pouco acima. Puxe a faixa em direção ao rosto com os cotovelos abertos e volte devagar.', type: 'band' },
			{ id: exerciseIds.mountainClimber, name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' },
			{ id: exerciseIds.deadBug, name: 'Dead bug', sets: 2, reps: '8–12 por lado', cue: 'Deitado, mantenha a lombar apoiada e estenda braço e perna opostos sem perder o controle.', type: 'plank' },
			{ id: exerciseIds.flexaoCervical, name: 'Flexão cervical deitada', sets: 2, reps: '10–15 repetições', cue: 'Deite de costas no banco firme, com a cabeça livre além da borda e os ombros apoiados. Eleve a cabeça em movimento curto e controlado, depois retorne sem deixar cair. Comece sem carga; pare se causar dor, tontura ou formigamento.', type: 'neck' },
			{ id: exerciseIds.extensaoCervical, name: 'Extensão cervical deitada', sets: 2, reps: '10–15 repetições', cue: 'Deite de bruços no banco firme, com a cabeça livre além da borda e o tronco apoiado. Eleve a cabeça só até alinhá-la ao tronco e retorne devagar, sem forçar a extensão. Comece sem carga; pare se causar dor, tontura ou formigamento.', type: 'neck' },
			{ id: exerciseIds.flexaoLateralCervical, name: 'Flexão lateral cervical deitada', sets: 2, reps: '10–15 por lado', cue: 'Deite de lado no banco firme, com a cabeça livre além da borda. Aproxime a orelha do ombro e volte ao alinhamento com controle; complete os dois lados. Comece sem carga e sem forçar a amplitude. Pare se causar dor, tontura ou formigamento.', type: 'neck' }
		]
	},
	C: {
		name: 'Treino C', focus: 'Pernas e abdômen', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ id: exerciseIds.agachamentoGoblet, name: 'Agachamento goblet com halter', sets: 3, reps: '8–12 repetições', cue: 'Segure um halter junto ao peito, desça só até onde mantém os pés apoiados e o tronco firme. Comece leve.', type: 'push' },
			{ id: exerciseIds.terraRomenoHalter, name: 'Terra romeno com halteres', sets: 3, reps: '8–12 repetições', cue: 'Com joelhos levemente flexionados, leve o quadril para trás e os pesos junto às pernas. Mantenha a coluna neutra e pare antes de perder a postura.', type: 'push' },
			{ id: exerciseIds.agachamentoBulgaro, name: 'Agachamento búlgaro com apoio no banco', sets: 2, reps: '8–10 por perna', cue: 'Segure um halter leve em cada mão. Apoie o peito do pé no banco estável, desça em amplitude confortável e mantenha o tronco firme e o equilíbrio controlado.', type: 'push' },
			{ id: exerciseIds.prancha, name: 'Prancha', sets: 2, reps: '30–45 segundos', cue: 'Mantenha o corpo alinhado e respire sem prender o ar.', type: 'plank' },
			{ id: exerciseIds.rodaAbdominal, name: 'Roda abdominal de 4 rodas ajoelhado', sets: 2, reps: '5–8 repetições', cue: 'Ajoelhe sobre um apoio e role a roda para a frente só até onde consegue manter o abdômen contraído e a lombar sem arquear. Volte devagar; comece com um percurso curto.', type: 'plank' },
			{ id: exerciseIds.pranchaLateral, name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' },
			{ id: exerciseIds.mountainClimber, name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' },
			{ id: exerciseIds.inclinacaoPelvicaAnterior, name: 'Inclinação pélvica anterior', sets: 2, reps: '10–15 repetições', cue: 'Sente-se na ponta de uma cadeira firme, com os pés apoiados. Incline a pelve para a frente até formar um arco leve na lombar e volte ao neutro, sem exagerar o movimento nem prender a respiração.', type: 'plank' }
		]
	}
}
basePlan.A.id = workoutIds.A
basePlan.B.id = workoutIds.B
basePlan.C.id = workoutIds.C
export const equipmentTransitionDate = '2027-01-06'
export const preDumbbellPlan = structuredClone(basePlan)
const replaceExercise = (key, id, replacement) => {
	const exercises = preDumbbellPlan[key].exercises
	const index = exercises.findIndex(exercise => exercise.id === id)
	if (index >= 0) exercises[index] = replacement
}
replaceExercise('A', exerciseIds.supinoHalter, { id: exerciseIds.supinoElastico, name: 'Supino no chão com elástico', sets: 3, reps: '8–12 repetições', cue: 'Passe a faixa pelas costas e segure as pontas. Empurre para cima sem arquear a lombar e confira a faixa antes de cada série.', type: 'band' })
replaceExercise('A', exerciseIds.desenvolvimentoHalter, { id: exerciseIds.desenvolvimentoElastico, name: 'Desenvolvimento de ombros com elástico', sets: 2, reps: '8–12 repetições', cue: 'Pise no centro da faixa e empurre as mãos para cima com controle. Mantenha o tronco firme e verifique a faixa.', type: 'band' })
replaceExercise('A', exerciseIds.elevacaoLateralHalter, { id: exerciseIds.elevacaoLateralElastico, name: 'Elevação lateral com elástico', sets: 2, reps: '12–15 repetições', cue: 'Pise no centro da faixa e eleve as mãos para os lados até perto dos ombros, sem embalo.', type: 'band' })
replaceExercise('A', exerciseIds.tricepsHalter, { id: exerciseIds.tricepsElastico, name: 'Extensão de tríceps com elástico', sets: 2, reps: '12–15 repetições', cue: 'Prenda a faixa em uma ancoragem alta apropriada, conforme as instruções do kit. Mantenha os cotovelos junto ao corpo e estenda os braços sem balançar o tronco.', type: 'band' })
preDumbbellPlan.A.exercises = preDumbbellPlan.A.exercises.filter((exercise, index) => exercise.id !== exerciseIds.tricepsElastico || index === preDumbbellPlan.A.exercises.findIndex(item => item.id === exercise.id))
preDumbbellPlan.C.exercises.find(exercise => exercise.id === exerciseIds.agachamentoBulgaro).cue = 'Apoie o peito do pé no banco estável. Use o peso do corpo, desça em amplitude confortável e mantenha o tronco firme; apoie a mão no banco se precisar de equilíbrio.'
replaceExercise('B', exerciseIds.remadaHalter, { id: exerciseIds.remadaElastico, name: 'Remada com elástico', sets: 3, reps: '10–15 repetições', cue: 'Prenda a faixa em um ponto firme à frente, puxe os cotovelos para trás e retorne devagar. Confira a ancoragem antes de começar.', type: 'band' })
replaceExercise('B', exerciseIds.roscaDiretaHalter, { id: exerciseIds.roscaDiretaElastico, name: 'Rosca direta com elástico', sets: 2, reps: '10–15 repetições', cue: 'Pise no centro da faixa, mantenha os cotovelos junto ao corpo e flexione os braços sem balançar o tronco.', type: 'band' })
replaceExercise('B', exerciseIds.roscaMarteloHalter, { id: exerciseIds.roscaMarteloElastico, name: 'Rosca martelo com elástico', sets: 2, reps: '10–15 repetições', cue: 'Pise no centro da faixa e segure as pontas com as palmas voltadas uma para a outra. Flexione os cotovelos sem embalo.', type: 'band' })
replaceExercise('C', exerciseIds.agachamentoGoblet, { id: exerciseIds.agachamentoElastico, name: 'Agachamento com elástico', sets: 3, reps: '10–15 repetições', cue: 'Pise no centro da faixa e segure as pontas junto aos ombros. Agache com os pés apoiados e o tronco firme.', type: 'band' })
replaceExercise('C', exerciseIds.terraRomenoHalter, { id: exerciseIds.terraRomenoElastico, name: 'Terra romeno com elástico', sets: 3, reps: '10–15 repetições', cue: 'Pise na faixa e segure as pontas. Leve o quadril para trás com joelhos levemente flexionados, mantendo a coluna neutra.', type: 'band' })
export const getPlanForDate = (date, currentPlan, temporaryPlan = preDumbbellPlan) => date <= equipmentTransitionDate ? temporaryPlan : currentPlan
export const videoGuides = {
	[exerciseIds.pullApart]: { id: 'smSSXITNpCI', start: 0 },
	[exerciseIds.facePull]: { id: 'QmZ9jnirzd0', start: 233 },
	[exerciseIds.supinoHalter]: { id: 'tDxKGeY-hjQ', start: 0 },
	[exerciseIds.desenvolvimentoHalter]: { id: 'dgnvHzvNOIk', start: 0 },
	[exerciseIds.elevacaoLateralHalter]: { id: 'jannLx4RxKo', start: 0 },
	[exerciseIds.tricepsHalter]: '_Oviuheo98s',
	[exerciseIds.remadaHalter]: { id: '1jVhayykw_4', start: 0 },
	[exerciseIds.roscaDiretaHalter]: 'cNBC1seGpqo',
	[exerciseIds.roscaMarteloHalter]: 'b1OqzgTGlFY',
	[exerciseIds.agachamentoGoblet]: { id: 'uLYM3X-B2SA', start: 0 },
	[exerciseIds.terraRomenoHalter]: 'OE6ulD2F-dc',
	[exerciseIds.agachamentoBulgaro]: { id: 'MzjO0-M-wns', start: 0 },
	[exerciseIds.flexao]: { id: 'IODxDxX7oi4', start: 57 },
	[exerciseIds.supinoElastico]: { id: 'WKc2lEP7QoE', start: 350 },
	[exerciseIds.desenvolvimentoElastico]: { id: 'Y4Q93V0lEQ4', start: 135 },
	[exerciseIds.elevacaoLateralElastico]: { id: 'DcQ_RJZIqyQ', start: 0 },
	[exerciseIds.tricepsElastico]: { id: 'Wm0Bk46xL6E', start: 0 },
	[exerciseIds.barraSupinada]: { id: 'E2aC7iPfKD4', start: 0 },
	[exerciseIds.remadaElastico]: { id: 'H1gynQCzeBw', start: 460 },
	[exerciseIds.roscaDiretaElastico]: { id: 'A-PgnsVCaHU', start: 0 },
	[exerciseIds.roscaMarteloElastico]: { id: '5OXAD5tfc2A', start: 0 },
	[exerciseIds.agachamentoElastico]: 'q3dli8a_0gE',
	[exerciseIds.terraRomenoElastico]: { id: '2QEWOq03UnE', start: 0 },
	[exerciseIds.prancha]: { id: 'mwlp75MS6Rg', start: 0 },
	[exerciseIds.abdominalReverso]: { id: 'lncZxHLN88M', start: 0 },
	[exerciseIds.deadBug]: { id: '4XLEnwUr1d8', start: 26 },
	[exerciseIds.pranchaLateral]: { id: 'RPr51FgCYbA', start: 40 },
	[exerciseIds.mountainClimber]: 'hZb6jTbCLeE',
	[exerciseIds.inclinacaoPelvicaAnterior]: { id: 'X8U7q11ir38', start: 0 },
	[exerciseIds.rodaAbdominal]: { id: 'Dd2z6TYCJ6g', start: 0 },
	[exerciseIds.flexaoCervical]: { id: 'gimeRpdqWQw', start: 239 },
	[exerciseIds.extensaoCervical]: { id: 'gimeRpdqWQw', start: 340 },
	[exerciseIds.flexaoLateralCervical]: { id: 'gimeRpdqWQw', start: 160 }
}
export const shortVideoIds = new Set(['q3dli8a_0gE', 'hZb6jTbCLeE', 'cNBC1seGpqo', 'b1OqzgTGlFY', '_Oviuheo98s', 'OE6ulD2F-dc', '1ABX1NeGgA8'])
