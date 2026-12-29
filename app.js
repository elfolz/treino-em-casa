const basePlan = {
	A: {
		name: 'Treino A', focus: 'Peito, ombros, tríceps e core', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Flexão', sets: 3, reps: '8–15 repetições', cue: 'Mantenha o corpo alinhado e desça com controle. Sem faixa; use uma faixa nas costas se ficar fácil.', type: 'push' },
			{ name: 'Supino no chão com elástico', sets: 3, reps: '10–15 repetições', cue: 'Passe a faixa pelas costas e empurre as mãos para cima. Comece com a faixa amarela ou verde.', type: 'band' },
			{ name: 'Desenvolvimento de ombros com elástico', sets: 2, reps: '10–15 repetições', cue: 'Pise no centro da faixa e empurre acima da cabeça sem arquear as costas. Comece com a verde.', type: 'band' },
			{ name: 'Elevação lateral com elástico', sets: 2, reps: '12–20 repetições', cue: 'Eleve até a linha dos ombros, com controle. Use a faixa verde se a resistência permitir boa técnica.', type: 'band' },
			{ name: 'Extensão de tríceps com elástico', sets: 2, reps: '10–15 repetições', cue: 'Estenda os cotovelos sem movimentar os ombros. Comece com a verde.', type: 'band' },
			{ name: 'Dead bug', sets: 2, reps: '8–12 por lado', cue: 'Deitado, mantenha a lombar apoiada e estenda braço e perna opostos sem perder o controle.', type: 'plank' },
			{ name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' }
		]
	},
	B: {
		name: 'Treino B', focus: 'Costas, bíceps e core', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Barra supinada', sets: 3, reps: '5–10 repetições', cue: 'Palmas voltadas para você. Faça sem faixa ou use assistência se necessário.', type: 'pull' },
			{ name: 'Remada com elástico', sets: 3, reps: '10–15 repetições', cue: 'Puxe os cotovelos para trás e mantenha o tronco firme. Comece com a faixa amarela.', type: 'band' },
			{ name: 'Rosca direta com elástico', sets: 2, reps: '10–15 repetições', cue: 'Mantenha os cotovelos junto ao corpo. Use a verde ou amarela conforme o esforço.', type: 'band' },
			{ name: 'Rosca martelo com elástico', sets: 2, reps: '10–15 repetições', cue: 'Mantenha as palmas voltadas uma para a outra. Comece com a faixa verde.', type: 'band' },
			{ name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' },
			{ name: 'Dead bug', sets: 2, reps: '8–12 por lado', cue: 'Deitado, mantenha a lombar apoiada e estenda braço e perna opostos sem perder o controle.', type: 'plank' }
		]
	},
	C: {
		name: 'Treino C', focus: 'Pernas e abdômen', duration: '30–40 min', rest: '60–120 s', exercises: [
			{ name: 'Agachamento com elástico', sets: 3, reps: '12–20 repetições', cue: 'Pise na faixa e mantenha-a apoiada nos ombros. Comece com a amarela ou preta.', type: 'band' },
			{ name: 'Terra romeno com elástico', sets: 3, reps: '10–15 repetições', cue: 'Leve o quadril para trás com a coluna neutra. Comece com a amarela ou preta.', type: 'band' },
			{ name: 'Afundo', sets: 2, reps: '10 por perna', cue: 'Desça com controle e mantenha o joelho alinhado ao pé. Sem faixa.', type: 'push' },
			{ name: 'Prancha', sets: 2, reps: '30–45 segundos', cue: 'Mantenha o corpo alinhado e respire sem prender o ar.', type: 'plank' },
			{ name: 'Abdominal reverso', sets: 2, reps: '12–15 repetições', cue: 'Enrole a pelve para trazer os joelhos em direção ao tronco, sem embalo.', type: 'plank' },
			{ name: 'Prancha lateral', sets: 2, reps: '20–35 s por lado', cue: 'Apoie o antebraço e mantenha cabeça, quadril e pernas alinhados; pode apoiar os joelhos.', type: 'plank' },
			{ name: 'Mountain climber controlado', sets: 2, reps: '20–30 s', cue: 'Em posição de prancha alta, alterne os joelhos sem deixar o quadril balançar; reduza o ritmo para manter a forma.', type: 'plank' }
		]
	}
}
const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const weekdayNames = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo']
const storageKeys = { plan: 'treino.plan.v3', legacyPlan: 'treino.plan.v2', measures: 'treino.measures.v1' }
const workoutDatabaseName = 'treino.workouts.v1'
const measurementFields = [
	{ key: 'abdomen', inputLabel: 'Abdômen (cm)', label: 'Abdômen', unit: 'cm', step: '0.1' },
	{ key: 'arm', inputLabel: 'Braço (cm)', label: 'Braço', unit: 'cm', step: '0.1' },
	{ key: 'chest', inputLabel: 'Peitoral (cm)', label: 'Peitoral', unit: 'cm', step: '0.1' },
	{ key: 'shoulders', inputLabel: 'Ombros (cm)', label: 'Ombros', unit: 'cm', step: '0.1' },
	{ key: 'pullups', inputLabel: 'Reps máximas na barra', label: 'Barra', unit: 'reps', step: '1' },
	{ key: 'pushups', inputLabel: 'Reps máximas em flexões', label: 'Flexões', unit: 'reps', step: '1' }
]
const restStorageKey = 'treino.rest-days.v2'
const videoGuides = {
	'Flexão': 'IODxDxX7oi4',
	'Supino no chão com elástico': 'WKc2lEP7QoE',
	'Desenvolvimento de ombros com elástico': 'Y4Q93V0lEQ4',
	'Elevação lateral com elástico': 'G9RUg4kcBxo',
	'Extensão de tríceps com elástico': 'GGFZmHE1QLs',
	'Barra supinada': 'Oi3bW9nQmGI',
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
	'Mountain climber controlado': 'hZb6jTbCLeE'
}
const shortVideoIds = new Set(['G9RUg4kcBxo', 'CTTsTVZM3Uk', '13rt06PvZKY', 'fKwi_vkODy8', 'hZb6jTbCLeE'])
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const workoutDatabase = new Promise((resolve, reject) => {
	const request = indexedDB.open(workoutDatabaseName, 2)
	request.onupgradeneeded = () => {
		const database = request.result
		if (!database.objectStoreNames.contains('sessions')) database.createObjectStore('sessions', { keyPath: 'id' })
		if (!database.objectStoreNames.contains('drafts')) database.createObjectStore('drafts', { keyPath: 'id' })
		if (!database.objectStoreNames.contains('measurements')) database.createObjectStore('measurements', { keyPath: 'id' })
	}
	request.onsuccess = () => resolve(request.result)
	request.onerror = () => reject(request.error)
})
async function workoutStoreRequest(storeName, mode, action) {
	const database = await workoutDatabase
	return new Promise((resolve, reject) => {
		const transaction = database.transaction(storeName, mode)
		let result
		let request
		try {
			request = action(transaction.objectStore(storeName))
		} catch (error) {
			reject(error)
			return
		}
		request.onsuccess = () => { result = request.result }
		request.onerror = () => reject(request.error)
		transaction.oncomplete = () => resolve(result)
		transaction.onerror = () => reject(transaction.error || request.error)
		transaction.onabort = () => reject(transaction.error || request.error || new Error('A transação do armazenamento foi cancelada.'))
	})
}
const getWorkoutDraft = id => workoutStoreRequest('drafts', 'readonly', store => store.get(id))
const saveWorkoutDraft = draft => workoutStoreRequest('drafts', 'readwrite', store => store.put(draft))
const deleteWorkoutDraft = id => workoutStoreRequest('drafts', 'readwrite', store => store.delete(id))
const getWorkoutSessions = () => workoutStoreRequest('sessions', 'readonly', store => store.getAll())
const saveWorkoutSession = record => workoutStoreRequest('sessions', 'readwrite', store => store.put(record))
const getWorkoutMeasurements = () => workoutStoreRequest('measurements', 'readonly', store => store.getAll())
const saveWorkoutMeasurement = record => workoutStoreRequest('measurements', 'readwrite', store => store.put(record))
function loadPlan() {
	const currentSaved = read(storageKeys.plan, null)
	const saved = currentSaved ?? read(storageKeys.legacyPlan, null)
	if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return structuredClone(basePlan)
	const allowedTypes = new Set(['push', 'pull', 'pike', 'plank', 'band', 'hang', 'hold'])
	const next = structuredClone(basePlan)
	for (const key of ['A', 'B', 'C']) {
		const exercises = saved[key]?.exercises
		if (!Array.isArray(exercises) || !exercises.length || exercises.length > 30) return structuredClone(basePlan)
		if (exercises.some(exercise => !exercise || typeof exercise !== 'object' || Array.isArray(exercise)
			|| typeof exercise.name !== 'string' || !exercise.name.trim() || exercise.name.length > 120
			|| !Number.isInteger(exercise.sets) || exercise.sets < 1 || exercise.sets > 8
			|| typeof exercise.reps !== 'string' || exercise.reps.length > 80
			|| typeof exercise.cue !== 'string' || exercise.cue.length > 500
			|| !allowedTypes.has(exercise.type))) return structuredClone(basePlan)
		next[key].exercises = exercises.map(exercise => ({
			name: exercise.name.trim(), sets: exercise.sets, reps: exercise.reps,
			cue: exercise.cue, type: exercise.type
		}))
		if (!currentSaved) {
			for (const exercise of basePlan[key].exercises) {
				if (!next[key].exercises.some(savedExercise => savedExercise.name.toLowerCase() === exercise.name.toLowerCase())) next[key].exercises.push(structuredClone(exercise))
			}
		}
	}
	if (!currentSaved) localStorage.setItem(storageKeys.plan, JSON.stringify(next))
	return next
}
let plan = loadPlan()
let history = []
let measurements = []
let restSettings = read(restStorageKey, { weekly: {}, overrides: {} })
restSettings.weekly ||= {}
restSettings.overrides ||= {}
let selectedDay = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
let session = null
let deferredInstall = null
let restDraft = null
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)

