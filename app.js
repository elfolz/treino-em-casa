const basePlan = {
	A: { name: 'Treino A', focus: 'Bíceps e costas', duration: '25–35 min', rest: '60–120 s', exercises: [
		{ name: 'Barra supinada · chin-up', sets: 3, reps: '6–12 repetições', cue: 'Palmas voltadas para você, mãos na largura dos ombros.', type: 'pull', gif: 'chin-ups-narrow-parallel-grip' },
		{ name: 'Barra supinada fechada', sets: 2, reps: '6–10 repetições', cue: 'Aproxime as mãos e mantenha os cotovelos junto ao corpo.', type: 'pull', gif: 'chin-ups-narrow-parallel-grip' },
		{ name: 'Barra pronada', sets: 2, reps: '5–10 repetições', cue: 'Palmas para frente; mantenha o tronco firme.', type: 'pull', gif: 'pull-up' },
		{ name: 'Isometria de bíceps', sets: 2, reps: '15–30 segundos', cue: 'Segure no alto com cotovelos flexionados, sem balançar.', type: 'hold' }
	] },
	B: { name: 'Treino B', focus: 'Peitoral e tríceps', duration: '25–35 min', rest: '60–120 s', exercises: [
		{ name: 'Flexão tradicional', sets: 3, reps: '10–20 repetições', cue: 'Mãos um pouco além dos ombros; corpo alinhado.', type: 'push', gif: 'push-up' },
		{ name: 'Flexão diamante', sets: 3, reps: '6–12 repetições', cue: 'Mãos próximas, formando um diamante sob o peito.', type: 'push', gif: 'close-grip-push-up' },
		{ name: 'Flexão declinada', sets: 2, reps: '8–15 repetições', cue: 'Pés em apoio elevado e estável; corpo alinhado.', type: 'push', gif: 'decline-push-up' },
		{ name: 'Flexão esfinge', sets: 2, reps: '6–12 repetições', cue: 'Parta dos antebraços e estenda os cotovelos.', type: 'push', gif: 'push-up-on-lower-arms' }
	] },
	C: { name: 'Treino C', focus: 'Ombros e estabilidade', duration: '25–35 min', rest: '60–120 s', exercises: [
		{ name: 'Flexão Pike', sets: 2, reps: '6–12 repetições', cue: 'Quadril elevado em V invertido; desça a cabeça entre as mãos.', type: 'pike' },
		{ name: 'Barra escapular', sets: 3, reps: '8–15 repetições', cue: 'Braços estendidos; mova as escápulas sem dobrar os cotovelos.', type: 'pull', gif: 'scapular-pull-up' },
		{ name: 'Prancha com toque nos ombros', sets: 3, reps: '10–15 por lado', cue: 'Alterne toques sem deixar o quadril girar.', type: 'plank', gif: 'shoulder-tap' },
		{ name: 'Suspensão ativa', sets: 2, reps: '20–30 segundos', cue: 'Braços estendidos e ombros ativos, afastados das orelhas.', type: 'hang' }
	] }
}
const bandExtras = [
	{ name: 'Elevação lateral com elástico', sets: 3, reps: '12–20 repetições', cue: 'Pise no elástico e eleve os braços até a linha dos ombros.', type: 'band' },
	{ name: 'Band pull-apart', sets: 3, reps: '12–20 repetições', cue: 'Braços à frente; afaste as mãos e aperte as escápulas.', type: 'band' },
	{ name: 'Face pull com elástico', sets: 3, reps: '12–15 repetições', cue: 'Puxe em direção ao rosto; ancore apenas em suporte seguro.', type: 'band' }
]
const schedule = [
	{ day: 'Seg', key: 'A' }, { day: 'Ter', key: 'B' }, { day: 'Qua', key: 'C' }, { day: 'Qui', key: 'A' }, { day: 'Sex', key: 'B' }, { day: 'Sáb', key: 'C' }, { day: 'Dom', key: 'R' }
]
const storageKeys = { plan: 'treino.plan.v1', history: 'treino.history.v1', measures: 'treino.measures.v1' }
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
let plan = read(storageKeys.plan, basePlan)
let history = read(storageKeys.history, [])
let measurements = read(storageKeys.measures, [])
bandExtras.splice(0, bandExtras.length, ...read('treino.band-extras.v1', bandExtras))
let selectedDay = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
let session = null
let deferredInstall = null

