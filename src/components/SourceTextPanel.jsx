function SourceTextPanel({
  copied,
  onChange,
  onCopy,
  onKeyDown,
  sourceLanguageName,
  sourceText,
  softLimit,
}) {
  const characterCount = sourceText.length
  const isOverSoftLimit = characterCount > softLimit

  return (
    <section className="panel-shell">
      <div className="panel-header">
        <div>
          <p className="panel-eyebrow">Source text</p>
          <h2 className="panel-title">{sourceLanguageName}</h2>
        </div>

        <button
          type="button"
          onClick={onCopy}
          disabled={!sourceText.trim()}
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
          {copied ? 'Copied' : 'Copy source'}
        </button>
      </div>

      <label className="mt-5 block">
        <span className="sr-only">Text to translate</span>
        <div className="textarea-shell">
          <textarea
            value={sourceText}
            onChange={onChange}
            onKeyDown={onKeyDown}
            placeholder={`Write or paste ${sourceLanguageName} text here...`}
            className="translator-textarea"
          />
        </div>
      </label>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="meta-chip">{characterCount} characters</span>
          <span className={`helper-pill ${isOverSoftLimit ? 'helper-pill--warning' : ''}`}>
            {isOverSoftLimit
              ? `Recommended max ${softLimit}`
              : 'Ctrl + Enter to translate'}
          </span>
        </div>
        <p className="copy-note" aria-live="polite">
          {copied ? 'Source text copied to clipboard.' : ''}
        </p>
      </div>
    </section>
  )
}

export default SourceTextPanel
