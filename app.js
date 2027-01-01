import { basePlan, exerciseIds, getPlanForDate, preDumbbellPlan, equipmentTransitionDate, videoGuides, shortVideoIds, workoutIds } from './workout-config.js'
import {
	loadPlan, read, readText, remove, restStorageKey, storageKeys, writeJSON, writeText,
	getAppSetting, saveAppSetting, getWorkoutDraft, getWorkoutDrafts, saveWorkoutDraft, deleteWorkoutDraft, clearWorkoutDrafts, getWorkoutSessions,
	saveWorkoutSession, deleteWorkoutSession, clearWorkoutSessions, getWorkoutMeasurements, saveWorkoutMeasurement, clearWorkoutMeasurements, normalizePlan, migrateNeckHypertrophyPlan
} from './storage.js'
import { signInWithGoogle, signOutFromFirebase, watchAuthState, syncUserData, watchUserData, saveUserRecord, deleteUserRecord } from './firebase-sync.js'
import { escapeHTML, localDate, today, dateLabel, weekStart, weekKey, dayIndex } from './date-utils.js'
import { renderWorkoutTipsCarousel, setupWorkoutTipsCarousel, stopWorkoutTipsCarousel } from './workout-tips.js'
import { createUuid, isLocalHost } from './environment-utils.js'

const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const weekdayNames = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo']
const sundayFirstWeekdayOrder = [6, 0, 1, 2, 3, 4, 5]

const measurementFields = [
	{ key: 'abdomen', inputLabel: 'Abdômen (cm)', label: 'Abdômen', unit: 'cm', step: '0.1' },
	{ key: 'arm', inputLabel: 'Braço (cm)', label: 'Braço', unit: 'cm', step: '0.1' },
	{ key: 'chest', inputLabel: 'Peitoral (cm)', label: 'Peitoral', unit: 'cm', step: '0.1' },
	{ key: 'shoulders', inputLabel: 'Ombros (cm)', label: 'Ombros', unit: 'cm', step: '0.1' },
	{ key: 'pullups', inputLabel: 'Reps máximas na barra', label: 'Barra', unit: 'reps', step: '1' },
	{ key: 'pushups', inputLabel: 'Reps máximas em flexões', label: 'Flexões', unit: 'reps', step: '1' }
]
let plan = loadPlan()
const temporaryPlanStorageKey = 'treino.plan.pre-dumbbell.v1'
const savedTemporaryBandPlan = read(temporaryPlanStorageKey, null)
let temporaryBandPlan = normalizePlan(savedTemporaryBandPlan || structuredClone(preDumbbellPlan), preDumbbellPlan)
if (savedTemporaryBandPlan) temporaryBandPlan = migrateNeckHypertrophyPlan(temporaryBandPlan, preDumbbellPlan, 'treino.rollout.neck-hypertrophy.pre-dumbbell.v1')
if (savedTemporaryBandPlan && JSON.stringify(savedTemporaryBandPlan) !== JSON.stringify(temporaryBandPlan)) writeJSON(temporaryPlanStorageKey, temporaryBandPlan)
let history = []
let measurements = []
let restSettings = { weekly: {}, overrides: {} }
const getRestSettingsRecord = () => ({ ...restSettings, id: 'calendar', updatedAt: Number(restSettings.updatedAt) || 0 })
let selectedDay = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
let session = null
let firebaseUser = null
let unsubscribeFirebaseData = null
let authGeneration = 0
let draftSyncTimer = null
let deferredInstall = null
let restDraft = null
let timerInterval = null
let timerStartedAt = 0
let timerElapsedMs = 0
let timerWakeLock = null
let timerWakeLockRequest = 0
let timerWakeLockUnavailable = false
let timerCloseBlocked = false
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)

const el = (selector, root = document) => root.querySelector(selector)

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
		const dateKey = localDate(date)
		return { day, key, date: dateKey, workoutId: getWorkout(key, dateKey)?.id || null }
	})
}
const getWorkout = (key, date = today()) => key === 'R' ? null : getPlanForDate(date, plan, temporaryBandPlan)[key]
const getWorkoutSlot = workoutId => Object.keys(workoutIds).find(key => workoutIds[key] === workoutId) || null
const getWorkoutById = (workoutId, date = today()) => {
	const key = getWorkoutSlot(workoutId)
	return key ? getWorkout(key, date) : null
}
const completedOn = date => history.some(item => item.date === date)

const legacyExerciseNameMap = new Map([['Pelvic tilt (inclinação pélvica posterior)', 'Inclinação pélvica anterior']])
function normalizeWorkoutRecord(record) {
	let date = record?.date
	const key = getWorkoutSlot(record?.workoutId) || record?.slot || record?.key
	if (!record?.workoutId && record?.key && date) {
		const schedule = getSchedule(new Date(`${date}T12:00:00`))
		if (schedule.find(item => item.date === date)?.key !== key) {
			const plannedDate = schedule.filter(item => item.key === key && item.date <= date).at(-1)?.date
			if (plannedDate) date = plannedDate
		}
	}
	const workout = key && date ? getWorkout(key, date) : getWorkoutById(record?.workoutId, date)
	if (!date || !workout) return record
	const workoutId = workout.id
	const exercises = Array.isArray(record.exercises) ? record.exercises.map(saved => {
		const canonicalName = saved?.id ? saved.name : legacyExerciseNameMap.get(saved?.name) || saved?.name
		const configured = saved?.id
			? workout.exercises.find(exercise => exercise.id === saved.id)
			: workout.exercises.find(exercise => exercise.name === canonicalName)
		return { ...saved, id: configured?.id || saved?.id || createUuid(), name: canonicalName || saved?.name }
	}) : []
	const rest = { ...record }
	delete rest.key
	return { ...rest, id: `${date}-${workoutId}`, date, workoutId, slot: getWorkoutSlot(workoutId) || key, name: record.name || workout.name, focus: record.focus || workout.focus, exercises }
}

function normalizeWorkoutDraftIdentity(draft) {
	let date = draft?.date || draft?.id?.slice(0, 10)
	const slot = getWorkoutSlot(draft?.workoutId) || draft?.slot || draft?.key
	if (!draft?.workoutId && draft?.key && date) {
		const schedule = getSchedule(new Date(`${date}T12:00:00`))
		if (schedule.find(item => item.date === date)?.key !== slot) {
			const plannedDate = schedule.filter(item => item.key === slot && item.date <= date).at(-1)?.date
			if (plannedDate) date = plannedDate
		}
	}
	const workout = slot && date ? getWorkout(slot, date) : getWorkoutById(draft?.workoutId, date)
	if (!workout) return draft
	const rest = { ...draft }
	delete rest.key
	return { ...rest, id: `${date}-${workout.id}`, date, workoutId: workout.id, slot: getWorkoutSlot(workout.id) || slot }
}

