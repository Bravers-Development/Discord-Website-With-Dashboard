import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Tracks whether a config object has been modified from its saved state.
 * Returns helpers to manage the dirty state and prompt before navigation.
 */
export function useUnsavedChanges<T>(current: T, saved: T) {
  const isDirty = JSON.stringify(current) !== JSON.stringify(saved);

  // Block browser refresh/close when dirty
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const confirmLeave = useCallback((): boolean => {
    if (!isDirty) return true;
    return window.confirm("You have unsaved changes. Are you sure you want to leave?");
  }, [isDirty]);

  return { isDirty, confirmLeave };
}

/**
 * Manages a local copy of a config with save state tracking.
 * Usage: const { local, setLocal, isDirty, markSaved } = useEditableConfig(initialData);
 */
export function useEditableConfig<T>(initial: T | null) {
  const [saved, setSaved] = useState<T | null>(initial);
  const [local, setLocal] = useState<T | null>(initial);
  const initialized = useRef(false);

  // Sync with initial data once it arrives (e.g., after async fetch)
  useEffect(() => {
    if (initial !== null && !initialized.current) {
      initialized.current = true;
      setSaved(initial);
      setLocal(initial);
    }
  }, [initial]);

  const isDirty =
    local !== null && saved !== null && JSON.stringify(local) !== JSON.stringify(saved);

  const markSaved = useCallback(() => {
    setSaved(local);
  }, [local]);

  const discard = useCallback(() => {
    setLocal(saved);
  }, [saved]);

  return { local, setLocal, isDirty, markSaved, discard };
}
