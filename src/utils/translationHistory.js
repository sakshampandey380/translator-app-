const STORAGE_KEY = 'linguaflow.translationHistory'

function normalizeHistoryItems(items) {
  if (!Array.isArray(items)) {
    return []
  }

  return items.filter(
    (item) =>
      typeof item?.id === 'string' &&
      typeof item?.sourceLanguage === 'string' &&
      typeof item?.targetLanguage === 'string' &&
      typeof item?.sourceText === 'string' &&
      typeof item?.translatedText === 'string' &&
      typeof item?.createdAt === 'string',
  )
}

export function loadTranslationHistory() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY)

    if (!rawValue) {
      return []
    }

    return normalizeHistoryItems(JSON.parse(rawValue))
  } catch {
    return []
  }
}

export function saveTranslationHistory(items) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    return
  }
}