function normalizeRecords(records, normalize) {
	const byId = new Map()
	const legacyIds = []
	for (const record of records) {
		const normalized = normalize(record)
		if (record.id !== normalized.id) legacyIds.push(record.id)
		const current = byId.get(normalized.id)
		if (!current || Number(normalized.updatedAt) >= Number(current.updatedAt)) byId.set(normalized.id, normalized)
	}
	return { records: [...byId.values()], legacyIds }
}

async function initializeWorkoutStorage() {
	const storedRestSettings = await getAppSetting(restStorageKey)
	if (storedRestSettings) restSettings = storedRestSettings
	else {
		restSettings = read(restStorageKey, { weekly: {}, overrides: {} })
		await saveAppSetting(restStorageKey, restSettings)
	}
	remove(restStorageKey)
	restSettings.weekly ||= {}
	restSettings.overrides ||= {}
	const legacyHistory = read('treino.history.v1', [])
	if (Array.isArray(legacyHistory) && legacyHistory.length) {
		for (const item of legacyHistory) {
			if (item?.date && item?.key) await saveWorkoutSession({ ...item, id: `${item.date}-${item.key}` })
		}
		remove('treino.history.v1')
	}
	const legacyDraft = read('treino.session.v1', null)
	if (legacyDraft?.key && Array.isArray(legacyDraft.checks) && Array.isArray(legacyDraft.logs)) {
		const workout = getWorkout(legacyDraft.key, today())
		const id = workout ? `${today()}-${workout.id}` : null
		if (workout && !await getWorkoutDraft(id)) await saveWorkoutDraft({ ...legacyDraft, id, date: today(), workoutId: workout.id, slot: legacyDraft.key })
		remove('treino.session.v1')
	}
	const legacyMeasurements = read(storageKeys.measures, [])
	if (Array.isArray(legacyMeasurements) && legacyMeasurements.length) {
		for (const [index, item] of legacyMeasurements.entries()) {
			if (item?.date) await saveWorkoutMeasurement({ ...item, id: item.id || `${item.date}-${index}` })
		}
		remove(storageKeys.measures)
	}
	const storedSessions = normalizeRecords(await getWorkoutSessions(), normalizeWorkoutRecord)
	await Promise.all(storedSessions.records.map(saveWorkoutSession))
	await Promise.all(storedSessions.legacyIds.map(deleteWorkoutSession))
	history = storedSessions.records.sort((a, b) => b.date.localeCompare(a.date))
	const storedDrafts = normalizeRecords(await getWorkoutDrafts(), normalizeWorkoutDraft)
	await Promise.all(storedDrafts.records.map(saveWorkoutDraft))
	await Promise.all(storedDrafts.legacyIds.map(deleteWorkoutDraft))
	measurements = (await getWorkoutMeasurements()).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
	const todayWorkout = getSchedule()[dayIndex(new Date())]
	session = todayWorkout.key === 'R' ? null : await createSessionState(todayWorkout.workoutId, -1, true, todayWorkout.date)
	refresh()
}

function normalizeRepLog(value, exercise) {
	const canonical = text => String(text).trim().toLocaleLowerCase().replace(/[–—−]/g, '-').replace(/\s+/g, ' ')
	if (value == null || canonical(value) === canonical(exercise.reps)) return ''
	return value
}

function normalizeWorkoutDraft(draft) {
	const normalized = normalizeWorkoutDraftIdentity(draft)
	const workout = getWorkoutById(normalized.workoutId, normalized.date)
	if (!workout || !Array.isArray(normalized.logs)) return normalized
	const sourceIndex = (exercise, index) => {
		const mappedIndex = normalized.exerciseIds?.indexOf(exercise.id) ?? -1
		return mappedIndex >= 0 ? mappedIndex : index
	}
	const checks = workout.exercises.map((exercise, index) => Array.from({ length: exercise.sets }, (_, setIndex) => normalized.checks?.[sourceIndex(exercise, index)]?.[setIndex] === true))
	const logs = workout.exercises.map((exercise, index) => Array.from({ length: exercise.sets }, (_, setIndex) => normalizeRepLog(normalized.logs[sourceIndex(exercise, index)]?.[setIndex], exercise)))
	const loads = workout.exercises.map((exercise, index) => Array.from({ length: exercise.sets }, (_, setIndex) => normalized.loads?.[sourceIndex(exercise, index)]?.[setIndex] ?? ''))
	const exerciseIdsForDraft = workout.exercises.map(exercise => exercise.id)
	const changed = JSON.stringify(normalized.exerciseIds) !== JSON.stringify(exerciseIdsForDraft)
		|| JSON.stringify(normalized.checks) !== JSON.stringify(checks)
		|| JSON.stringify(normalized.logs) !== JSON.stringify(logs)
		|| JSON.stringify(normalized.loads || []) !== JSON.stringify(loads)
	return { ...normalized, exerciseIds: exerciseIdsForDraft, checks, logs, loads, updatedAt: changed ? Date.now() : normalized.updatedAt }
}
function mergeCloudRecords(localRecords, cloudRecords) {
	const records = new Map(cloudRecords.map(record => [record.id, record]))
	for (const record of localRecords) {
		const current = records.get(record.id)
		if (!current || Number(record.updatedAt) >= Number(current.updatedAt)) records.set(record.id, { ...record, updatedAt: Number(record.updatedAt) || Date.now() })
	}
	return [...records.values()]
}

function setSyncStatus(message) {
	el('#sync-status').textContent = message
}

function showFirebaseError(error) {
	console.error('Firebase sync error', error)
	if (error?.code === 'auth/unauthorized-domain') setSyncStatus('Autorize este domínio no Firebase Auth')
	else if (error?.code === 'auth/popup-closed-by-user') setSyncStatus('Login cancelado')
	else if (error?.code === 'auth/popup-blocked') setSyncStatus('Permita a janela de login Google')
	else if (error?.code === 'PERMISSION_DENIED' || error?.code === 'database/permission-denied') setSyncStatus('Verifique as regras do Realtime Database')
	else setSyncStatus('Firebase indisponível; dados locais preservados')
}

