function ResultBox({ copied, isLoading, onCopy, targetLanguageName, translatedText }) {
  const hasText = Boolean(translatedText)

  return (
    <section className="panel-shell flex h-full flex-col">
      <div className="panel-header">
        <div>
          <p className="panel-eyebrow">Translated output</p>
          <h2 className="panel-title">{targetLanguageName}</h2>
        </div>

        <button
          type="button"
          onClick={onCopy}
          disabled={!hasText || isLoading}
          className="copy-button copy-button--compact"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
            <path
              d="M7 6.5A2.5 2.5 0 0 1 9.5 4h5A2.5 2.5 0 0 1 17 6.5v7A2.5 2.5 0 0 1 14.5 16h-5A2.5 2.5 0 0 1 7 13.5v-7Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M4.5 13A2.5 2.5 0 0 1 2 10.5v-5A2.5 2.5 0 0 1 4.5 3h5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          </svg>
          {copied ? 'Copied' : 'Copy result'}
        </button>
      </div>

      <div className="result-shell mt-5">
        {isLoading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <span className="h-11 w-11 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink-900">Translating your text...</p>
              <p className="text-sm text-ink-500">
                The app is waiting for the response from RapidAPI.
              </p>
            </div>
          </div>
        ) : hasText ? (
          <div className="flex h-full flex-col">
            <p className="whitespace-pre-wrap text-base leading-7 text-ink-900">
              {translatedText}
            </p>
            <div className="copy-note mt-4" aria-live="polite">
              {copied ? 'Translated text copied to clipboard.' : `${translatedText.length} characters`}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-center">
            <p className="empty-state max-w-xs">
              Your translated text will appear here after you submit a translation request.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ResultBox
