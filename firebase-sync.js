import { firebaseConfig } from './firebase-config.js'
import { isLocalHost } from './environment-utils.js'

const sdkVersion = '13.5.1'
let servicesPromise
const writeQueues = new Map()

async function getServices() {
	servicesPromise ||= Promise.all([
		import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
		import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`),
		import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-database.js`)
	]).then(([appSdk, authSdk, databaseSdk]) => {
		const app = appSdk.initializeApp(firebaseConfig)
		const auth = authSdk.getAuth(app)
		const database = databaseSdk.getDatabase(app)
		return {
			auth, database,
			GoogleAuthProvider: authSdk.GoogleAuthProvider,
			signInWithPopup: authSdk.signInWithPopup,
			signOut: authSdk.signOut,
			onAuthStateChanged: authSdk.onAuthStateChanged,
			get: databaseSdk.get,
			ref: databaseSdk.ref,
			set: databaseSdk.set,
			remove: databaseSdk.remove,
			onValue: databaseSdk.onValue
		}
	})
	return servicesPromise
}

function queueWrite(path, write) {
	const previous = writeQueues.get(path) || Promise.resolve()
	const next = previous.catch(() => {}).then(write)
	writeQueues.set(path, next)
	return next.finally(() => {
		if (writeQueues.get(path) === next) writeQueues.delete(path)
	})
}
function getUserDataPath(uid) {
	const hostname = globalThis.location?.hostname || ''
	return isLocalHost(hostname) ? `users/${uid}/environments/localhost` : `users/${uid}`
}
const recordsFrom = value => value && typeof value === 'object' ? Object.values(value).filter(record => record && typeof record === 'object' && typeof record.id === 'string') : []

function mergeRecords(localRecords, cloudRecords) {
	const merged = new Map(cloudRecords.map(record => [record.id, record]))
	for (const localRecord of localRecords) {
		const current = merged.get(localRecord.id)
		if (!current || Number(localRecord.updatedAt) >= Number(current.updatedAt)) {
			merged.set(localRecord.id, { ...localRecord, updatedAt: Number(localRecord.updatedAt) || Date.now() })
		}
	}
	return [...merged.values()]
}

export async function signInWithGoogle() {
	const { auth, GoogleAuthProvider, signInWithPopup } = await getServices()
	return signInWithPopup(auth, new GoogleAuthProvider())
}

export async function signOutFromFirebase() {
	const { auth, signOut } = await getServices()
	return signOut(auth)
}

export async function watchAuthState(callback) {
	const { auth, onAuthStateChanged } = await getServices()
	return onAuthStateChanged(auth, callback)
}

export async function syncUserData(user, localSessions, localMeasurements, localDrafts, localSettings = []) {
	await user.getIdToken()
	const { database, get, ref, set } = await getServices()
	const userRef = ref(database, getUserDataPath(user.uid))
	const snapshot = await get(userRef)
	const cloud = snapshot.val() || {}
	const sessions = mergeRecords(localSessions, recordsFrom(cloud.workouts))
	const measurements = mergeRecords(localMeasurements, recordsFrom(cloud.measurements))
	const drafts = mergeRecords(localDrafts, recordsFrom(cloud.workoutDrafts))
	const settings = mergeRecords(localSettings, recordsFrom(cloud.settings))
	await Promise.all([
		...sessions.map(record => set(ref(database, `${getUserDataPath(user.uid)}/workouts/${record.id}`), record)),
		...measurements.map(record => set(ref(database, `${getUserDataPath(user.uid)}/measurements/${record.id}`), record)),
		...drafts.map(record => set(ref(database, `${getUserDataPath(user.uid)}/workoutDrafts/${record.id}`), record)),
		...settings.map(record => set(ref(database, `${getUserDataPath(user.uid)}/settings/${record.id}`), record))
	])
	return { sessions, measurements, drafts, settings }
}

export async function watchUserData(user, callback, onError) {
	const { database, onValue, ref } = await getServices()
	return onValue(ref(database, getUserDataPath(user.uid)), snapshot => {
		const cloud = snapshot.val() || {}
		callback({ sessions: recordsFrom(cloud.workouts), measurements: recordsFrom(cloud.measurements), drafts: recordsFrom(cloud.workoutDrafts), settings: recordsFrom(cloud.settings) })
	}, onError)
}

export async function saveUserRecord(user, collection, record) {
	if (!user) return
	const path = `${getUserDataPath(user.uid)}/${collection}/${record.id}`
	return queueWrite(path, async () => {
		await user.getIdToken()
		const { database, ref, set } = await getServices()
		await set(ref(database, path), record)
	})
}

export async function deleteUserRecord(user, collection, id) {
	if (!user) return
	const path = `${getUserDataPath(user.uid)}/${collection}/${id}`
	return queueWrite(path, async () => {
		await user.getIdToken()
		const { database, ref, remove } = await getServices()
		await remove(ref(database, path))
	})
}
