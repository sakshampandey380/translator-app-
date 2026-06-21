import { useEffect, useRef, useState } from 'react'

function LanguagePicker({ disabledCode, label, onChange, options, value }) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const pickerRef = useRef(null)
  const searchInputRef = useRef(null)

  const selectedLanguage = options.find((language) => language.code === value) ?? options[0]
  const normalizedQuery = query.trim().toLowerCase()
  const filteredOptions = options.filter((language) => {
    if (!normalizedQuery) {
      return true
    }

    return `${language.name} ${language.code}`.toLowerCase().includes(normalizedQuery)
  })

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const handlePointerDown = (event) => {
      if (!pickerRef.current?.contains(event.target)) {
        setIsOpen(false)
        setQuery('')
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      searchInputRef.current?.focus()
    }
  }, [isOpen])

  const handleSelect = (nextLanguageCode) => {
    if (nextLanguageCode === disabledCode) {
      return
    }

    onChange(nextLanguageCode)
    setIsOpen(false)
    setQuery('')
  }

  return (
    <div className="picker-shell" ref={pickerRef}>
      <span className="field-label">{label}</span>
      <button
        type="button"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        className="picker-trigger"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span>
          <span className="picker-value">{selectedLanguage.name}</span>
          <span className="picker-subtle">{selectedLanguage.code}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 text-ink-500">
          <path
            d="M5.25 7.5 10 12.25 14.75 7.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </button>

      {isOpen ? (
        <div className="picker-panel">
          <input
            ref={searchInputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search language or code"
            className="picker-search"
          />

          <div className="picker-list" role="listbox" aria-label={label}>
            {filteredOptions.length ? (
              filteredOptions.map((language) => {
                const isSelected = language.code === value
                const isDisabled = language.code === disabledCode && !isSelected

                return (
                  <button
                    key={language.code}
                    type="button"
                    onClick={() => handleSelect(language.code)}
                    disabled={isDisabled}
                    className={`picker-option ${
                      isSelected ? 'picker-option--active' : ''
                    } ${isDisabled ? 'picker-option--disabled' : ''}`}
                  >
                    <span className="picker-option-label">{language.name}</span>
                    <span className="picker-option-code">{language.code}</span>
                  </button>
                )
              })
            ) : (
              <p className="picker-empty">No language matched your search.</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default LanguagePicker
