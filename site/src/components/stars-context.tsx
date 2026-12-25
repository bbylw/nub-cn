import { createContext, useContext } from 'react'

/** Stargazer count for nubjs/nub, fetched at build time and serialized into the
 *  static HTML so the client hydrates with the same number. */
export const StarsContext = createContext<number | null>(null)

export function useStars(): number | null {
  return useContext(StarsContext)
}
