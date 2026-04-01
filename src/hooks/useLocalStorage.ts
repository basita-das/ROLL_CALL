import { useCallback, useEffect, useState } from 'react'
import { readStored, writeStored } from '../utils/storage'

/**
 * React state synced to `localStorage` under `key`.
 * initializer reads storage once; subsequent updates persist on change.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (update: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => readStored(key, initialValue))

  useEffect(() => {
    writeStored(key, state)
  }, [key, state])

  const setStored = useCallback((update: T | ((prev: T) => T)) => {
    setState((prev) =>
      typeof update === 'function' ? (update as (p: T) => T)(prev) : update
    )
  }, [])

  return [state, setStored]
}
