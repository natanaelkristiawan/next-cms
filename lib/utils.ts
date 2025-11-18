import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Sync localStorage token to cookies so middleware can access it
 * Call this function after setting token in localStorage
 */
export function syncTokenToCookie(token: string | null) {
  if (typeof window === 'undefined') return
  
  if (token) {
    // Set cookie with token (expires in 7 days)
    const expires = new Date()
    expires.setTime(expires.getTime() + 7 * 24 * 60 * 60 * 1000)
    document.cookie = `authToken=${token}; expires=${expires.toUTCString()}; path=/`
  } else {
    // Remove cookie if token is null
    document.cookie = 'authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/'
  }
}