const el = (selector, root = document) => root.querySelector(selector)
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const localDate = date => { const d = new Date(date); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const today = () => localDate(new Date())
const dateLabel = (value, options = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('pt-BR', options).format(new Date(`${value}T12:00:00`))
const weekStart = (value = new Date()) => { const d = new Date(value); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d }
const getWorkout = key => key === 'R' ? null : plan[key]
const completedOn = date => history.some(item => item.date === date)

function demoSVG(type) {
	const scenes = {
		pull: '<path class="bar" d="M16 12H66M24 12v7M58 12v7"/><g class="moving"><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v13m0-9-11-9 2-8m9 17 11-9-2-8m-9 26-8 12m8-12 8 12"/></g>',
		push: '<path class="bar" d="M9 52H70"/><g class="moving"><circle class="head" cx="24" cy="33" r="5"/><path class="body" d="m30 35 20 5 9 9m-29-14-6 9-8 8m34-12 10 11m-28-16-4 9 7 6"/></g>',
		pike: '<path class="bar" d="M9 52H70"/><g class="moving"><circle class="head" cx="22" cy="43" r="5"/><path class="body" d="m28 44 14-14 13 15m-27-1-9 7m23-21-8 12-10 9m23-7 8 7"/></g>',
		plank: '<path class="bar" d="M8 53H72"/><g class="moving"><circle class="head" cx="19" cy="35" r="5"/><path class="body" d="m24 37 22 6 14 4m-35-10-7 10m28-5 7 11m-9-15 4 15"/></g>',
		band: '<g class="moving"><circle class="head" cx="40" cy="17" r="5"/><path class="body" d="M40 23v18m0-12L22 34m18-11 18 11M40 41 31 60m9-19 10 19M22 34 18 27m40 7 4-7"/></g><path class="bar" d="M16 27l6 7m40-7-6 7"/>',
		hang: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g class="moving"><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v15m0-12-12-17m12 17 12-17m-12 29-8 12m8-12 8 12"/></g>',
		hold: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g class="moving"><circle class="head" cx="41" cy="24" r="5"/><path class="body" d="M41 30v13m0-9-12-8 1-10m11 18 12-8-1-10m-11 27-8 14m8-14 8 14"/></g>'
	}
	return `<svg viewBox="0 0 80 70" aria-hidden="true">${scenes[type] || scenes.push}</svg>`
}

function demo(exercise, label = 'DEMONSTRAÇÃO') {
	const type = exercise.type
	const gif = exercise.gif ? `<img class="demo-gif" src="https://d3d2ynhodh9o1z.cloudfront.net/exercises/${escapeHTML(exercise.gif)}.gif" alt="Demonstração animada de ${escapeHTML(exercise.name)}" loading="lazy" onload="this.parentElement.classList.add('has-gif')" onerror="this.remove()"><a class="demo-credit" href="https://www.ffocus.me/exercise/${escapeHTML(exercise.gif)}" target="_blank" rel="noopener noreferrer" aria-label="GIF de ${escapeHTML(exercise.name)} via FitFocus">GIF · FitFocus ↗</a>` : ''
	return `<div class="demo ${escapeHTML(type)}">${gif}${demoSVG(type)}<span class="demo-label">${label}</span></div>`
}

function renderDate() {
	const d = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
	el('#today-date').textContent = d.toLocaleUpperCase('pt-BR')
	const todayWorkout = schedule[(new Date().getDay() + 6) % 7]
	const workout = getWorkout(todayWorkout.key)
	el('#hero-title').textContent = workout ? `${workout.name} · ${workout.focus}.` : 'Dia de recuperar.'
	el('#hero-summary').textContent = workout ? `${workout.exercises.length} exercícios · ${workout.duration} · respeite seu ritmo.` : 'Descanse. A recuperação também faz parte do treino.'
	el('#start-workout').innerHTML = workout ? 'Começar treino <span>→</span>' : 'Ver meu plano <span>→</span>'
}

function renderTabs() {
	const root = el('#day-tabs')
	root.innerHTML = schedule.map((item, index) => {
		const done = history.some(entry => entry.date === today() && entry.key === item.key)
		const marker = item.key === 'R' ? 'off' : item.key
		return `<button class="day-tab ${index === selectedDay ? 'active' : ''} ${done ? 'complete' : ''}" role="tab" aria-selected="${index === selectedDay}" data-day="${index}"><b>${item.day}</b><small>${done ? '✓' : marker}</small></button>`
	}).join('')
	root.querySelectorAll('.day-tab').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); renderTabs(); renderWorkout() }))
}

