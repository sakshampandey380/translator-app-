import { useEffect, useState } from 'react'
import {
  DEFAULT_SOURCE_LANGUAGE,
  DEFAULT_TARGET_LANGUAGE,
  MAX_HISTORY_ITEMS,
  SOFT_CHARACTER_LIMIT,
} from '../constants/appConfig'
import { findLanguageByCode, languages } from '../data/languages'
import { isTranslateConfigured, translateText } from '../services/translateService'
import { loadTranslationHistory, saveTranslationHistory } from '../utils/translationHistory'
import LanguagePicker from './LanguagePicker'
import ResultBox from './ResultBox'
import SourceTextPanel from './SourceTextPanel'
import TranslationHistory from './TranslationHistory'

function createHistoryItem({ sourceLanguage, sourceText, targetLanguage, translatedText }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceLanguage,
    sourceText,
    targetLanguage,
    translatedText,
    createdAt: new Date().toISOString(),
  }
}

function TranslatorCard() {
  const [sourceLanguage, setSourceLanguage] = useState(DEFAULT_SOURCE_LANGUAGE)
  const [targetLanguage, setTargetLanguage] = useState(DEFAULT_TARGET_LANGUAGE)
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedField, setCopiedField] = useState('')
  const [historyItems, setHistoryItems] = useState(() => loadTranslationHistory())

  const hasApiConfig = isTranslateConfigured()
  const selectedSourceLanguage = findLanguageByCode(sourceLanguage)
  const selectedTargetLanguage = findLanguageByCode(targetLanguage)

  useEffect(() => {
    saveTranslationHistory(historyItems)
  }, [historyItems])

  useEffect(() => {
    if (!copiedField) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setCopiedField('')
    }, 1800)

    return () => window.clearTimeout(timeoutId)
  }, [copiedField])

  const updateTranslationHistory = (historyEntry) => {
    setHistoryItems((currentItems) => {
      const deduplicatedItems = currentItems.filter(
        (item) =>
          !(
            item.sourceLanguage === historyEntry.sourceLanguage &&
            item.targetLanguage === historyEntry.targetLanguage &&
            item.sourceText === historyEntry.sourceText &&
            item.translatedText === historyEntry.translatedText
          ),
      )

      return [historyEntry, ...deduplicatedItems].slice(0, MAX_HISTORY_ITEMS)
    })
  }

  const handleSourceTextChange = (event) => {
    setSourceText(event.target.value)
    setErrorMessage('')
    setCopiedField('')
  }

  const handleLanguageChange = (field, nextLanguageCode) => {
    if (field === 'source') {
      setSourceLanguage(nextLanguageCode)
    } else {
      setTargetLanguage(nextLanguageCode)
    }

    setTranslatedText('')
    setErrorMessage('')
    setCopiedField('')
  }

  const handleTranslate = async () => {
    setIsLoading(true)
    setErrorMessage('')
    setCopiedField('')

    try {
      const nextTranslatedText = await translateText({
        text: sourceText,
        sourceLanguage,
        targetLanguage,
      })

      setTranslatedText(nextTranslatedText)
      updateTranslationHistory(
        createHistoryItem({
          sourceLanguage,
          sourceText: sourceText.trim(),
          targetLanguage,
          translatedText: nextTranslatedText,
        }),
      )
    } catch (error) {
      setTranslatedText('')
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong while translating your text.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleTextareaKeyDown = async (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      await handleTranslate()
    }
  }

  const handleSwapLanguages = () => {
    setSourceLanguage(targetLanguage)
    setTargetLanguage(sourceLanguage)
    setErrorMessage('')
    setCopiedField('')

    if (translatedText) {
      setSourceText(translatedText)
      setTranslatedText(sourceText.trim())
    }
  }

  const handleReset = () => {
    setSourceLanguage(DEFAULT_SOURCE_LANGUAGE)
    setTargetLanguage(DEFAULT_TARGET_LANGUAGE)
    setSourceText('')
    setTranslatedText('')
    setErrorMessage('')
    setCopiedField('')
  }

  const handleCopy = async (text, field) => {
    if (!text.trim()) {
      return
    }

    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setErrorMessage('')
    } catch {
      setErrorMessage('Clipboard access was blocked. Please copy the text manually.')
    }
  }

  const handleHistorySelect = (historyItem) => {
    setSourceLanguage(historyItem.sourceLanguage)
    setTargetLanguage(historyItem.targetLanguage)
    setSourceText(historyItem.sourceText)
    setTranslatedText(historyItem.translatedText)
    setErrorMessage('')
    setCopiedField('')
  }

  const handleClearHistory = () => {
    setHistoryItems([])
  }

  const isAtDefaultState =
    sourceLanguage === DEFAULT_SOURCE_LANGUAGE &&
    targetLanguage === DEFAULT_TARGET_LANGUAGE &&
    !sourceText &&
    !translatedText &&
    !errorMessage

  let statusTone = 'info'
  let statusMessage =
    'Press Ctrl + Enter to translate quickly. Recent history stays only in this browser.'

  if (errorMessage) {
    statusTone = 'error'
    statusMessage = errorMessage
  } else if (!hasApiConfig) {
    statusTone = 'warning'
    statusMessage =
      'Missing RapidAPI credentials. Copy .env.example to .env and add your key before translating.'
  } else if (sourceText.length > SOFT_CHARACTER_LIMIT) {
    statusTone = 'warning'
    statusMessage = `You are above the recommended ${SOFT_CHARACTER_LIMIT}-character limit. Long requests can be slower or hit stricter API limits.`
  } else if (isLoading) {
    statusTone = 'info'
    statusMessage = 'Sending your request to RapidAPI and waiting for the translated response.'
  } else if (translatedText) {
    statusTone = 'success'
    statusMessage = `Translation ready in ${selectedTargetLanguage.name}. Use swap to reverse the direction or reload a previous result from history.`
  }

  return (
    <section className="app-shell surface-grid p-3 sm:p-4">
      <div className="app-inner px-5 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-8 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <span className="hero-badge">
              <span className="hero-dot" />
              React + RapidAPI Translator
            </span>
            <h1 className="hero-title mt-4">
              Translate faster
              <span className="headline-gradient"> without losing context.</span>
            </h1>
            <p className="hero-copy mt-4">
              This version keeps the workflow practical: searchable language pickers,
              translation history in local storage, copy actions for both sides, and
              clearer feedback when the API setup or request fails.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 xl:w-[28rem]">
            <div className="stat-tile">
              <p className="stat-label">Direction</p>
              <p className="stat-value">
                {selectedSourceLanguage.name} to {selectedTargetLanguage.name}
              </p>
            </div>
            <div className="stat-tile">
              <p className="stat-label">Recent Items</p>
              <p className="stat-value">{historyItems.length}</p>
            </div>
            <div className="stat-tile">
              <p className="stat-label">API Setup</p>
              <p className="stat-value">{hasApiConfig ? 'Configured' : 'Missing key'}</p>
            </div>
          </div>
        </div>

        <section className="glass-panel xl:p-6">
          <div className="language-toolbar">
            <LanguagePicker
              label="Source language"
              value={sourceLanguage}
              options={languages}
              disabledCode={targetLanguage}
              onChange={(nextLanguageCode) => handleLanguageChange('source', nextLanguageCode)}
            />

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={isLoading}
              className="swap-button"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
                <path
                  d="M4 6.5h11m0 0-3-3m3 3-3 3M16 13.5H5m0 0 3 3m-3-3 3-3"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
              Swap
            </button>

            <LanguagePicker
              label="Target language"
              value={targetLanguage}
              options={languages}
              disabledCode={sourceLanguage}
              onChange={(nextLanguageCode) => handleLanguageChange('target', nextLanguageCode)}
            />
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <SourceTextPanel
              copied={copiedField === 'source'}
              onChange={handleSourceTextChange}
              onCopy={() => handleCopy(sourceText, 'source')}
              onKeyDown={handleTextareaKeyDown}
              sourceLanguageName={selectedSourceLanguage.name}
              sourceText={sourceText}
              softLimit={SOFT_CHARACTER_LIMIT}
            />

            <ResultBox
              copied={copiedField === 'result'}
              isLoading={isLoading}
              onCopy={() => handleCopy(translatedText, 'result')}
              targetLanguageName={selectedTargetLanguage.name}
              translatedText={translatedText}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTranslate}
              disabled={isLoading}
              className="action-button"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
                <path
                  d="M3.5 10h10M9.5 4l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              {isLoading ? 'Translating...' : 'Translate'}
            </button>

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={isLoading}
              className="secondary-button"
            >
              Reverse Direction
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading || isAtDefaultState}
              className="secondary-button"
            >
              Reset
            </button>
          </div>

          <div className={`status-banner status-banner--${statusTone} mt-5`} aria-live="polite">
            {statusMessage}
          </div>
        </section>

        <TranslationHistory
          items={historyItems}
          onClear={handleClearHistory}
          onSelect={handleHistorySelect}
        />
      </div>
    </section>
  )
}

export default TranslatorCard