const el = (selector, root = document) => root.querySelector(selector)
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const localDate = date => { const d = new Date(date); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const today = () => localDate(new Date())
const dateLabel = (value, options = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('pt-BR', options).format(new Date(`${value}T12:00:00`))
const weekStart = (value = new Date()) => { const d = new Date(value); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d }
const weekKey = (value = new Date()) => localDate(weekStart(value))
const dayIndex = value => (value.getDay() + 6) % 7
const restDayFor = (value, settings = restSettings) => Number(settings.weekly[weekKey(value)] ?? 6)
const isRestDate = (value, settings = restSettings) => {
	const key = typeof value === 'string' ? value : localDate(value)
	if (Object.hasOwn(settings.overrides, key)) return settings.overrides[key]
	const date = new Date(`${key}T12:00:00`)
	return dayIndex(date) === restDayFor(date, settings)
}
function getSchedule(value = new Date()) {
	const monday = weekStart(value)
	let workoutIndex = 0
	return weekdays.map((day, index) => {
		const date = new Date(monday)
		date.setDate(date.getDate() + index)
		const key = isRestDate(date) ? 'R' : ['A', 'B', 'C', 'A', 'B', 'C'][workoutIndex++ % 6]
		return { day, key, date: localDate(date) }
	})
}
const getWorkout = key => key === 'R' ? null : plan[key]
const completedOn = date => history.some(item => item.date === date)

async function initializeWorkoutStorage() {
	const legacyHistory = read('treino.history.v1', [])
	if (Array.isArray(legacyHistory) && legacyHistory.length) {
		for (const item of legacyHistory) {
			if (item?.date && item?.key) await saveWorkoutSession({ ...item, id: `${item.date}-${item.key}` })
		}
		localStorage.removeItem('treino.history.v1')
	}
	const legacyDraft = read('treino.session.v1', null)
	if (legacyDraft?.key && Array.isArray(legacyDraft.checks) && Array.isArray(legacyDraft.logs)) {
		const id = `${today()}-${legacyDraft.key}`
		if (!await getWorkoutDraft(id)) await saveWorkoutDraft({ ...legacyDraft, id, date: today() })
		localStorage.removeItem('treino.session.v1')
	}
	const legacyMeasurements = read(storageKeys.measures, [])
	if (Array.isArray(legacyMeasurements) && legacyMeasurements.length) {
		for (const [index, item] of legacyMeasurements.entries()) {
			if (item?.date) await saveWorkoutMeasurement({ ...item, id: item.id || `${item.date}-${index}` })
		}
		localStorage.removeItem(storageKeys.measures)
	}
	history = (await getWorkoutSessions()).sort((a, b) => b.date.localeCompare(a.date))
	measurements = (await getWorkoutMeasurements()).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
	const todayWorkout = getSchedule()[dayIndex(new Date())]
	session = todayWorkout.key === 'R' ? null : await createSessionState(todayWorkout.key, -1, true)
	refresh()
}

function demoSVG(type) {
	const scenes = {
		pull: '<path class="bar" d="M16 12H66M24 12v7M58 12v7"/><g><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v13m0-9-11-9 2-8m9 17 11-9-2-8m-9 26-8 12m8-12 8 12"/></g>',
		push: '<path class="bar" d="M9 52H70"/><g><circle class="head" cx="24" cy="33" r="5"/><path class="body" d="m30 35 20 5 9 9m-29-14-6 9-8 8m34-12 10 11m-28-16-4 9 7 6"/></g>',
		pike: '<path class="bar" d="M9 52H70"/><g><circle class="head" cx="22" cy="43" r="5"/><path class="body" d="m28 44 14-14 13 15m-27-1-9 7m23-21-8 12-10 9m23-7 8 7"/></g>',
		plank: '<path class="bar" d="M8 53H72"/><g><circle class="head" cx="19" cy="35" r="5"/><path class="body" d="m24 37 22 6 14 4m-35-10-7 10m28-5 7 11m-9-15 4 15"/></g>',
		band: '<g><circle class="head" cx="40" cy="17" r="5"/><path class="body" d="M40 23v18m0-12L22 34m18-11 18 11M40 41 31 60m9-19 10 19M22 34 18 27m40 7 4-7"/></g><path class="bar" d="M16 27l6 7m40-7-6 7"/>',
		hang: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v15m0-12-12-17m12 17 12-17m-12 29-8 12m8-12 8 12"/></g>',
		hold: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g><circle class="head" cx="41" cy="24" r="5"/><path class="body" d="M41 30v13m0-9-12-8 1-10m11 18 12-8-1-10m-11 27-8 14m8-14 8 14"/></g>'
	}
	return `<svg viewBox="0 0 80 70" aria-hidden="true">${scenes[type] || scenes.push}</svg>`
}

function demo(exercise) {
	const type = exercise.type
	const guide = videoGuides[exercise.name]
	const video = guide ? `<button class="demo-video-trigger" type="button" data-video-id="${escapeHTML(guide)}" data-video-title="${escapeHTML(exercise.name)}" aria-label="Assistir demonstração de ${escapeHTML(exercise.name)}"><img src="https://i.ytimg.com/vi/${escapeHTML(guide)}/hqdefault.jpg" alt="" loading="lazy"><span class="demo-play-icon material-symbols-outlined" aria-hidden="true">play_arrow</span><span class="demo-watch-label">${shortVideoIds.has(guide) ? 'Assistir Short' : 'Assistir demonstração'}</span></button><a class="demo-credit" href="https://youtu.be/${escapeHTML(guide)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir demonstração no YouTube">YouTube <span class="material-symbols-outlined" aria-hidden="true">open_in_new</span></a>` : ''
	return `<div class="demo ${escapeHTML(type)}${guide ? ' has-video' : ''}">${video || demoSVG(type)}</div>`
}

function renderDate() {
	const d = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
	el('#today-date').textContent = d.toLocaleUpperCase('pt-BR')
	el('#rest-summary').textContent = weekdayNames[restDayFor(new Date())]
	const todayWorkout = getSchedule()[dayIndex(new Date())]
	const workout = getWorkout(todayWorkout.key)
	el('#hero-title').textContent = workout ? `${workout.name} · ${workout.focus}.` : 'Dia de recuperar.'
	el('#hero-summary').textContent = workout ? `${workout.exercises.length} exercícios · ${workout.duration} · respeite seu ritmo.` : 'Descanse. A recuperação também faz parte do treino.'
	el('#start-workout').innerHTML = workout ? 'Começar treino <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>' : 'Ver meu plano <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>'
}

function renderTabs() {
	const root = el('#day-tabs')
	const schedule = getSchedule()
	root.innerHTML = schedule.map((item, index) => {
		const done = item.key !== 'R' && history.some(entry => entry.date === item.date && entry.key === item.key)
		const marker = item.key === 'R' ? 'off' : item.key
		return `<button class="day-tab ${index === selectedDay ? 'active' : ''} ${done ? 'complete' : ''}" role="tab" aria-selected="${index === selectedDay}" data-day="${index}"><b>${item.day}</b><small>${done ? '<span class="material-symbols-outlined" aria-label="Concluído">check</span>' : marker}</small></button>`
	}).join('')
	root.querySelectorAll('.day-tab').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); renderTabs(); renderWorkout() }))
}