function renderWorkout() {
	const item = schedule[selectedDay]
	const workout = getWorkout(item.key)
	const root = el('#workout-detail')
	if (!workout) {
		root.innerHTML = `<div class="workout-meta"><strong>Domingo · Recuperação</strong><span>Mobilidade leve ou descanso</span></div><div class="progression"><strong>Recuperar também é progredir.</strong><p>Durma bem e retome o ciclo quando estiver recuperado. Se houver dor articular ou fadiga persistente, descanse mais.</p></div>`
		return
	}
	const extras = item.key === 'C' ? bandExtras : []
	const exercises = [...workout.exercises, ...extras]
	root.innerHTML = `<div class="workout-meta"><strong>${workout.name} · ${workout.focus}</strong><span>${workout.duration} &nbsp;·&nbsp; pausa ${workout.rest}</span></div><div class="exercise-list">${exercises.map((exercise, index) => `<article class="exercise">${demo(exercise)}<div class="exercise-copy"><h3>${escapeHTML(exercise.name)}</h3><p>${escapeHTML(exercise.cue)}</p></div><div class="exercise-info"><b>${exercise.sets} séries</b>${escapeHTML(exercise.reps)}<button class="exercise-action" data-open="${item.key}" data-exercise="${index}">Registrar</button></div></article>`).join('')}</div><div class="progression"><strong>Progressão · 8 semanas</strong><p>Semanas 1–2: 2 séries por exercício. Semanas 3–4: séries completas. Semanas 5–6: aumente repetições aos poucos. Semanas 7–8: torne o movimento mais difícil. Desça controlando por 2–3 s e pare com 1–3 repetições em reserva.</p></div><div class="progression"><strong>Se ainda não faz barra fixa</strong><p>Use barras negativas: alcance o alto com apoio firme e desça devagar em 3–5 s. A Super Band ajuda na progressão; use ponto de ancoragem seguro.</p></div>`
	root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openSession(button.dataset.open, Number(button.dataset.exercise))))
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