async function applyRemoteSnapshot(user, data, generation) {
	const [localSessions, localMeasurements, localDrafts] = await Promise.all([getWorkoutSessions(), getWorkoutMeasurements(), getWorkoutDrafts()])
	const normalizedCloudSessions = normalizeRecords(data.sessions, normalizeWorkoutRecord)
	const normalizedCloudDrafts = normalizeRecords(data.drafts, normalizeWorkoutDraft)
	if (normalizedCloudSessions.legacyIds.length) await syncMigratedRecords(user, 'workouts', normalizedCloudSessions)
	if (normalizedCloudDrafts.legacyIds.length) await syncMigratedRecords(user, 'workoutDrafts', normalizedCloudDrafts)
	const sessions = mergeCloudRecords(localSessions.map(normalizeWorkoutRecord), normalizedCloudSessions.records)
	const cloudMeasurements = mergeCloudRecords(localMeasurements, data.measurements)
	const drafts = mergeCloudRecords(localDrafts.map(normalizeWorkoutDraft), normalizedCloudDrafts.records)
	const syncedSettings = mergeCloudRecords([getRestSettingsRecord()], data.settings || []).find(record => record.id === 'calendar')
	await Promise.all([
		...sessions.map(record => saveWorkoutSession(record)),
		...cloudMeasurements.map(record => saveWorkoutMeasurement(record)),
		...drafts.map(record => saveWorkoutDraft(record))
	])
	if (generation !== authGeneration || firebaseUser?.uid !== user.uid) return
	if (syncedSettings) {
		restSettings = { weekly: {}, overrides: {}, ...syncedSettings }
		delete restSettings.id
		await saveAppSetting(restStorageKey, restSettings)
		const remoteSetting = (data.settings || []).find(record => record.id === 'calendar')
		if (Number(syncedSettings.updatedAt) > Number(remoteSetting?.updatedAt)) syncSavedRecord('settings', syncedSettings)
	}
	const remoteDrafts = new Map(data.drafts.map(record => [record.id, record]))
	for (const draft of drafts) if (Number(draft.updatedAt) > Number(remoteDrafts.get(draft.id)?.updatedAt)) syncSavedRecord('workoutDrafts', draft)
	history = sessions.sort((a, b) => b.date.localeCompare(a.date))
	measurements = cloudMeasurements.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
	refresh()
	setSyncStatus('Sincronizado com Google')
}

async function syncMigratedRecords(user, collection, normalized) {
	await Promise.all(normalized.records.map(record => saveUserRecord(user, collection, record)))
	await Promise.all(normalized.legacyIds.map(id => deleteUserRecord(user, collection, id)))
}

async function handleFirebaseAuth(user) {
	const generation = ++authGeneration
	firebaseUser = user
	unsubscribeFirebaseData?.()
	unsubscribeFirebaseData = null
	const button = el('#firebase-auth-button')
	button.textContent = user ? 'Sair do Google' : 'Entrar com Google'
	setSyncStatus(user ? 'Conectando ao Realtime Database…' : 'Entre para sincronizar')
	if (!user) return
	try {
		await storageReady
		if (generation !== authGeneration) return
		const localOwner = readText('treino.firebase.uid.v1')
		const ownsLocalData = !localOwner || localOwner === user.uid
		const [localSessions, localMeasurements, storedDrafts] = await Promise.all([getWorkoutSessions(), getWorkoutMeasurements(), getWorkoutDrafts()])
		const localDrafts = storedDrafts.map(normalizeWorkoutDraft)
		const localSettings = ownsLocalData ? [getRestSettingsRecord()] : []
		const synced = await syncUserData(user, ownsLocalData ? localSessions : [], ownsLocalData ? localMeasurements : [], ownsLocalData ? localDrafts : [], localSettings)
		if (generation !== authGeneration) return
		const normalizedSessions = normalizeRecords(synced.sessions, normalizeWorkoutRecord)
		const normalizedDrafts = normalizeRecords(synced.drafts, normalizeWorkoutDraft)
		const syncedRestSettings = synced.settings.find(record => record.id === 'calendar')
		if (normalizedSessions.legacyIds.length) await syncMigratedRecords(user, 'workouts', normalizedSessions)
		if (normalizedDrafts.legacyIds.length) await syncMigratedRecords(user, 'workoutDrafts', normalizedDrafts)
		if (generation !== authGeneration) return
		if (!ownsLocalData) await Promise.all([clearWorkoutSessions(), clearWorkoutMeasurements(), clearWorkoutDrafts()])
		if (syncedRestSettings) {
			restSettings = { weekly: {}, overrides: {}, ...syncedRestSettings }
			delete restSettings.id
			await saveAppSetting(restStorageKey, restSettings)
		} else if (!ownsLocalData) {
			restSettings = { weekly: {}, overrides: {} }
			await saveAppSetting(restStorageKey, restSettings)
		}
		const latestLocalDrafts = ownsLocalData ? await getWorkoutDrafts() : []
		const cleanDrafts = mergeCloudRecords(latestLocalDrafts.map(normalizeWorkoutDraft), normalizedDrafts.records)
		await Promise.all([
			...normalizedSessions.records.map(record => saveWorkoutSession(record)),
			...synced.measurements.map(record => saveWorkoutMeasurement(record)),
			...cleanDrafts.map(record => saveWorkoutDraft(record)),
			...cleanDrafts.map(record => saveUserRecord(user, 'workoutDrafts', record))
		])
		writeText('treino.firebase.uid.v1', user.uid)
		if (!el('#session-dialog').open) {
			const todayWorkout = getSchedule()[dayIndex(new Date())]
			session = todayWorkout.key === 'R' ? null : await createSessionState(todayWorkout.workoutId, -1, true, todayWorkout.date)
		}
		history = normalizedSessions.records.sort((a, b) => b.date.localeCompare(a.date))
		measurements = synced.measurements.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
		refresh()
		setSyncStatus('Sincronizado com Google')
		unsubscribeFirebaseData = await watchUserData(user, data => {
			void applyRemoteSnapshot(user, data, generation).catch(showFirebaseError)
		}, showFirebaseError)
	} catch (error) {
		if (generation === authGeneration) showFirebaseError(error)
	}
}

function syncSavedRecord(collection, record) {
	if (!firebaseUser) return
	void saveUserRecord(firebaseUser, collection, record).then(() => {
		if (firebaseUser) setSyncStatus('Sincronizado com Google')
	}).catch(showFirebaseError)
}
function saveSessionDraft() {
	const ownerUid = firebaseUser?.uid
	session.logs = session.logs.map((values, index) => values.map(value => normalizeRepLog(value, session.exercises[index])))
	const draft = { id: `${session.date}-${session.workoutId}`, date: session.date, workoutId: session.workoutId, slot: session.slot, exerciseIds: session.exercises.map(exercise => exercise.id), checks: session.checks, logs: session.logs, loads: session.loads, started: session.started, updatedAt: Date.now() }
	void saveWorkoutDraft(draft).then(() => {
		if (!ownerUid) return
		setSyncStatus('Sincronizando rascunho…')
		clearTimeout(draftSyncTimer)
		draftSyncTimer = setTimeout(() => {
			if (firebaseUser?.uid === ownerUid) syncSavedRecord('workoutDrafts', draft)
		}, 350)
	}).catch(error => console.error('Não foi possível salvar o rascunho do treino.', error))
}

