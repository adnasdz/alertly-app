/** Local entries that belong to one account. The user ID is added after a colon. */
export const CHECKLIST_STORAGE_KEY = 'alertly.safetyChecklist'
export const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'
export const GUIDE_STORAGE_KEY = 'alertly.guideDone'

export function removeAccountEntries(userId) {
  try {
    const keys = [CHECKLIST_STORAGE_KEY, CONTACT_STORAGE_KEY, GUIDE_STORAGE_KEY]
    keys.forEach((key) => localStorage.removeItem(`${key}:${userId}`))
  } catch {
    // Storage may be disabled.
  }
}
