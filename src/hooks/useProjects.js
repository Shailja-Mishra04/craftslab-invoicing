import { useState, useEffect, useCallback } from 'react'
import { getProjects, getProject } from '../services/supabaseService'

/**
 * Provides the full project list and a single project loader.
 * Used by Sidebar (list) and ProjectWorkspace (detail).
 */
export function useProjects() {
  const [projects, setProjects]   = useState([])
  const [loading,  setLoading]    = useState(true)
  const [error,    setError]      = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getProjects()
      setProjects(data ?? [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { projects, loading, error, reload: load }
}

/**
 * Loads a single project (with joined client).
 * Re-fetches whenever projectId changes.
 */
export function useProject(projectId) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (!projectId) { setProject(null); return }
    setLoading(true)
    setError(null)
    getProject(projectId)
      .then(setProject)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [projectId])

  return { project, loading, error }
}