function deleteSyncedRecord(collection, id) {
	if (!firebaseUser) return
	void deleteUserRecord(firebaseUser, collection, id).catch(showFirebaseError)
}
function demoSVG(type) {
	const scenes = {
		pull: '<path class="bar" d="M16 12H66M24 12v7M58 12v7"/><g><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v13m0-9-11-9 2-8m9 17 11-9-2-8m-9 26-8 12m8-12 8 12"/></g>',
		push: '<path class="bar" d="M9 52H70"/><g><circle class="head" cx="24" cy="33" r="5"/><path class="body" d="m30 35 20 5 9 9m-29-14-6 9-8 8m34-12 10 11m-28-16-4 9 7 6"/></g>',
		pike: '<path class="bar" d="M9 52H70"/><g><circle class="head" cx="22" cy="43" r="5"/><path class="body" d="m28 44 14-14 13 15m-27-1-9 7m23-21-8 12-10 9m23-7 8 7"/></g>',
		plank: '<path class="bar" d="M8 53H72"/><g><circle class="head" cx="19" cy="35" r="5"/><path class="body" d="m24 37 22 6 14 4m-35-10-7 10m28-5 7 11m-9-15 4 15"/></g>',
		band: '<g><circle class="head" cx="40" cy="17" r="5"/><path class="body" d="M40 23v18m0-12L22 34m18-11 18 11M40 41 31 60m9-19 10 19M22 34 18 27m40 7 4-7"/></g><path class="bar" d="M16 27l6 7m40-7-6 7"/>',
		hang: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g><circle class="head" cx="41" cy="28" r="5"/><path class="body" d="M41 34v15m0-12-12-17m12 17 12-17m-12 29-8 12m8-12 8 12"/></g>',
		hold: '<path class="bar" d="M13 12H68M20 12v8M61 12v8"/><g><circle class="head" cx="41" cy="24" r="5"/><path class="body" d="M41 30v13m0-9-12-8 1-10m11 18 12-8-1-10m-11 27-8 14m8-14 8 14"/></g>',
		neck: '<path class="bar" d="M14 56H66"/><circle class="head" cx="40" cy="17" r="7"/><path class="body" d="M40 24v22m-16 0h32M40 46 28 62m12-16 12 16"/><path class="bar" d="M30 13h-5m30 0h-5"/>'
	}
	return `<svg viewBox="0 0 80 70" aria-hidden="true">${scenes[type] || scenes.push}</svg>`
}

function demo(exercise) {
	const type = exercise.type
	const configuredGuide = videoGuides[exercise.id]
	const guide = typeof configuredGuide === 'string' ? { id: configuredGuide, start: 0 } : configuredGuide
	const startLink = guide && typeof configuredGuide !== 'string' ? `?t=${guide.start}s` : ''
	const video = guide ? `<button class="demo-video-trigger" type="button" data-exercise-id="${escapeHTML(exercise.id)}" data-video-title="${escapeHTML(exercise.name)}" aria-label="Assistir demonstração de ${escapeHTML(exercise.name)}"><img src="https://i.ytimg.com/vi/${escapeHTML(guide.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="demo-play-icon material-symbols-outlined" aria-hidden="true">play_arrow</span><span class="demo-watch-label">${shortVideoIds.has(guide.id) ? 'Assistir Short' : 'Assistir demonstração'}</span></button><a class="demo-credit" href="https://youtu.be/${escapeHTML(guide.id)}${startLink}" target="_blank" rel="noopener noreferrer" aria-label="Abrir demonstração no YouTube">YouTube <span class="material-symbols-outlined" aria-hidden="true">open_in_new</span></a>` : ''
	return `<div class="demo ${escapeHTML(type)}${guide ? ' has-video' : ''}">${video || demoSVG(type)}</div>`
}

function formatVideoTimestamp(seconds) {
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function renderDate() {
	const d = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
	el('#today-date').textContent = d.toLocaleUpperCase('pt-BR')
	el('#rest-summary').textContent = weekdayNames[restDayFor(new Date())]
	const selectedWorkout = getSchedule()[selectedDay]
	const workout = getWorkout(selectedWorkout.key, selectedWorkout.date)
	el('#hero-tag').textContent = selectedWorkout.date === today() ? 'SEU TREINO DE HOJE' : `TREINO SELECIONADO · ${dateLabel(selectedWorkout.date, { weekday: 'long', day: 'numeric', month: 'long' }).toLocaleUpperCase('pt-BR')}`
	el('#hero-title').textContent = workout ? `${workout.name} · ${workout.focus}.` : 'Dia de recuperar.'
	el('#hero-summary').textContent = workout ? `${workout.exercises.length} exercícios · ${workout.duration} · respeite seu ritmo.` : 'Descanse. A recuperação também faz parte do treino.'
	el('#start-workout').innerHTML = workout ? 'Começar treino <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>' : 'Ver meu plano <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>'
}

function renderTabs() {
	const root = el('#day-tabs')
	const schedule = getSchedule()
	root.innerHTML = schedule.map((item, index) => {
		const done = item.key !== 'R' && history.some(entry => entry.date === item.date && entry.workoutId === item.workoutId)
		const marker = item.key === 'R' ? 'off' : item.key
		return `<button class="day-tab ${index === selectedDay ? 'active' : ''} ${done ? 'complete' : ''}" role="tab" aria-selected="${index === selectedDay}" data-day="${index}"><b>${item.day}</b><small>${done ? '<span class="material-symbols-outlined" aria-label="Concluído">check</span>' : marker}</small></button>`
	}).join('')
	root.querySelectorAll('.day-tab').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); renderDate(); renderTabs(); renderWorkout() }))
}

function isExerciseComplete(item, exercise, index) {
	if (session?.workoutId === item.workoutId && session.date === item.date) {
		const activeChecks = session.checks[index]
		return activeChecks?.length === exercise.sets && activeChecks.every(Boolean)
	}
	const savedExercises = history.find(entry => entry.date === item.date && entry.workoutId === item.workoutId)?.exercises || []
	return savedExercises.some(saved => saved.id === exercise.id && saved.completed >= exercise.sets)
}