function isExerciseComplete(item, exercise, index) {
	if (session?.key === item.key) {
		const activeChecks = session.checks[index]
		return activeChecks?.length === exercise.sets && activeChecks.every(Boolean)
	}
	const savedExercises = history.find(entry => entry.date === item.date && entry.key === item.key)?.exercises || []
	return savedExercises.some(saved => saved.name === exercise.name && saved.completed >= exercise.sets)
}

function updateExerciseCompletion(item = getSchedule()[selectedDay]) {
	const workout = getWorkout(item.key)
	if (!workout) return
	el('#workout-detail').querySelectorAll('[data-open]').forEach(button => {
		const index = Number(button.dataset.exercise)
		const exercise = workout.exercises[index]
		const complete = isExerciseComplete(item, exercise, index)
		const heading = button.closest('.exercise').querySelector('.exercise-copy h3')
		const info = button.closest('.exercise-info')
		let icon = heading.querySelector('.exercise-complete-icon')
		if (complete && !icon) {
			heading.insertAdjacentHTML('beforeend', '<span class="exercise-complete-icon material-symbols-outlined" role="img" aria-label="Séries concluídas">check_circle</span>')
		} else if (!complete && icon) icon.remove()
		info.classList.toggle('complete', complete)
		button.classList.toggle('complete', complete)
		button.innerHTML = complete ? 'Concluído <span class="material-symbols-outlined" aria-hidden="true">check</span>' : 'Registrar'
	})
}

