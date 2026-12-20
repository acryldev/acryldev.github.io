import { useEffect, useState } from 'react'
import { fetchNpmPublished } from './vault-release'

/** Whether the acrylvault package is on npm; false until the answer is in. */
export function useNpmPublished(): boolean {
  const [published, setPublished] = useState(false)
  useEffect(() => {
    let live = true
    void fetchNpmPublished().then((value) => { if (live) setPublished(value) })
    return () => { live = false }
  }, [])
  return published
}
