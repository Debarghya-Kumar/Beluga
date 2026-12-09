import { useEffect } from 'react'

import {
  browserStorageAdapter,
  type StorageAdapter,
} from '@/lib/storage-adapter'

export function readStoredJson<T>(
  key: string,
  fallback: T,
  storage: StorageAdapter = browserStorageAdapter,
): T {
  try {
    const raw = storage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function readStoredObject<T extends object>(
  key: string,
  fallback: T,
  storage: StorageAdapter = browserStorageAdapter,
): T {
  const parsed = readStoredJson<unknown>(key, fallback, storage)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return fallback
  }
  return parsed as T
}

export function readStoredArray<T>(
  key: string,
  fallback: T[],
  options?: {
    storage?: StorageAdapter
    filter?: (item: unknown) => item is T
    allowEmpty?: boolean
  },
): T[] {
  const storage = options?.storage ?? browserStorageAdapter
  const parsed = readStoredJson<unknown>(key, fallback, storage)
  if (!Array.isArray(parsed)) return fallback
  const items = options?.filter
    ? parsed.filter(options.filter)
    : (parsed as T[])
  if (options?.allowEmpty === false && items.length === 0) {
    return fallback
  }
  return items
}

export function writeStoredJson<T>(
  key: string,
  value: T,
  channel: string,
  storage: StorageAdapter = browserStorageAdapter,
): void {
  storage.setItem(key, JSON.stringify(value))
  storage.notify(channel)
}

export function subscribeStore(
  channel: string,
  listener: () => void,
  storage: StorageAdapter = browserStorageAdapter,
): () => void {
  return storage.subscribe(channel, listener)
}

export function useStoreSubscription(
  channels: string | ReadonlyArray<string>,
  onUpdate: () => void,
  storage: StorageAdapter = browserStorageAdapter,
): void {
  const key = Array.isArray(channels) ? channels.join('|') : channels
  useEffect(() => {
    const channelList = Array.isArray(channels) ? channels : [channels]
    const unsubs = channelList.map((ch) =>
      storage.subscribe(ch, onUpdate),
    )
    return () => {
      for (const unsub of unsubs) unsub()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, onUpdate, storage])
}