function renderWorkout() {
	const schedule = getSchedule()
	const item = schedule[selectedDay]
	const workout = getWorkout(item.key)
	const root = el('#workout-detail')
	const morningWalk = item.key === 'R'
		? '<div class="progression"><strong>Manhã · descanso</strong><p>Domingo é dia de descanso. Se quiser, faça apenas mobilidade leve e confortável.</p></div>'
		: '<div class="progression"><strong>Manhã · caminhada leve · 15–20 min</strong><p>Mantenha um ritmo confortável, sem transformar a caminhada em outra sessão intensa. <a href="https://www.youtube.com/watch?v=yFLk7mscFs4" target="_blank" rel="noopener noreferrer">Abrir demonstração de caminhada indoor sem saltos</a></p></div>'
	if (!workout) {
		root.innerHTML = `<div class="workout-meta"><strong>Folga · ${dateLabel(item.date, { weekday: 'long', day: 'numeric', month: 'long' })}</strong><span>Recuperação</span></div>${morningWalk}<div class="progression"><strong>Recuperar também é progredir.</strong><p>Durma 7–9 horas quando possível. Se a recuperação piorar ou houver fadiga persistente, troque uma sessão de força por descanso.</p></div>`
		updateWorkoutFooter(item)
		return
	}
	const exercises = workout.exercises
	root.innerHTML = `${morningWalk}<div class="workout-meta"><strong>À noite · ${escapeHTML(workout.name)} · ${escapeHTML(workout.focus)}</strong><span>${escapeHTML(workout.duration)} · pausa ${escapeHTML(workout.rest)}</span></div><div class="exercise-list">${exercises.map((exercise, index) => `<article class="exercise">${demo(exercise)}<div class="exercise-copy"><h3>${escapeHTML(exercise.name)}${isExerciseComplete(item, exercise, index) ? '<span class="exercise-complete-icon material-symbols-outlined" role="img" aria-label="Séries concluídas">check_circle</span>' : ''}</h3><p>${escapeHTML(exercise.cue)}</p></div><div class="exercise-info${isExerciseComplete(item, exercise, index) ? ' complete' : ''}"><b>${exercise.sets} séries</b>${escapeHTML(exercise.reps)}<button class="exercise-action${isExerciseComplete(item, exercise, index) ? ' complete' : ''}" data-open="${item.key}" data-exercise="${index}">${isExerciseComplete(item, exercise, index) ? 'Concluído <span class="material-symbols-outlined" aria-hidden="true">check</span>' : 'Registrar'}</button></div></article>`).join('')}</div><div class="progression"><strong>Execução e progressão</strong><p>Aqueça por 3–5 min antes da força. Nas duas primeiras semanas, faça 2 séries por exercício se estiver retomando. Depois, use o volume indicado; mantenha 1–3 repetições em reserva e descanse 60–120 s ou mais se precisar. Ao atingir o topo das repetições com boa técnica em todas as séries, aumente gradualmente a resistência. Registre faixa, repetições e esforço.</p></div><div class="progression"><strong>Faixas e segurança</strong><p>Verde: cerca de 4,5–16 kg; amarela: 14–27 kg; preta: 18–36 kg. A força varia com o alongamento: escolha pela dificuldade real e confira o kit. Verifique a faixa, a barra e os pontos de apoio; não prenda em móveis instáveis nem perto de bordas cortantes. Pare se houver dor aguda, tontura ou mal-estar.</p></div><div class="progression"><strong>Alimentação e recuperação</strong><p>Priorize calorias próximas da manutenção e evite cortes agressivos. Cerca de 100 g de proteína ao dia é uma referência geral para adulto saudável. Acompanhe a média do peso e meça a cintura semanalmente. O pump é temporário e a gordura abdominal reduz com a gordura corporal total; não há redução localizada.</p></div>`
	root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openSession(button.dataset.open, Number(button.dataset.exercise))))
	updateExerciseCompletion(item)
	updateWorkoutFooter(item)
}

function updateWorkoutFooter(item = getSchedule()[selectedDay]) {
	const footer = el('#workout-session-footer')
	const button = el('#finish-workout')
	const progress = el('#session-progress')
	const workout = getWorkout(item.key)
	footer.hidden = !workout
	if (!workout) return
	const active = session?.key === item.key
	const saved = history.find(entry => entry.date === item.date && entry.key === item.key)
	const total = active ? session.checks.flat().length : workout.exercises.reduce((sum, exercise) => sum + exercise.sets, 0)
	const done = active ? session.checks.flat().filter(Boolean).length : Number(saved?.sets) || 0
	progress.textContent = active || saved ? `${done} de ${total} séries feitas` : `0 de ${total} séries feitas`
	button.disabled = !active || done === 0
	button.innerHTML = `${saved && !active ? 'Treino concluído' : 'Concluir treino'} <span class="material-symbols-outlined" aria-hidden="true">${saved && !active ? 'check_circle' : 'check'}</span>`
}