function updateExerciseCompletion(item = getSchedule()[selectedDay]) {
	const workout = getWorkout(item.key, item.date)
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
	stopWorkoutTipsCarousel()
	const schedule = getSchedule()
	const item = schedule[selectedDay]
	const workout = getWorkout(item.key, item.date)
	const root = el('#workout-detail')
	const morningWalk = item.key === 'R'
		? '<div class="progression"><strong>Manhã · descanso</strong><p>Domingo é dia de descanso. Se quiser, faça apenas mobilidade leve e confortável.</p></div>'
		: '<div class="progression"><strong>Manhã · caminhada leve · 15–20 min</strong><p>Mantenha um ritmo confortável, sem transformar a caminhada em outra sessão intensa. <a href="https://www.youtube.com/watch?v=yFLk7mscFs4" target="_blank" rel="noopener noreferrer">Abrir demonstração de caminhada indoor sem saltos</a></p></div>'
	const bandWarmup = ['A', 'B'].includes(item.key) ? `<div class="progression"><strong>Aquecimento de ombros com elástico</strong><p>Antes da força, faça 1 série leve de pull-apart com 12–15 repetições, sem chegar à fadiga. <button class="text-button" type="button" data-exercise-id="${exerciseIds.pullApart}" data-video-title="Pull-apart com elástico (aquecimento)">Ver demonstração</button></p></div>` : ''
	if (!workout) {
		root.innerHTML = `<div class="workout-meta"><strong>Folga · ${dateLabel(item.date, { weekday: 'long', day: 'numeric', month: 'long' })}</strong><span>Recuperação</span></div>${morningWalk}<div class="progression"><strong>Recuperar também é progredir.</strong><p>Durma 7–9 horas quando possível. Se a recuperação piorar ou houver fadiga persistente, troque uma sessão de força por descanso.</p></div>`
		updateWorkoutFooter(item)
		return
	}
	const exercises = workout.exercises
	root.innerHTML = `${morningWalk}<div class="workout-meta"><strong>À noite · ${escapeHTML(workout.name)} · ${escapeHTML(workout.focus)}</strong><span>${escapeHTML(workout.duration)} · pausa ${escapeHTML(workout.rest)}</span></div>${bandWarmup}<div class="exercise-list">${exercises.map((exercise, index) => `<article class="exercise">${demo(exercise)}<div class="exercise-copy"><h3>${escapeHTML(exercise.name)}${isExerciseComplete(item, exercise, index) ? '<span class="exercise-complete-icon material-symbols-outlined" role="img" aria-label="Séries concluídas">check_circle</span>' : ''}</h3><p>${escapeHTML(exercise.cue)}</p></div><div class="exercise-info${isExerciseComplete(item, exercise, index) ? ' complete' : ''}"><b>${exercise.sets} séries</b>${escapeHTML(exercise.reps)}${isTimedExercise(exercise) ? '<button class="exercise-action timer-trigger" type="button" data-timer-exercise="' + index + '"><span class="material-symbols-outlined" aria-hidden="true">timer</span> Cronômetro</button>' : ''}<button class="exercise-action${isExerciseComplete(item, exercise, index) ? ' complete' : ''}" data-open="${item.workoutId}" data-date="${item.date}" data-exercise="${index}">${isExerciseComplete(item, exercise, index) ? 'Concluído <span class="material-symbols-outlined" aria-hidden="true">check</span>' : 'Registrar'}</button></div></article>`).join('')}</div>${renderWorkoutTipsCarousel()}`
	setupWorkoutTipsCarousel(root)
	root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openSession(button.dataset.open, Number(button.dataset.exercise), button.dataset.date)))
	root.querySelectorAll('[data-timer-exercise]').forEach(button => button.addEventListener('click', () => openExerciseTimer(exercises[Number(button.dataset.timerExercise)])))
	updateExerciseCompletion(item)
	updateWorkoutFooter(item)
}

function isTimedExercise(exercise) {
	return /segundos?|\bs\b/i.test(exercise.reps)
}

function formatTimer(milliseconds) {
	const totalSeconds = Math.floor(milliseconds / 1000)
	return `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`
}

function renderExerciseTimer() {
	el('#exercise-timer-display').textContent = formatTimer(timerElapsedMs)
	el('#exercise-timer-start').textContent = timerInterval ? 'Parar' : 'Iniciar'
	el('#exercise-timer-start').classList.toggle('timer-stop', Boolean(timerInterval))
	el('#exercise-timer-status').textContent = timerInterval
		? timerCloseBlocked ? 'Pare o cronômetro antes de fechar esta janela.' : timerWakeLockUnavailable ? 'Cronômetro em andamento · bloqueio de tela indisponível neste aparelho.' : timerWakeLock ? 'Cronômetro em andamento · tela ativa.' : 'Cronômetro em andamento · ativando tela.'
		: 'Toque em iniciar para começar.'
}

async function requestTimerWakeLock() {
	if (!timerInterval || document.visibilityState !== 'visible') return
	if (!navigator.wakeLock?.request) {
		timerWakeLockUnavailable = true
		renderExerciseTimer()
		return
	}
	const requestId = ++timerWakeLockRequest
	try {
		const wakeLock = await navigator.wakeLock.request('screen')
		if (!timerInterval || requestId !== timerWakeLockRequest) {
			await wakeLock.release()
			return
		}
		timerWakeLock = wakeLock
		wakeLock.addEventListener('release', () => { if (timerWakeLock === wakeLock) timerWakeLock = null }, { once: true })
	} catch {
		timerWakeLockUnavailable = true
		renderExerciseTimer()
	}
}

function stopExerciseTimer() {
	if (timerInterval) clearInterval(timerInterval)
	timerInterval = null
	timerStartedAt = 0
	timerElapsedMs = 0
	timerWakeLockUnavailable = false
	timerCloseBlocked = false
	timerWakeLockRequest++
	const wakeLock = timerWakeLock
	timerWakeLock = null
	if (wakeLock && !wakeLock.released) wakeLock.release().catch(() => {})
	renderExerciseTimer()
}

function preventRunningTimerClose(event) {
	if (!timerInterval) return
	event.preventDefault()
	timerCloseBlocked = true
	el('#exercise-timer-status').textContent = 'Pare o cronômetro antes de fechar esta janela.'
}

function openExerciseTimer(exercise) {
	stopExerciseTimer()
	el('#exercise-timer-title').textContent = exercise.name
	el('#exercise-timer-target').textContent = `Alvo: ${exercise.reps}`
	el('#exercise-timer-dialog').showModal()
}

function toggleExerciseTimer() {
	if (timerInterval) {
		stopExerciseTimer()
		return
	}
	timerStartedAt = performance.now()
	timerWakeLockUnavailable = false
	timerCloseBlocked = false
	timerInterval = setInterval(() => {
		timerElapsedMs = performance.now() - timerStartedAt
		renderExerciseTimer()
	}, 100)
	renderExerciseTimer()
	requestTimerWakeLock()
}

