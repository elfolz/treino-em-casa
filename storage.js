import { basePlan, exerciseIds, preDumbbellExerciseReplacements, preDumbbellPlan, workoutIds } from './workout-config.js'
import { createUuid } from './environment-utils.js'

export const storageKeys = { plan: 'treino.plan.v5', legacyPlan: 'treino.plan.v4', measures: 'treino.measures.v1' }
const workoutDatabaseName = 'treino.workouts.v1'
export const restStorageKey = 'treino.rest-days.v2'
const neckExerciseIds = [exerciseIds.flexaoCervical, exerciseIds.extensaoCervical, exerciseIds.flexaoLateralCervical]
const legacyNeckIsometricId = 'fd915a81-ff4e-4033-9567-8434d8fd62aa'
const rolloutReplacementsByWorkout = {
	A: new Map([[exerciseIds.deadBug, exerciseIds.rodaAbdominal]]),
	C: new Map([[exerciseIds.abdominalReverso, exerciseIds.rodaAbdominal]])
}
export const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
export const readText = key => localStorage.getItem(key)
export const writeText = (key, value) => localStorage.setItem(key, value)
export const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value))
export const remove = key => localStorage.removeItem(key)
const workoutDatabase = new Promise((resolve, reject) => {
	const request = indexedDB.open(workoutDatabaseName, 3)
	request.onupgradeneeded = () => {
		const database = request.result
		if (!database.objectStoreNames.contains('sessions')) database.createObjectStore('sessions', { keyPath: 'id' })
		if (!database.objectStoreNames.contains('drafts')) database.createObjectStore('drafts', { keyPath: 'id' })
		if (!database.objectStoreNames.contains('measurements')) database.createObjectStore('measurements', { keyPath: 'id' })
		if (!database.objectStoreNames.contains('settings')) database.createObjectStore('settings', { keyPath: 'id' })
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
export const getWorkoutDraft = id => workoutStoreRequest('drafts', 'readonly', store => store.get(id))
export const getWorkoutDrafts = () => workoutStoreRequest('drafts', 'readonly', store => store.getAll())
export const saveWorkoutDraft = draft => workoutStoreRequest('drafts', 'readwrite', store => store.put(draft))
export const deleteWorkoutDraft = id => workoutStoreRequest('drafts', 'readwrite', store => store.delete(id))
export const clearWorkoutDrafts = () => workoutStoreRequest('drafts', 'readwrite', store => store.clear())
export const getWorkoutSessions = () => workoutStoreRequest('sessions', 'readonly', store => store.getAll())
export const saveWorkoutSession = record => workoutStoreRequest('sessions', 'readwrite', store => store.put(record))
export const deleteWorkoutSession = id => workoutStoreRequest('sessions', 'readwrite', store => store.delete(id))
export const clearWorkoutSessions = () => workoutStoreRequest('sessions', 'readwrite', store => store.clear())
export const getWorkoutMeasurements = () => workoutStoreRequest('measurements', 'readonly', store => store.getAll())
export const saveWorkoutMeasurement = record => workoutStoreRequest('measurements', 'readwrite', store => store.put(record))
export const clearWorkoutMeasurements = () => workoutStoreRequest('measurements', 'readwrite', store => store.clear())
export const getAppSetting = key => workoutStoreRequest('settings', 'readonly', store => store.get(key)).then(record => record?.value)
export const saveAppSetting = (key, value) => workoutStoreRequest('settings', 'readwrite', store => store.put({ id: key, value }))
export function normalizePlan(saved, defaults = basePlan, appendMissing = false) {
	if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return structuredClone(defaults)
	const allowedTypes = new Set(['push', 'pull', 'pike', 'plank', 'band', 'hang', 'hold', 'neck'])
	const next = structuredClone(defaults)
	for (const key of ['A', 'B', 'C']) {
		const exercises = saved[key]?.exercises
		if (!Array.isArray(exercises) || !exercises.length || exercises.length > 30) return structuredClone(defaults)
		if (exercises.some(exercise => !exercise || typeof exercise !== 'object' || Array.isArray(exercise)
			|| typeof exercise.name !== 'string' || !exercise.name.trim() || exercise.name.length > 120
			|| !Number.isInteger(exercise.sets) || exercise.sets < 1 || exercise.sets > 8
			|| typeof exercise.reps !== 'string' || exercise.reps.length > 80
			|| typeof exercise.cue !== 'string' || exercise.cue.length > 500
			|| !allowedTypes.has(exercise.type))) return structuredClone(defaults)
		next[key].id = defaults[key].id || workoutIds[key]
		next[key].exercises = exercises.map(exercise => {
			const canonicalName = !exercise.id && exercise.name === 'Pelvic tilt (inclinação pélvica posterior)' ? 'Inclinação pélvica anterior' : exercise.name.trim()
			const candidates = [...defaults[key].exercises, ...basePlan[key].exercises, ...preDumbbellPlan[key].exercises]
			const knownExercise = exercise.id ? candidates.find(item => item.id === exercise.id) : candidates.find(item => item.name === canonicalName)
			const replacementId = defaults === preDumbbellPlan ? preDumbbellExerciseReplacements.get(knownExercise?.id) : null
			const configuredExercise = replacementId ? candidates.find(item => item.id === replacementId) : knownExercise
			const useCanonicalCue = knownExercise?.id === exerciseIds.agachamentoBulgaro
				|| knownExercise?.id === exerciseIds.inclinacaoPelvicaAnterior
				|| (defaults === preDumbbellPlan && knownExercise?.id === exerciseIds.barraSupinada)
			return {
				id: configuredExercise?.id || knownExercise?.id || exercise.id || createUuid(),
				name: (replacementId || useCanonicalCue) ? configuredExercise.name : canonicalName, sets: exercise.sets, reps: exercise.reps,
				cue: (replacementId || useCanonicalCue) ? configuredExercise.cue : exercise.cue,
				type: replacementId ? configuredExercise.type : exercise.type
			}
		})
		const rolloutReplacements = rolloutReplacementsByWorkout[key]
		if (rolloutReplacements) {
			next[key].exercises = next[key].exercises.map(exercise => {
				const replacementId = rolloutReplacements.get(exercise.id)
				const configured = replacementId && defaults[key].exercises.find(item => item.id === replacementId)
				return configured ? structuredClone(configured) : exercise
			})
		}
		if (appendMissing) {
			for (const exercise of defaults[key].exercises) {
				if (!next[key].exercises.some(savedExercise => savedExercise.id === exercise.id)) next[key].exercises.push(structuredClone(exercise))
			}
		}
	}
	return next
}
export function loadPlan() {
	const currentSaved = read(storageKeys.plan, null)
	const saved = currentSaved ?? read(storageKeys.legacyPlan, null) ?? read('treino.plan.v3', null) ?? read('treino.plan.v2', null)
	if (!saved) return structuredClone(basePlan)
	let next = normalizePlan(saved, basePlan, !currentSaved)
	if (saved) next = migrateNeckHypertrophyPlan(next, basePlan, 'treino.rollout.neck-hypertrophy.v1')
	if (!currentSaved || JSON.stringify(currentSaved) !== JSON.stringify(next)) writeJSON(storageKeys.plan, next)
	return next
}
export function migrateNeckHypertrophyPlan(plan, defaults, rolloutKey) {
	if (read(rolloutKey, false)) return plan
	const next = structuredClone(plan)
	next.B.exercises = next.B.exercises.filter(exercise => exercise.id !== legacyNeckIsometricId)
	for (const id of neckExerciseIds) {
		const exercise = defaults.B.exercises.find(item => item.id === id)
		if (exercise && !next.B.exercises.some(item => item.id === id)) next.B.exercises.push(structuredClone(exercise))
	}
	writeJSON(rolloutKey, true)
	return next
}