function renderStats() {
	const start = weekStart()
	const dates = Array.from({ length: 7 }, (_, i) => { const date = new Date(start); date.setDate(date.getDate() + i); return localDate(date) })
	const weekItems = history.filter(item => dates.includes(item.date))
	el('#week-count').textContent = weekItems.length
	el('#week-bars').innerHTML = dates.map(date => `<i class="${completedOn(date) ? 'done' : ''}" style="height:${completedOn(date) ? 20 : 10}px"></i>`).join('')
	const totalSets = history.reduce((sum, item) => sum + (Number(item.sets) || 0), 0)
	el('#total-volume').textContent = totalSets.toLocaleString('pt-BR')
	el('#volume-progress').style.width = `${Math.min(100, totalSets / 3)}%`
	const dateSet = new Set(history.map(item => item.date))
	let streak = 0
	const day = new Date(); day.setHours(0, 0, 0, 0)
	if (!dateSet.has(localDate(day))) day.setDate(day.getDate() - 1)
	while (dateSet.has(localDate(day))) { streak++; day.setDate(day.getDate() - 1) }
	el('#streak-count').innerHTML = `${streak} <small>${streak === 1 ? 'dia' : 'dias'}</small>`
	el('#streak-dots').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.min(streak, 5) ? 'done' : ''}"></i>`).join('')
	const recent = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); return localDate(date) })
	el('#chart-total').textContent = history.length
	el('#progress-chart').innerHTML = recent.map((date, index) => `<div class="chart-col"><i class="${completedOn(date) ? 'done' : ''} ${date === today() ? 'today' : ''}" style="--height:${completedOn(date) ? 78 : 14 + (index * 7 % 31)}%"></i><span>${new Intl.DateTimeFormat('pt-BR', { weekday: 'narrow' }).format(new Date(`${date}T12:00:00`))}</span></div>`).join('')
	el('#chart-change').textContent = history.length ? `${history.length} no total` : 'Comece hoje'
}

function renderRestPlanner() {
	const currentWeek = weekKey()
	const selectedWeekday = Number(restDraft.weekly[currentWeek] ?? 6)
	const startLabel = dateLabel(currentWeek, { day: 'numeric', month: 'long' })
	const endDate = new Date(`${currentWeek}T12:00:00`)
	endDate.setDate(endDate.getDate() + 6)
	el('#rest-week-label').textContent = `Semana de ${startLabel} a ${dateLabel(localDate(endDate), { day: 'numeric', month: 'long' })}`
	el('#rest-week-days').innerHTML = weekdays.map((day, index) => `<button class="rest-day-option ${index === selectedWeekday ? 'selected' : ''}" type="button" data-rest-weekday="${index}" aria-pressed="${index === selectedWeekday}"><span>${day}</span><small>${weekdayNames[index]}</small></button>`).join('')
	el('#rest-week-days').querySelectorAll('[data-rest-weekday]').forEach(button => button.addEventListener('click', () => {
		restDraft.weekly[currentWeek] = Number(button.dataset.restWeekday)
		renderRestPlanner()
	}))
	const year = calendarMonth.getFullYear(), month = calendarMonth.getMonth()
	el('#rest-month-title').textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(calendarMonth)
	const first = new Date(year, month, 1)
	const daysInMonth = new Date(year, month + 1, 0).getDate()
	const blanks = Array.from({ length: dayIndex(first) }, () => '<span class="calendar-empty" aria-hidden="true"></span>')
	const cells = Array.from({ length: daysInMonth }, (_, index) => {
		const date = new Date(year, month, index + 1, 12)
		const key = localDate(date)
		const rest = isRestDate(key, restDraft)
		const todayClass = key === today() ? 'today' : ''
		return `<button class="calendar-day ${rest ? 'rest' : ''} ${todayClass}" type="button" role="gridcell" data-calendar-date="${key}" aria-pressed="${rest}" aria-label="${dateLabel(key, { weekday: 'long', day: 'numeric', month: 'long' })}${rest ? ', dia de folga' : ''}">${index + 1}</button>`
	})
	el('#rest-calendar').innerHTML = [...blanks, ...cells].join('')
	el('#rest-calendar').querySelectorAll('[data-calendar-date]').forEach(button => button.addEventListener('click', () => {
		const key = button.dataset.calendarDate
		const date = new Date(`${key}T12:00:00`)
		const nextRest = !isRestDate(key, restDraft)
		const followsWeeklyDay = dayIndex(date) === restDayFor(date, restDraft)
		if (nextRest === followsWeeklyDay) delete restDraft.overrides[key]
		else restDraft.overrides[key] = nextRest
		renderRestPlanner()
	}))
	const notifications = el('#enable-notifications')
	notifications.hidden = !('Notification' in window) || Notification.permission === 'granted'
	if ('Notification' in window && Notification.permission === 'denied') {
		notifications.disabled = true
		notifications.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">notifications_off</span><span>Notificações bloqueadas no navegador</span>'
	} else {
		notifications.disabled = false
		notifications.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">notifications_active</span><span>Ativar lembretes de segunda</span>'
	}
}

function openRestPlanner(fromReminder = false) {
	const dialog = el('#rest-dialog')
	if (dialog.open) return
	restDraft = structuredClone(restSettings)
	restDraft.weekly[weekKey()] ??= 6
	calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
	el('#rest-intro').textContent = fromReminder
		? 'A folga padrão é domingo. Se precisar de outro dia de recuperação nesta semana, escolha abaixo ou marque uma data no calendário.'
		: 'A rotina prevê descanso aos domingos. Se precisar ajustar sua recuperação, escolha outro dia ou marque uma folga específica no calendário.'
	renderRestPlanner()
	dialog.showModal()
}

