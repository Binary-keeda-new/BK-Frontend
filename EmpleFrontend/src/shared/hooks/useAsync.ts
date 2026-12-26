'use client'

import { useCallback, useEffect, useState } from 'react'

type State<T> = { request: string; key: string; data?: T; error: string }

/**
 * Loads data whenever `key` changes. Stale responses are ignored. While the same
 * key reloads, the previous data stays available.
 */
export function useAsync<T>(key: string, loader: () => Promise<T>) {
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<State<T>>({ request: '', key: '', error: '' })
  const request = `${key}#${version}`

  useEffect(() => {
    let active = true
    loader().then(
      (data) => active && setState({ request, key, data, error: '' }),
      (error: unknown) =>
        active &&
        setState({
          request,
          key,
          error: error instanceof Error ? error.message : 'Something went wrong',
        })
    )
    return () => {
      active = false
    }
    // The key fully describes the loader's inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const loading = state.request !== request

  return {
    data: state.key === key ? state.data : undefined,
    /** The last successful result, which may belong to an earlier key. */
    previous: state.data,
    error: loading ? '' : state.error,
    loading,
    reload: useCallback(() => setVersion((v) => v + 1), []),
  }
}
