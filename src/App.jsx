import { useState } from 'react'
import useFetch from './hooks/useFetch'
import useLocalStorage from './hooks/useLocalStorage'
import useDebounce from './hooks/useDebounce'

function App() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [history, setHistory] = useLocalStorage('lexis_history', [])

  const debouncedSubmitted = useDebounce(submitted, 400)
  const url = debouncedSubmitted ? `https://api.dictionaryapi.dev/api/v2/entries/en/${debouncedSubmitted}` : null
  const { data, loading, error } = useFetch(url)

  const handleSearch = (word) => {
    const term = word || query.trim()
    if (!term) return
    setSubmitted(term)
    setQuery(term)
    if (!history.includes(term)) {
      setHistory([term, ...history].slice(0, 8))
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  const entry = data?.[0]

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">LEXIS</div>
          <div className="tagline">Word definitions, instantly</div>
        </div>
      </header>

      <main className="main">
        <div className="search-wrap">
          <div className="search-box">
            <input
              className="search-input"
              type="text"
              placeholder="Search a word..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKey}
              autoFocus
            />
            <button className="search-btn" onClick={() => handleSearch()}>
              Search
            </button>
          </div>

          {history.length > 0 && (
            <div className="history">
              {history.map(word => (
                <button key={word} className="history-chip" onClick={() => handleSearch(word)}>
                  {word}
                </button>
              ))}
              <button className="history-clear" onClick={() => setHistory([])}>clear</button>
            </div>
          )}
        </div>

        <div className="results">
          {loading && (
            <div className="state-msg">
              <div className="spinner" />
              <span>Looking up <em>{submitted}</em>...</span>
            </div>
          )}

          {error && (
            <div className="state-msg error">
              <div className="error-icon">×</div>
              <span>No results found for <em>{submitted}</em></span>
            </div>
          )}

          {entry && !loading && (
            <div className="entry">
              <div className="entry-head">
                <h1 className="entry-word">{entry.word}</h1>
                {entry.phonetics?.find(p => p.text) && (
                  <div className="entry-phonetic">
                    {entry.phonetics.find(p => p.text).text}
                  </div>
                )}
              </div>

              {entry.meanings.map((meaning, i) => (
                <div key={i} className="meaning">
                  <div className="meaning-pos">{meaning.partOfSpeech}</div>
                  <div className="meaning-body">
                    <ol className="definition-list">
                      {meaning.definitions.slice(0, 4).map((def, j) => (
                        <li key={j} className="definition-item">
                          <div className="definition-text">{def.definition}</div>
                          {def.example && (
                            <div className="definition-example">"{def.example}"</div>
                          )}
                        </li>
                      ))}
                    </ol>
                    {meaning.synonyms?.length > 0 && (
                      <div className="synonyms">
                        <span className="synonyms-label">Synonyms</span>
                        {meaning.synonyms.slice(0, 6).map(s => (
                          <button key={s} className="synonym-chip" onClick={() => handleSearch(s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && !entry && (
            <div className="empty">
              <div className="empty-glyph">λ</div>
              <p>Search any English word to see its definitions, phonetics, and examples.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <span>Lexis</span>
      </footer>
    </div>
  )
}

export default App