function saveRestPlanner() {
	restSettings = restDraft
	localStorage.setItem(restStorageKey, JSON.stringify(restSettings))
	restDraft = null
	el('#rest-dialog').close()
	refresh()
}

async function showRestReminder() {
	if (!('Notification' in window) || Notification.permission !== 'granted') return false
	const options = { body: 'Toque para escolher ou alterar seu dia de descanso desta semana.', tag: 'weekly-rest-day', data: { route: './?rest=1' } }
	try {
		if ('serviceWorker' in navigator && !isLocalhost) {
			const registration = await navigator.serviceWorker.ready
			await registration.showNotification('Qual será sua folga esta semana?', options)
		} else {
			const notification = new Notification('Qual será sua folga esta semana?', options)
			notification.onclick = () => { window.focus(); openRestPlanner(true); notification.close() }
		}
		return true
	} catch {
		return false
	}
}

async function checkWeeklyRestReminder() {
	const now = new Date()
	if (now.getDay() !== 1) return
	const currentWeek = weekKey(now)
	if (localStorage.getItem('treino.rest-reminder-week.v1') === currentWeek) return
	if ('Notification' in window && Notification.permission === 'granted' && await showRestReminder()) {
		localStorage.setItem('treino.rest-reminder-week.v1', currentWeek)
		return
	}
	localStorage.setItem('treino.rest-reminder-week.v1', currentWeek)
	openRestPlanner(true)
}

async function enableRestReminders() {
	if (!('Notification' in window)) return
	await Notification.requestPermission()
	renderRestPlanner()
}

async function createSessionState(key, focusIndex = -1, draftOnly = false) {
	const workout = getWorkout(key)
	if (!workout) return null
	const exercises = workout.exercises
	const draft = await getWorkoutDraft(`${today()}-${key}`)
	const canResume = draft?.key === key && Array.isArray(draft.checks) && Array.isArray(draft.logs)
	if (draftOnly && !canResume) return null
	const saved = history.find(entry => entry.date === today() && entry.key === key)
	return {
		key, workout, exercises,
		compact: focusIndex >= 0,
		visibleExerciseIndices: focusIndex >= 0 ? [focusIndex] : exercises.map((_, index) => index),
		checks: exercises.map((exercise, index) => {
			const savedExercise = saved?.exercises?.find(item => item.name === exercise.name)
			return Array.from({ length: exercise.sets }, (_, setIndex) => canResume ? draft.checks[index]?.[setIndex] === true : setIndex < (Number(savedExercise?.completed) || 0))
		}),
		logs: exercises.map((exercise, index) => {
			const savedExercise = saved?.exercises?.find(item => item.name === exercise.name)
			return Array.from({ length: exercise.sets }, (_, setIndex) => canResume ? draft.logs[index]?.[setIndex] ?? null : savedExercise?.logs?.[setIndex] ?? null)
		}),
		started: canResume && Number.isFinite(draft.started) ? draft.started : Date.now()
	}
}

async function openSession(key, focusIndex = -1) {
	session = await createSessionState(key, focusIndex)
	if (!session) return
	el('#session-title').textContent = `${session.workout.name} · ${session.workout.focus}`
	const dialog = el('#session-dialog')
	const compact = focusIndex >= 0
	dialog.classList.toggle('single-exercise', compact)
	dialog.style.height = compact ? 'fit-content' : ''
	el('#session-body').scrollTop = 0
	renderSession()
	el('#session-dialog').showModal()
}

function renderSession() {
	const root = el('#session-body')
	const scrollTop = root.scrollTop
	root.innerHTML = session.visibleExerciseIndices.map(exerciseIndex => {
		const exercise = session.exercises[exerciseIndex]
		const compact = session.compact
		return `<article class="session-exercise${compact ? ' session-exercise-compact' : ''}">${compact ? '' : demo(exercise)}<div><h3>${escapeHTML(exercise.name)}</h3>${compact ? '' : `<p>${escapeHTML(exercise.cue)} · alvo: ${escapeHTML(exercise.reps)}</p>`}<div class="set-controls">${Array.from({ length: exercise.sets }, (_, setIndex) => `<label class="set-check ${session.checks[exerciseIndex][setIndex] ? 'done' : ''}"><input type="checkbox" data-exercise="${exerciseIndex}" data-set="${setIndex}" ${session.checks[exerciseIndex][setIndex] ? 'checked' : ''}>Série ${setIndex + 1}</label>`).join('')}</div><div class="measurement-row">${session.checks[exerciseIndex].map((checked, setIndex) => checked ? `<label>Reps / tempo<input type="text" inputmode="decimal" placeholder="Ex.: 8 reps" data-log-exercise="${exerciseIndex}" data-log-set="${setIndex}" value="${escapeHTML(session.logs[exerciseIndex][setIndex] ?? '')}"></label>` : '').join('')}</div></div></article>`
	}).join('')
	root.scrollTop = scrollTop
	root.querySelectorAll('input[type="checkbox"]').forEach(input => input.addEventListener('change', () => {
		const exerciseIndex = Number(input.dataset.exercise), setIndex = Number(input.dataset.set)
		session.checks[exerciseIndex][setIndex] = input.checked
		void saveWorkoutDraft({ id: `${today()}-${session.key}`, date: today(), key: session.key, checks: session.checks, logs: session.logs, started: session.started })
		renderSession()
		el('#session-body').querySelector(`input[data-exercise="${exerciseIndex}"][data-set="${setIndex}"]`)?.focus({ preventScroll: true })
	}))
	root.querySelectorAll('[data-log-exercise]').forEach(input => input.addEventListener('input', () => {
		session.logs[Number(input.dataset.logExercise)][Number(input.dataset.logSet)] = input.value
		void saveWorkoutDraft({ id: `${today()}-${session.key}`, date: today(), key: session.key, checks: session.checks, logs: session.logs, started: session.started })
	}))
	updateWorkoutFooter()
	updateExerciseCompletion()
}

