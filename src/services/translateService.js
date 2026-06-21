const RAPIDAPI_KEY = import.meta.env.VITE_RAPIDAPI_KEY?.trim()
const RAPIDAPI_HOST = import.meta.env.VITE_RAPIDAPI_HOST?.trim()
const PLACEHOLDER_API_KEY = 'your_api_key_here'

class TranslationServiceError extends Error {
  constructor(message) {
    super(message)
    this.name = 'TranslationServiceError'
  }
}

function buildServiceError(message) {
  return new TranslationServiceError(message)
}

function getTranslateUrl() {
  return `https://${RAPIDAPI_HOST}/api/v1/translator/text`
}

function parseTranslation(data) {
  const possibleValues = [
    data?.trans,
    data?.translation,
    data?.translatedText,
    Array.isArray(data?.translations) ? data.translations[0]?.text : null,
  ]

  const translatedValue = possibleValues.find(
    (value) => typeof value === 'string' && value.trim(),
  )

  if (!translatedValue) {
    throw buildServiceError(
      'The translation API responded, but the app could not read the translated text.',
    )
  }

  return translatedValue.trim()
}

export function isTranslateConfigured() {
  return Boolean(RAPIDAPI_HOST && RAPIDAPI_KEY && RAPIDAPI_KEY !== PLACEHOLDER_API_KEY)
}

export async function translateText({ text, sourceLanguage, targetLanguage }) {
  const trimmedText = text.trim()

  if (!trimmedText) {
    throw buildServiceError('Enter some text before translating.')
  }

  if (!isTranslateConfigured()) {
    throw buildServiceError(
      'Missing API key or host. Add VITE_RAPIDAPI_KEY and VITE_RAPIDAPI_HOST to your .env file.',
    )
  }

  if (sourceLanguage === targetLanguage) {
    throw buildServiceError('Choose two different languages before translating.')
  }

  let response

  try {
    response = await fetch(getTranslateUrl(), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: JSON.stringify({
        from: sourceLanguage,
        to: targetLanguage,
        text: trimmedText,
      }),
    })
  } catch {
    throw buildServiceError(
      'Network error while contacting the translation API. Check your internet connection and try again.',
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw buildServiceError(
        'RapidAPI rejected the request. Check the API key, host, and whether the API subscription is active.',
      )
    }

    if (response.status === 429) {
      throw buildServiceError(
        'The translation API rate limit was reached. Please wait a moment and try again.',
      )
    }

    const apiMessage =
      data?.details?.message ||
      data?.message ||
      data?.error ||
      `Translation request failed with status ${response.status}.`

    throw buildServiceError(`API response error: ${apiMessage}`)
  }

  return parseTranslation(data)
}
