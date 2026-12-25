import { useCallback, useEffect, useRef, useState } from 'react'

/** Copy button state helper: flips to `checked` for 2s after a successful copy. */
export function useCopyButton(
  onCopy?: () => void | Promise<void>,
): [checked: boolean, onClick: () => void] {
  const [checked, setChecked] = useState(false)
  const timeoutRef = useRef<number | undefined>(undefined)

  const onClick = useCallback(() => {
    void (async () => {
      try {
        await onCopy?.()
        setChecked(true)
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = window.setTimeout(() => setChecked(false), 2000)
      } catch {
        /* copy failed (clipboard unavailable) — leave the state untouched */
      }
    })()
  }, [onCopy])

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  return [checked, onClick]
}
