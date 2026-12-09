export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
  subscribe(channel: string, listener: () => void): () => void
  notify(channel: string): void
}

function createBrowserStorageAdapter(): StorageAdapter {
  const listeners = new Map<string, Set<() => void>>()

  return {
    getItem(key) {
      try {
        return typeof window !== 'undefined'
          ? window.localStorage.getItem(key)
          : null
      } catch {
        return null
      }
    },
    setItem(key, value) {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, value)
        }
      } catch {
        // Ignore storage restrictions
      }
    },
    removeItem(key) {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(key)
        }
      } catch {
        // Ignore storage restrictions
      }
    },
    subscribe(channel, listener) {
      let bucket = listeners.get(channel)
      if (!bucket) {
        bucket = new Set()
        listeners.set(channel, bucket)
      }
      bucket.add(listener)

      const onWindowEvent = () => listener()
      if (typeof window !== 'undefined') {
        window.addEventListener(channel, onWindowEvent)
      }

      return () => {
        bucket?.delete(listener)
        if (typeof window !== 'undefined') {
          window.removeEventListener(channel, onWindowEvent)
        }
      }
    },
    notify(channel) {
      const bucket = listeners.get(channel)
      if (bucket) {
        for (const listener of bucket) {
          listener()
        }
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(channel))
      }
    },
  }
}

export function createMemoryStorageAdapter(
  initial: Record<string, string> = {},
): StorageAdapter {
  const store = new Map<string, string>(Object.entries(initial))
  const listeners = new Map<string, Set<() => void>>()

  return {
    getItem(key) {
      return store.get(key) ?? null
    },
    setItem(key, value) {
      store.set(key, value)
    },
    removeItem(key) {
      store.delete(key)
    },
    subscribe(channel, listener) {
      let bucket = listeners.get(channel)
      if (!bucket) {
        bucket = new Set()
        listeners.set(channel, bucket)
      }
      bucket.add(listener)
      return () => {
        bucket?.delete(listener)
      }
    },
    notify(channel) {
      const bucket = listeners.get(channel)
      if (bucket) {
        for (const listener of bucket) {
          listener()
        }
      }
    },
  }
}

export const browserStorageAdapter: StorageAdapter = createBrowserStorageAdapter()
