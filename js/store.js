// Remembers a tool's values between visits. Does without if the browser does not allow storage.

export function localStore(key) {
	let memory = null;
	return {
		load() {
			try {
				return JSON.parse(localStorage.getItem(key)) ?? memory;
			} catch {
				return memory;
			}
		},
		save(object) {
			memory = object;
			try {
				localStorage.setItem(key, JSON.stringify(object));
			} catch {
				// Private browsing, or storage is full.
			}
		},
	};
}