function updateWorkoutFooter(item = getSchedule()[selectedDay]) {
	const footer = el('#workout-session-footer')
	const button = el('#finish-workout')
	const progress = el('#session-progress')
	const workout = getWorkout(item.key, item.date)
	footer.hidden = !workout
	if (!workout) return
	const active = session?.workoutId === item.workoutId && session.date === item.date
	const saved = history.find(entry => entry.date === item.date && entry.workoutId === item.workoutId)
	const total = active ? session.checks.flat().length : workout.exercises.reduce((sum, exercise) => sum + exercise.sets, 0)
	const done = active ? session.checks.flat().filter(Boolean).length : Number(saved?.sets) || 0
	progress.textContent = active || saved ? `${done} de ${total} séries feitas` : `0 de ${total} séries feitas`
	button.disabled = !active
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
	const weekStartDate = new Date(`${currentWeek}T12:00:00`)
	weekStartDate.setDate(weekStartDate.getDate() - 1)
	const weekEndDate = new Date(weekStartDate)
	weekEndDate.setDate(weekEndDate.getDate() + 6)
	el('#rest-week-label').textContent = `Semana de ${dateLabel(localDate(weekStartDate), { day: 'numeric', month: 'long' })} a ${dateLabel(localDate(weekEndDate), { day: 'numeric', month: 'long' })}`
	el('#rest-week-days').innerHTML = sundayFirstWeekdayOrder.map(index => `<button class="rest-day-option ${index === selectedWeekday ? 'selected' : ''}" type="button" data-rest-weekday="${index}" aria-pressed="${index === selectedWeekday}"><span>${weekdays[index]}</span><small>${weekdayNames[index]}</small></button>`).join('')
	el('#rest-week-days').querySelectorAll('[data-rest-weekday]').forEach(button => button.addEventListener('click', () => {
		restDraft.weekly[currentWeek] = Number(button.dataset.restWeekday)
		renderRestPlanner()
	}))
	const year = calendarMonth.getFullYear(), month = calendarMonth.getMonth()
	el('#rest-month-title').textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(calendarMonth)
	const first = new Date(year, month, 1)
	const daysInMonth = new Date(year, month + 1, 0).getDate()
	const blanks = Array.from({ length: first.getDay() }, () => '<span class="calendar-empty" aria-hidden="true"></span>')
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

async function saveRestPlanner() {
	restSettings = restDraft
	restSettings.updatedAt = Date.now()
	await saveAppSetting(restStorageKey, restSettings)
	syncSavedRecord('settings', getRestSettingsRecord())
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
	if (readText('treino.rest-reminder-week.v1') === currentWeek) return
	if ('Notification' in window && Notification.permission === 'granted' && await showRestReminder()) {
		writeText('treino.rest-reminder-week.v1', currentWeek)
		return
	}
	writeText('treino.rest-reminder-week.v1', currentWeek)
	openRestPlanner(true)
}

async function enableRestReminders() {
	if (!('Notification' in window)) return
	await Notification.requestPermission()
	renderRestPlanner()
}

async function createSessionState(workoutId, focusIndex = -1, draftOnly = false, date = today()) {
	const workout = getWorkoutById(workoutId, date)
	if (!workout) return null
	const slot = getWorkoutSlot(workoutId)
	const exercises = workout.exercises
	const draft = await getWorkoutDraft(`${date}-${workoutId}`)
	const canResume = draft?.workoutId === workoutId && Array.isArray(draft.checks) && Array.isArray(draft.logs)
	if (draftOnly && !canResume) return null
	const saved = history.find(entry => entry.date === date && entry.workoutId === workoutId)
	const previous = history.find(entry => entry.workoutId === workoutId && entry.date <= date)
	return {
		workoutId, slot, date, workout, exercises,
		compact: focusIndex >= 0,
		visibleExerciseIndices: focusIndex >= 0 ? [focusIndex] : exercises.map((_, index) => index),
		checks: exercises.map((exercise, index) => {
			const savedExercise = saved?.exercises?.find(item => item.id === exercise.id)
			return Array.from({ length: exercise.sets }, (_, setIndex) => canResume ? draft.checks[index]?.[setIndex] === true : setIndex < (Number(savedExercise?.completed) || 0))
		}),
		logs: exercises.map((exercise, index) => {
			const savedExercise = previous?.exercises?.find(item => item.id === exercise.id)
			return Array.from({ length: exercise.sets }, (_, setIndex) => normalizeRepLog(canResume ? draft.logs[index]?.[setIndex] ?? savedExercise?.logs?.[setIndex] : savedExercise?.logs?.[setIndex], exercise))
		}),
		loads: exercises.map((exercise, index) => {
			const savedExercise = previous?.exercises?.find(item => item.id === exercise.id)
			return Array.from({ length: exercise.sets }, (_, setIndex) => canResume ? draft.loads?.[index]?.[setIndex] ?? savedExercise?.loads?.[setIndex] ?? '' : savedExercise?.loads?.[setIndex] ?? '')
		}),
		started: canResume && Number.isFinite(draft.started) ? draft.started : Date.now()
	}
}

async function openSession(workoutId, focusIndex = -1, date = getSchedule()[selectedDay].date) {
	session = await createSessionState(workoutId, focusIndex, false, date)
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
		return `<article class="session-exercise${compact ? ' session-exercise-compact' : ''}">${compact ? '' : demo(exercise)}<div><h3>${escapeHTML(exercise.name)}</h3>${compact ? '' : `<p>${escapeHTML(exercise.cue)} · alvo: ${escapeHTML(exercise.reps)}</p>`}<div class="session-set-grid">${Array.from({ length: exercise.sets }, (_, setIndex) => `<div class="session-set-column ${session.checks[exerciseIndex][setIndex] ? 'is-checked' : ''}"><label class="set-check ${session.checks[exerciseIndex][setIndex] ? 'done' : ''}"><input type="checkbox" data-exercise="${exerciseIndex}" data-set="${setIndex}" ${session.checks[exerciseIndex][setIndex] ? 'checked' : ''}>Série ${setIndex + 1}</label><label class="session-set-value">Reps / tempo<input type="text" inputmode="decimal" placeholder="Ex.: ${escapeHTML(exercise.reps)}" data-log-exercise="${exerciseIndex}" data-log-set="${setIndex}" ${session.checks[exerciseIndex][setIndex] ? '' : 'disabled'} value="${escapeHTML(session.logs[exerciseIndex][setIndex] ?? '')}"></label><label class="session-set-value">Carga (kg)<input type="number" min="0" step="0.1" inputmode="decimal" placeholder="Ex.: 10" data-load-exercise="${exerciseIndex}" data-load-set="${setIndex}" ${session.checks[exerciseIndex][setIndex] ? '' : 'disabled'} value="${escapeHTML(session.loads[exerciseIndex][setIndex] ?? '')}"></label></div>`).join('')}</div></div></article>`
	}).join('')
	root.scrollTop = scrollTop
	root.querySelectorAll('input[type="checkbox"]').forEach(input => input.addEventListener('change', () => {
		const exerciseIndex = Number(input.dataset.exercise), setIndex = Number(input.dataset.set)
		session.checks[exerciseIndex][setIndex] = input.checked
		if (input.checked && setIndex > 0 && session.checks[exerciseIndex][0]) {
			session.logs[exerciseIndex][setIndex] = session.logs[exerciseIndex][0]
			session.loads[exerciseIndex][setIndex] = session.loads[exerciseIndex][0]
		}
		saveSessionDraft()
		renderSession()
		el('#session-body').querySelector(`input[data-exercise="${exerciseIndex}"][data-set="${setIndex}"]`)?.focus({ preventScroll: true })
	}))
	root.querySelectorAll('[data-log-exercise]').forEach(input => input.addEventListener('input', () => {
		session.logs[Number(input.dataset.logExercise)][Number(input.dataset.logSet)] = input.value
		saveSessionDraft()
	}))
	root.querySelectorAll('[data-load-exercise]').forEach(input => input.addEventListener('input', () => {
		session.loads[Number(input.dataset.loadExercise)][Number(input.dataset.loadSet)] = input.value
		saveSessionDraft()
	}))
	updateWorkoutFooter()
	updateExerciseCompletion()
}