function openSession(key, focusIndex = -1) {
	const workout = getWorkout(key)
	if (!workout) return
	const exercises = [...workout.exercises, ...(key === 'C' ? bandExtras : [])]
	session = { key, workout, exercises, checks: exercises.map(exercise => Array(exercise.sets).fill(false)), logs: exercises.map(exercise => Array(exercise.sets).fill(null)), started: Date.now() }
	el('#session-title').textContent = `${workout.name} · ${workout.focus}`
	renderSession()
	el('#session-dialog').showModal()
	if (focusIndex >= 0) el('#session-body').querySelectorAll('.session-exercise')[focusIndex]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

function renderSession() {
	const root = el('#session-body')
	root.innerHTML = session.exercises.map((exercise, exerciseIndex) => `<article class="session-exercise">${demo(exercise, 'MOVIMENTO')}<div><h3>${escapeHTML(exercise.name)}</h3><p>${escapeHTML(exercise.cue)} · alvo: ${escapeHTML(exercise.reps)}</p><div class="set-controls">${Array.from({ length: exercise.sets }, (_, setIndex) => `<label class="set-check ${session.checks[exerciseIndex][setIndex] ? 'done' : ''}"><input type="checkbox" data-exercise="${exerciseIndex}" data-set="${setIndex}" ${session.checks[exerciseIndex][setIndex] ? 'checked' : ''}>Série ${setIndex + 1}</label>`).join('')}</div><div class="measurement-row">${session.checks[exerciseIndex].map((checked, setIndex) => checked ? `<label>Reps / tempo<input type="text" inputmode="decimal" placeholder="Ex.: 8 reps" data-log-exercise="${exerciseIndex}" data-log-set="${setIndex}" value="${escapeHTML(session.logs[exerciseIndex][setIndex] ?? '')}"></label>` : '').join('')}</div></div></article>`).join('')
	root.querySelectorAll('input[type="checkbox"]').forEach(input => input.addEventListener('change', () => {
		const exerciseIndex = Number(input.dataset.exercise), setIndex = Number(input.dataset.set)
		session.checks[exerciseIndex][setIndex] = input.checked
		renderSession()
		el('#session-body').querySelectorAll('input[type="checkbox"]')[setIndex]?.focus({ preventScroll: true })
	}))
	root.querySelectorAll('[data-log-exercise]').forEach(input => input.addEventListener('input', () => { session.logs[Number(input.dataset.logExercise)][Number(input.dataset.logSet)] = input.value }))
	const done = session.checks.flat().filter(Boolean).length
	const total = session.checks.flat().length
	el('#session-progress').textContent = `${done} de ${total} séries feitas`
	el('#finish-workout').disabled = done === 0
	el('#finish-workout').style.opacity = done === 0 ? '.55' : '1'
}

function finishWorkout() {
	const doneSets = session.checks.flat().filter(Boolean).length
	if (!doneSets) return
	const date = today()
	const previous = history.find(item => item.date === date && item.key === session.key)
	const completed = session.exercises.map((exercise, index) => ({ name: exercise.name, sets: exercise.sets, completed: session.checks[index].filter(Boolean).length, logs: session.logs[index].filter(Boolean) }))
	const entry = { id: previous?.id || `${date}-${session.key}-${Date.now()}`, date, key: session.key, name: session.workout.name, focus: session.workout.focus, sets: doneSets, duration: Math.round((Date.now() - session.started) / 60000), exercises: completed }
	if (previous) history = history.map(item => item.id === previous.id ? entry : item)
	else history.unshift(entry)
	localStorage.setItem(storageKeys.history, JSON.stringify(history))
	el('#session-dialog').close()
	selectedDay = (new Date().getDay() + 6) % 7
	refresh()
}

function editPlan() {
	const root = el('#edit-fields')
	root.innerHTML = ['A', 'B', 'C'].map(key => `<div class="edit-day"><label for="plan-${key}">${plan[key].name} · ${plan[key].focus}</label><textarea id="plan-${key}" data-plan="${key}">${plan[key].exercises.map(exercise => `${exercise.name} | ${exercise.sets} | ${exercise.reps}`).join('\n')}${key === 'C' ? `\n${bandExtras.map(exercise => `${exercise.name} | ${exercise.sets} | ${exercise.reps}`).join('\n')}` : ''}</textarea></div>`).join('')
	el('#edit-dialog').showModal()
}

function savePlan() {
	const next = structuredClone(basePlan)
	for (const key of ['A', 'B', 'C']) {
		const lines = el(`#plan-${key}`).value.split('\n').map(line => line.trim()).filter(Boolean)
		if (!lines.length) { alert(`Mantenha ao menos um exercício no Treino ${key}.`); return }
		const parsed = lines.map(line => {
			const [name, setsText = '3', reps = '8–12 repetições'] = line.split('|').map(part => part.trim())
			const original = [...basePlan[key].exercises, ...(key === 'C' ? bandExtras : [])].find(exercise => exercise.name.toLowerCase() === name.toLowerCase())
			return { name, sets: Math.max(1, Math.min(8, Number.parseInt(setsText, 10) || 3)), reps, cue: 'Faça o movimento com controle e amplitude confortável.', type: /barra|chin|pull|suspens/i.test(name) ? 'pull' : /pike/i.test(name) ? 'pike' : /prancha/i.test(name) ? 'plank' : /elástico|band|face pull|elevação lateral/i.test(name) ? 'band' : 'push', ...(original?.gif ? { gif: original.gif } : {}) }
		})
		next[key].exercises = parsed.filter(exercise => key !== 'C' || !bandExtras.some(extra => extra.name.toLowerCase() === exercise.name.toLowerCase()))
		if (key === 'C') bandExtras.splice(0, bandExtras.length, ...parsed.filter(exercise => !basePlan.C.exercises.some(base => base.name.toLowerCase() === exercise.name.toLowerCase())))
	}
	plan = next
	localStorage.setItem(storageKeys.plan, JSON.stringify(plan))
	localStorage.setItem('treino.band-extras.v1', JSON.stringify(bandExtras))
	el('#edit-dialog').close()
	refresh()
}

function resetPlan() {
	if (!confirm('Restaurar o plano original sugerido?')) return
	plan = structuredClone(basePlan)
	bandExtras.splice(0, bandExtras.length, { name: 'Elevação lateral com elástico', sets: 3, reps: '12–20 repetições', cue: 'Pise no elástico e eleve os braços até a linha dos ombros.', type: 'band' }, { name: 'Band pull-apart', sets: 3, reps: '12–20 repetições', cue: 'Braços à frente; afaste as mãos e aperte as escápulas.', type: 'band' }, { name: 'Face pull com elástico', sets: 3, reps: '12–15 repetições', cue: 'Puxe em direção ao rosto; ancore apenas em suporte seguro.', type: 'band' })
	localStorage.removeItem(storageKeys.plan)
	localStorage.removeItem('treino.band-extras.v1')
	el('#edit-dialog').close()
	refresh()
}

function openHistory() {
	const root = el('#history-list')
	const rows = history.map(item => `<div class="history-item"><div><strong>${escapeHTML(item.name)} · ${escapeHTML(item.focus)}</strong><span>${dateLabel(item.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${item.sets} séries · ${item.duration} min</span></div><span>${escapeHTML(item.key)}</span></div>`).join('')
	root.innerHTML = `${history.length ? rows : '<div class="history-empty">Seus treinos concluídos aparecerão aqui.</div>'}<div class="progression"><strong>Medidas corporais · a cada 15 dias</strong><p>Registre antes do treino, sempre nas mesmas condições. Use medidas e fotos como contexto; seu desempenho e bem-estar também contam.</p><div class="measurement-row"><label>Braço (cm)<input data-measure="arm" type="number" step="0.1" placeholder="—"></label><label>Peitoral (cm)<input data-measure="chest" type="number" step="0.1" placeholder="—"></label><label>Ombros (cm)<input data-measure="shoulders" type="number" step="0.1" placeholder="—"></label><label>Reps máximas na barra<input data-measure="pullups" type="number" step="1" placeholder="—"></label><label>Reps máximas em flexões<input data-measure="pushups" type="number" step="1" placeholder="—"></label></div><button class="measure-save" id="save-measure">Salvar medidas</button><div class="measurement-history">${measurements.slice().reverse().map(item => `${dateLabel(item.date)} · braço ${item.arm || '—'} cm · peitoral ${item.chest || '—'} cm · ombros ${item.shoulders || '—'} cm · barra ${item.pullups || '—'} reps · flexões ${item.pushups || '—'} reps`).join('<br>')}</div></div>`
	el('#history-dialog').showModal()
	el('#save-measure').addEventListener('click', () => {
		const data = Object.fromEntries(Array.from(root.querySelectorAll('[data-measure]'), input => [input.dataset.measure, input.value.trim()]))
		if (Object.values(data).every(value => !value)) { alert('Preencha pelo menos uma medida.'); return }
		measurements.push({ date: today(), ...data })
		localStorage.setItem(storageKeys.measures, JSON.stringify(measurements))
		openHistory()
	})
}

function refresh() { renderDate(); renderTabs(); renderWorkout(); renderStats() }

el('#start-workout').addEventListener('click', () => {
	const key = schedule[(new Date().getDay() + 6) % 7].key
	if (key === 'R') { selectedDay = 6; renderTabs(); renderWorkout(); el('#plano').scrollIntoView({ behavior: 'smooth' }); return }
	openSession(key)
})
el('#edit-plan').addEventListener('click', editPlan)
el('#save-plan').addEventListener('click', savePlan)
el('#reset-plan').addEventListener('click', resetPlan)
el('#finish-workout').addEventListener('click', finishWorkout)
el('#history-button').addEventListener('click', openHistory)
el('#session-dialog').addEventListener('click', event => { if (event.target === el('#session-dialog')) el('#session-dialog').close() })
el('#edit-dialog').addEventListener('click', event => { if (event.target === el('#edit-dialog')) el('#edit-dialog').close() })
el('#history-dialog').addEventListener('click', event => { if (event.target === el('#history-dialog')) el('#history-dialog').close() })
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall = event; el('#install-button').hidden = false })
el('#install-button').addEventListener('click', async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; el('#install-button').hidden = true })
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
refresh()
