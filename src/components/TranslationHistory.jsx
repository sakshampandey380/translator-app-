function truncateText(text, limit) {
  if (text.length <= limit) {
    return text
  }

  return `${text.slice(0, limit).trim()}...`
}

function formatTimestamp(isoDate) {
  const date = new Date(isoDate)

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function TranslationHistory({ items, onClear, onSelect }) {
  return (
    <section className="history-shell">
      <div className="panel-header">
        <div>
          <p className="panel-eyebrow">Recent history</p>
          <h2 className="panel-title">Saved in this browser</h2>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={!items.length}
          className="secondary-button"
        >
          Clear history
        </button>
      </div>

      {items.length ? (
        <div className="history-grid mt-5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className="history-card"
            >
              <div className="history-meta">
                <span>
                  {item.sourceLanguage.toUpperCase()} to {item.targetLanguage.toUpperCase()}
                </span>
                <span>{formatTimestamp(item.createdAt)}</span>
              </div>
              <p className="history-snippet history-snippet--source">
                {truncateText(item.sourceText, 110)}
              </p>
              <p className="history-snippet">{truncateText(item.translatedText, 110)}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="history-empty mt-5">
          Translate something once and it will appear here for quick reuse.
        </div>
      )}
    </section>
  )
}

export default TranslationHistory