async function finishWorkout(confirmedIncomplete = false) {
	const doneSets = session.checks.flat().filter(Boolean).length
	const totalSets = session.checks.flat().length
	const incompleteSets = totalSets - doneSets
	if (incompleteSets && confirmedIncomplete !== true) {
		el('#incomplete-workout-message').textContent = incompleteSets === 1
			? 'Ainda falta concluir 1 série. Quer concluir o treino mesmo assim?'
			: `Ainda faltam concluir ${incompleteSets} séries. Quer concluir o treino mesmo assim?`
		el('#incomplete-workout-dialog').showModal()
		return
	}
	const updatedAt = Date.now()
	const date = session.date
	const previous = history.find(item => item.date === date && item.workoutId === session.workoutId)
	const completed = session.exercises.map((exercise, index) => ({ id: exercise.id, name: exercise.name, sets: exercise.sets, completed: session.checks[index].filter(Boolean).length, logs: session.logs[index].map((value, setIndex) => session.checks[index][setIndex] ? value : null), loads: session.loads[index].map((value, setIndex) => session.checks[index][setIndex] ? value : null) }))
	const entry = { id: `${date}-${session.workoutId}`, date, workoutId: session.workoutId, slot: session.slot, name: session.workout.name, focus: session.workout.focus, sets: doneSets, duration: Math.round((updatedAt - session.started) / 60000), exercises: completed, updatedAt }
	if (previous) history = history.map(item => item.id === previous.id ? entry : item)
	else history.unshift(entry)
	await saveWorkoutSession(entry)
	syncSavedRecord('workouts', entry)
	clearTimeout(draftSyncTimer)
	await deleteWorkoutDraft(`${session.date}-${session.workoutId}`)
	deleteSyncedRecord('workoutDrafts', `${date}-${session.workoutId}`)
	el('#session-dialog').close()
	session = null
	selectedDay = dayIndex(new Date(`${date}T12:00:00`))
	refresh()
}

function renderPlanExerciseEditor(exercise) {
	return `<div class="plan-exercise-row" data-exercise-id="${escapeHTML(exercise.id)}"><label>Exercício<input data-exercise-name maxlength="120" value="${escapeHTML(exercise.name)}"></label><label>Séries<input data-exercise-sets type="number" min="1" max="8" step="1" value="${exercise.sets}"></label><label>Repetições<input data-exercise-reps maxlength="80" value="${escapeHTML(exercise.reps)}"></label><button class="plan-exercise-remove material-symbols-outlined" type="button" data-remove-exercise aria-label="Remover exercício">delete</button></div>`
}

function editPlan() {
	const root = el('#edit-fields')
	const editingPlan = getPlanForDate(today(), plan, temporaryBandPlan)
	root.innerHTML = ['A', 'B', 'C'].map(key => `<section class="edit-day" data-plan="${key}"><h3>${escapeHTML(editingPlan[key].name)} · ${escapeHTML(editingPlan[key].focus)}</h3><div class="plan-exercise-list">${editingPlan[key].exercises.map(renderPlanExerciseEditor).join('')}</div><button class="plan-exercise-add" type="button" data-add-exercise>Adicionar exercício</button></section>`).join('')
	root.onclick = event => {
		const removeButton = event.target.closest('[data-remove-exercise]')
		if (removeButton) {
			const row = removeButton.closest('.plan-exercise-row')
			row.classList.add('is-removing')
			setTimeout(() => row.remove(), 250)
			return
		}
		const addButton = event.target.closest('[data-add-exercise]')
		if (!addButton) return
		const list = addButton.closest('.edit-day').querySelector('.plan-exercise-list')
		const row = document.createElement('div')
		row.innerHTML = renderPlanExerciseEditor({ id: createUuid(), name: '', sets: 3, reps: '8–12 repetições' })
		const addedRow = row.firstElementChild
		addedRow.classList.add('is-entering')
		list.append(addedRow)
		requestAnimationFrame(() => addedRow.classList.remove('is-entering'))
		addedRow.querySelector('[data-exercise-name]').focus()
	}
	el('#edit-dialog').showModal()
}

function savePlan() {
	const editingTemporaryPlan = today() <= equipmentTransitionDate
	const sourcePlan = getPlanForDate(today(), plan, temporaryBandPlan)
	const next = structuredClone(sourcePlan)
	for (const key of ['A', 'B', 'C']) {
		const rows = Array.from(el(`#edit-fields [data-plan="${key}"]`).querySelectorAll('.plan-exercise-row:not(.is-removing)'))
		if (!rows.length) { alert(`Mantenha ao menos um exercício no Treino ${key}.`); return }
		if (rows.length > 30) { alert(`Use no máximo 30 exercícios no Treino ${key}.`); return }
		const parsed = rows.map(row => {
			const name = row.querySelector('[data-exercise-name]').value.trim()
			const reps = row.querySelector('[data-exercise-reps]').value.trim()
			const sets = Number.parseInt(row.querySelector('[data-exercise-sets]').value, 10)
			if (!name || name.length > 120 || !reps || reps.length > 80 || !Number.isInteger(sets) || sets < 1 || sets > 8) return null
			const original = sourcePlan[key].exercises.find(exercise => exercise.id === row.dataset.exerciseId)
			return { ...original, id: row.dataset.exerciseId || createUuid(), name, sets, reps, cue: original?.cue || 'Faça o movimento com controle e amplitude confortável.', type: original?.type || (/barra|chin|pull|suspens/i.test(name) ? 'pull' : /pike/i.test(name) ? 'pike' : /prancha/i.test(name) ? 'plank' : /elástico|band|face pull|elevação lateral/i.test(name) ? 'band' : 'push') }
		})
		if (parsed.some(exercise => !exercise)) { alert(`Confira nome e repetições dos exercícios do Treino ${key}.`); return }
		next[key].exercises = parsed
	}
	if (editingTemporaryPlan) {
		temporaryBandPlan = next
		writeJSON(temporaryPlanStorageKey, temporaryBandPlan)
	} else {
		plan = next
		writeJSON(storageKeys.plan, plan)
	}
	el('#edit-dialog').close()
	refresh()
}