async function finishWorkout() {
	const doneSets = session.checks.flat().filter(Boolean).length
	if (!doneSets) return
	const date = today()
	const previous = history.find(item => item.date === date && item.key === session.key)
	const completed = session.exercises.map((exercise, index) => ({ name: exercise.name, sets: exercise.sets, completed: session.checks[index].filter(Boolean).length, logs: session.logs[index].filter(Boolean) }))
	const entry = { id: `${date}-${session.key}`, date, key: session.key, name: session.workout.name, focus: session.workout.focus, sets: doneSets, duration: Math.round((Date.now() - session.started) / 60000), exercises: completed }
	if (previous) history = history.map(item => item.id === previous.id ? entry : item)
	else history.unshift(entry)
	await saveWorkoutSession(entry)
	await deleteWorkoutDraft(`${date}-${session.key}`)
	el('#session-dialog').close()
	session = null
	selectedDay = (new Date().getDay() + 6) % 7
	refresh()
}

function editPlan() {
	const root = el('#edit-fields')
	root.innerHTML = ['A', 'B', 'C'].map(key => `<div class="edit-day"><label for="plan-${key}">${escapeHTML(plan[key].name)} · ${escapeHTML(plan[key].focus)}</label><textarea id="plan-${key}" data-plan="${key}">${plan[key].exercises.map(exercise => `${escapeHTML(exercise.name)} | ${exercise.sets} | ${escapeHTML(exercise.reps)}`).join('\n')}</textarea></div>`).join('')
	el('#edit-dialog').showModal()
}

function savePlan() {
	const next = structuredClone(basePlan)
	for (const key of ['A', 'B', 'C']) {
		const lines = el(`#plan-${key}`).value.split('\n').map(line => line.trim()).filter(Boolean)
		if (!lines.length) { alert(`Mantenha ao menos um exercício no Treino ${key}.`); return }
		if (lines.length > 30) { alert(`Use no máximo 30 exercícios no Treino ${key}.`); return }
		const parsed = lines.map(line => {
			const [name, setsText = '3', reps = '8–12 repetições'] = line.split('|').map(part => part.trim())
			if (!name || name.length > 120 || reps.length > 80) return null
			const original = basePlan[key].exercises.find(exercise => exercise.name.toLowerCase() === name.toLowerCase())
			return { ...original, name, sets: Math.max(1, Math.min(8, Number.parseInt(setsText, 10) || 3)), reps, cue: original?.cue || 'Faça o movimento com controle e amplitude confortável.', type: original?.type || (/barra|chin|pull|suspens/i.test(name) ? 'pull' : /pike/i.test(name) ? 'pike' : /prancha/i.test(name) ? 'plank' : /elástico|band|face pull|elevação lateral/i.test(name) ? 'band' : 'push') }
		})
		if (parsed.some(exercise => !exercise)) { alert(`Confira nome e repetições dos exercícios do Treino ${key}.`); return }
		next[key].exercises = parsed
	}
	plan = next
	localStorage.setItem(storageKeys.plan, JSON.stringify(plan))
	el('#edit-dialog').close()
	refresh()
}

function resetPlan() {
	if (!confirm('Restaurar o plano original sugerido?')) return
	plan = structuredClone(basePlan)
	localStorage.removeItem(storageKeys.plan)
	el('#edit-dialog').close()
	refresh()
}

function measurementTrend(value, previousValue, unit) {
	if (previousValue == null || previousValue === '') return { icon: 'horizontal_rule', kind: 'first', label: 'Sem comparação anterior' }
	const current = Number(String(value).replace(',', '.'))
	const previous = Number(String(previousValue).replace(',', '.'))
	if (!Number.isFinite(current) || !Number.isFinite(previous)) return { icon: 'horizontal_rule', kind: 'first', label: 'Sem comparação anterior' }
	if (current === previous) return { icon: 'trending_flat', kind: 'same', label: 'Sem alteração' }
	const delta = Math.abs(current - previous).toLocaleString('pt-BR')
	const gain = current > previous
	return { icon: gain ? 'trending_up' : 'trending_down', kind: gain ? 'gain' : 'loss', label: `${gain ? 'Ganho' : 'Perda'} de ${delta} ${unit}` }
}

function renderMeasurementHistory() {
	if (!measurements.length) return '<p class="measurement-empty">Nenhuma medida registrada ainda.</p>'
	return measurements.map((record, index) => {
		const values = measurementFields.map(field => {
			const value = record[field.key]
			if (value == null || value === '') return ''
			const previous = measurements.slice(0, index).reverse().find(entry => entry[field.key] != null && entry[field.key] !== '')?.[field.key]
			const trend = measurementTrend(value, previous, field.unit)
			return `<div class="measurement-value"><span class="measurement-value-label">${field.label}</span><strong>${escapeHTML(value)} <small>${field.unit}</small><span class="measurement-trend ${trend.kind}" title="${trend.label}" aria-label="${trend.label}"><span class="material-symbols-outlined" aria-hidden="true">${trend.icon}</span></span></strong></div>`
		}).join('')
		return `<article class="measurement-record"><strong class="measurement-date">${dateLabel(record.date, { day: 'numeric', month: 'long', year: 'numeric' })}</strong><div class="measurement-values">${values || '<span class="measurement-empty">Sem valores neste registro.</span>'}</div></article>`
	}).reverse().join('')
}

