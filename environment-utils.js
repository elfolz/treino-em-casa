const isIPv4Address = (hostname, prefix) => {
	const parts = hostname.split('.')
	return parts.length === 4 && parts.every(part => /^\d{1,3}$/.test(part) && Number(part) <= 255) && Number(parts[0]) === Number(prefix)
}

export const isLocalHost = hostname => {
	const host = String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase()
	return host === 'localhost' || host === '::1' || host.endsWith('.localhost') || isIPv4Address(host, '127') || isIPv4Address(host, '192')
}

export const createUuid = () => {
	if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
	const bytes = globalThis.crypto?.getRandomValues?.(new Uint8Array(16)) || Uint8Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
	bytes[6] = (bytes[6] & 0x0f) | 0x40
	bytes[8] = (bytes[8] & 0x3f) | 0x80
	return [...bytes].map((byte, index) => `${[4, 6, 8, 10].includes(index) ? '-' : ''}${byte.toString(16).padStart(2, '0')}`).join('')
}