function resetPlan() {
	if (!confirm('Restaurar o plano original sugerido?')) return
	plan = structuredClone(basePlan)
	temporaryBandPlan = structuredClone(preDumbbellPlan)
	remove(storageKeys.plan)
	remove(temporaryPlanStorageKey)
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
	const rows = history.map(item => `<div class="history-item"><div><strong>${escapeHTML(item.name)} · ${escapeHTML(item.focus)}</strong><span>${dateLabel(item.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${item.sets} séries · ${item.duration} min</span></div><span>${escapeHTML(item.slot || item.key || '')}</span></div>`).join('')
	const measureInputs = measurementFields.map(field => `<label>${field.inputLabel}<input data-measure="${field.key}" type="number" step="${field.step}" placeholder="—"></label>`).join('')
	root.innerHTML = `<section class="progression measurements-panel"><div class="measurement-panel-heading"><span class="material-symbols-outlined" aria-hidden="true">straighten</span><div><strong>Medidas corporais</strong><small>A cada 15 dias</small></div></div><p>Registre antes do treino, sempre nas mesmas condições. Use medidas e fotos como contexto; seu desempenho e bem-estar também contam.</p><div class="measurement-row">${measureInputs}</div><button class="measure-save" id="save-measure">Salvar medidas</button><h3 class="measurement-history-heading"><span class="material-symbols-outlined" aria-hidden="true">history</span>Histórico de medidas</h3><div class="measurement-history">${renderMeasurementHistory()}</div></section>${history.length ? rows : '<div class="history-empty">Seus treinos concluídos aparecerão aqui.</div>'}`
	el('#history-dialog').showModal()
	el('#save-measure').addEventListener('click', async () => {
		const data = Object.fromEntries(Array.from(root.querySelectorAll('[data-measure]'), input => [input.dataset.measure, input.value.trim()]))
		if (Object.values(data).every(value => !value)) { alert('Preencha pelo menos uma medida.'); return }
		const date = today()
		const record = { id: `${date}-${Date.now()}`, date, ...data, updatedAt: Date.now() }
		try {
			await saveWorkoutMeasurement(record)
			syncSavedRecord('measurements', record)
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
	const item = getSchedule()[selectedDay]
	if (item.key === 'R') { renderTabs(); renderWorkout(); el('#plano').scrollIntoView({ behavior: 'smooth' }); return }
	openSession(item.workoutId, -1, item.date)
})
el('#edit-plan').addEventListener('click', editPlan)
el('#save-plan').addEventListener('click', savePlan)
el('#reset-plan').addEventListener('click', resetPlan)
el('#finish-workout').addEventListener('click', () => finishWorkout())
el('#incomplete-workout-cancel').addEventListener('click', () => el('#incomplete-workout-dialog').close())
el('#incomplete-workout-confirm').addEventListener('click', () => {
	el('#incomplete-workout-dialog').close()
	finishWorkout(true)
})
el('#incomplete-workout-dialog').addEventListener('click', event => { if (event.target === el('#incomplete-workout-dialog')) el('#incomplete-workout-dialog').close() })
el('#history-button').addEventListener('click', openHistory)
el('#rest-settings').addEventListener('click', () => openRestPlanner())
el('#save-rest-settings').addEventListener('click', saveRestPlanner)
el('#enable-notifications').addEventListener('click', enableRestReminders)
el('#exercise-timer-start').addEventListener('click', toggleExerciseTimer)
el('#exercise-timer-dialog').addEventListener('cancel', preventRunningTimerClose)
el('#exercise-timer-dialog').addEventListener('submit', preventRunningTimerClose)
el('#exercise-timer-dialog').addEventListener('close', stopExerciseTimer)
el('#exercise-timer-dialog').addEventListener('click', event => {
	if (event.target !== el('#exercise-timer-dialog')) return
	if (timerInterval) {
		preventRunningTimerClose(event)
		return
	}
	el('#exercise-timer-dialog').close()
})
el('#rest-prev-month').addEventListener('click', () => { calendarMonth.setMonth(calendarMonth.getMonth() - 1); renderRestPlanner() })
el('#rest-next-month').addEventListener('click', () => { calendarMonth.setMonth(calendarMonth.getMonth() + 1); renderRestPlanner() })
el('#session-dialog').addEventListener('click', event => { if (event.target === el('#session-dialog')) el('#session-dialog').close() })
el('#edit-dialog').addEventListener('click', event => { if (event.target === el('#edit-dialog')) el('#edit-dialog').close() })
el('#history-dialog').addEventListener('click', event => { if (event.target === el('#history-dialog')) el('#history-dialog').close() })
el('#rest-dialog').addEventListener('click', event => { if (event.target === el('#rest-dialog')) { restDraft = null; el('#rest-dialog').close() } })
window.addEventListener('message', event => {
	if (event.data?.type === 'OPEN_REST_PLANNER') openRestPlanner(true)
})
document.addEventListener('visibilitychange', () => {
	if (!document.hidden) {
		checkWeeklyRestReminder()
		if (timerInterval && !timerWakeLock) requestTimerWakeLock()
	}
})
window.addEventListener('pageshow', checkWeeklyRestReminder)
document.addEventListener('click', event => {
	const button = event.target.closest('[data-exercise-id]')
	if (!button) return
	const dialog = el('#video-dialog')
	const video = el('#video-player')
	const configuredGuide = videoGuides[button.dataset.exerciseId]
	const guide = typeof configuredGuide === 'string' ? { id: configuredGuide, start: 0 } : configuredGuide
	if (!guide) return
	const videoId = encodeURIComponent(guide.id)
	const start = Number.isInteger(guide.start) && guide.start > 0 ? guide.start : 0
	const hasTimestamp = typeof configuredGuide !== 'string'
	const title = button.dataset.videoTitle
	el('#video-title').textContent = hasTimestamp ? `${title} · trecho ${formatVideoTimestamp(start)}` : title
	video.title = `Demonstração de ${title} no YouTube`
	video.src = `https://www.youtube-nocookie.com/embed/${videoId}?start=${start}&autoplay=1&controls=1&hl=pt-BR&playsinline=1&rel=0&mute=1&cc_load_policy=0`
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
const isLocalhost = isLocalHost(location.hostname)
if ('serviceWorker' in navigator && isLocalhost) {
	window.addEventListener('load', async () => {
		const registrations = await navigator.serviceWorker.getRegistrations()
		await Promise.all(registrations.filter(registration => [registration.active, registration.waiting, registration.installing].some(worker => worker?.scriptURL === new URL('./sw.js', location.href).href)).map(registration => registration.unregister()))
		if ('caches' in window) await Promise.all((await caches.keys()).filter(key => key.startsWith('treino-shell-')).map(key => caches.delete(key)))
	})
} else if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
	window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }))
}
const storageReady = initializeWorkoutStorage().catch(error => console.error('Não foi possível abrir o armazenamento dos treinos.', error))
watchAuthState(user => { void handleFirebaseAuth(user) }).catch(showFirebaseError)
el('#firebase-auth-button').addEventListener('click', async () => {
	const button = el('#firebase-auth-button')
	button.disabled = true
	try {
		if (firebaseUser) await signOutFromFirebase()
		else await signInWithGoogle()
	} catch (error) { showFirebaseError(error) }
	finally { button.disabled = false }
})
if (new URLSearchParams(location.search).get('rest') === '1') {
	const url = new URL(location.href)
	url.searchParams.delete('rest')
	window.history.replaceState(null, '', `${url.pathname}${url.hash}`)
	void storageReady.then(() => openRestPlanner(true))
} else {
	void storageReady.then(checkWeeklyRestReminder)
}
window.setInterval(checkWeeklyRestReminder, 60_000)