function openHistory() {
	const root = el('#history-list')
	const rows = history.map(item => `<div class="history-item"><div><strong>${escapeHTML(item.name)} · ${escapeHTML(item.focus)}</strong><span>${dateLabel(item.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${item.sets} séries · ${item.duration} min</span></div><span>${escapeHTML(item.key)}</span></div>`).join('')
	const measureInputs = measurementFields.map(field => `<label>${field.inputLabel}<input data-measure="${field.key}" type="number" step="${field.step}" placeholder="—"></label>`).join('')
	root.innerHTML = `<section class="progression measurements-panel"><div class="measurement-panel-heading"><span class="material-symbols-outlined" aria-hidden="true">straighten</span><div><strong>Medidas corporais</strong><small>A cada 15 dias</small></div></div><p>Registre antes do treino, sempre nas mesmas condições. Use medidas e fotos como contexto; seu desempenho e bem-estar também contam.</p><div class="measurement-row">${measureInputs}</div><button class="measure-save" id="save-measure">Salvar medidas</button><h3 class="measurement-history-heading"><span class="material-symbols-outlined" aria-hidden="true">history</span>Histórico de medidas</h3><div class="measurement-history">${renderMeasurementHistory()}</div></section>${history.length ? rows : '<div class="history-empty">Seus treinos concluídos aparecerão aqui.</div>'}`
	el('#history-dialog').showModal()
	el('#save-measure').addEventListener('click', async () => {
		const data = Object.fromEntries(Array.from(root.querySelectorAll('[data-measure]'), input => [input.dataset.measure, input.value.trim()]))
		if (Object.values(data).every(value => !value)) { alert('Preencha pelo menos uma medida.'); return }
		const date = today()
		const record = { id: `${date}-${Date.now()}`, date, ...data }
		try {
			await saveWorkoutMeasurement(record)
			measurements.push(record)
		} catch {
			alert('Não foi possível salvar as medidas neste aparelho.')
			return
		}
		openHistory()
	})
}

function refresh() { renderDate(); renderTabs(); renderWorkout(); renderStats() }

el('#start-workout').addEventListener('click', () => {
	const key = getSchedule()[dayIndex(new Date())].key
	if (key === 'R') { selectedDay = dayIndex(new Date()); renderTabs(); renderWorkout(); el('#plano').scrollIntoView({ behavior: 'smooth' }); return }
	openSession(key)
})
el('#edit-plan').addEventListener('click', editPlan)
el('#save-plan').addEventListener('click', savePlan)
el('#reset-plan').addEventListener('click', resetPlan)
el('#finish-workout').addEventListener('click', finishWorkout)
el('#history-button').addEventListener('click', openHistory)
el('#rest-settings').addEventListener('click', () => openRestPlanner())
el('#save-rest-settings').addEventListener('click', saveRestPlanner)
el('#enable-notifications').addEventListener('click', enableRestReminders)
el('#rest-prev-month').addEventListener('click', () => { calendarMonth.setMonth(calendarMonth.getMonth() - 1); renderRestPlanner() })
el('#rest-next-month').addEventListener('click', () => { calendarMonth.setMonth(calendarMonth.getMonth() + 1); renderRestPlanner() })
el('#session-dialog').addEventListener('click', event => { if (event.target === el('#session-dialog')) el('#session-dialog').close() })
el('#edit-dialog').addEventListener('click', event => { if (event.target === el('#edit-dialog')) el('#edit-dialog').close() })
el('#history-dialog').addEventListener('click', event => { if (event.target === el('#history-dialog')) el('#history-dialog').close() })
el('#rest-dialog').addEventListener('click', event => { if (event.target === el('#rest-dialog')) { restDraft = null; el('#rest-dialog').close() } })
window.addEventListener('message', event => {
	if (event.data?.type === 'OPEN_REST_PLANNER') openRestPlanner(true)
})
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkWeeklyRestReminder() })
window.addEventListener('pageshow', checkWeeklyRestReminder)
document.addEventListener('click', event => {
	const button = event.target.closest('[data-video-id]')
	if (!button) return
	const dialog = el('#video-dialog')
	const video = el('#video-player')
	const videoId = encodeURIComponent(button.dataset.videoId)
	const title = button.dataset.videoTitle
	el('#video-title').textContent = title
	video.title = `Demonstração de ${title} no YouTube`
	video.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=1&hl=pt-BR&playsinline=1&rel=0&mute=1&cc_load_policy=0`
	dialog.showModal()
})
el('#video-dialog').addEventListener('click', event => { if (event.target === el('#video-dialog')) el('#video-dialog').close() })
el('#video-dialog').addEventListener('close', () => { el('#video-player').src = '' })
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', event => {
	event.preventDefault()
	const target = document.getElementById(link.hash.slice(1))
	if (!target) return
	document.querySelectorAll('.nav-link').forEach(item => {
		const active = item === link
		item.classList.toggle('active', active)
		if (active) item.setAttribute('aria-current', 'location')
		else item.removeAttribute('aria-current')
	})
	if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash)
	target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}))
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall = event; el('#install-button').hidden = false })
el('#install-button').addEventListener('click', async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; el('#install-button').hidden = true })
const isLocalhost = ['localhost', '::1'].includes(location.hostname) || location.hostname.endsWith('.localhost') || /^127(?:\.\d{1,3}){3}$/.test(location.hostname)
if ('serviceWorker' in navigator && isLocalhost) {
	window.addEventListener('load', async () => {
		const registrations = await navigator.serviceWorker.getRegistrations()
		await Promise.all(registrations.filter(registration => [registration.active, registration.waiting, registration.installing].some(worker => worker?.scriptURL === new URL('./sw.js', location.href).href)).map(registration => registration.unregister()))
		if ('caches' in window) await Promise.all((await caches.keys()).filter(key => key.startsWith('treino-shell-')).map(key => caches.delete(key)))
	})
} else if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
	window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }))
}
initializeWorkoutStorage().catch(error => console.error('Não foi possível abrir o armazenamento dos treinos.', error))
if (new URLSearchParams(location.search).get('rest') === '1') {
	const url = new URL(location.href)
	url.searchParams.delete('rest')
	window.history.replaceState(null, '', `${url.pathname}${url.hash}`)
	openRestPlanner(true)
} else {
	checkWeeklyRestReminder()
}
window.setInterval(checkWeeklyRestReminder, 60_000)
