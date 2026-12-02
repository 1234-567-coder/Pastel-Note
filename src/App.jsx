import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'pastel-notes'

const PASTEL_CARDS = ['card-lavender', 'card-mint', 'card-peach', 'card-blush', 'card-sky']

function loadNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function createEmptyNote() {
  return {
    title: '',
    content: '',
  }
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(timestamp))
}

function App() {
  const [notes, setNotes] = useState(loadNotes)
  const [draft, setDraft] = useState(createEmptyNote)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  const visibleNotes = notes.filter((note) => {
    const query = search.trim().toLowerCase()
    if (!query) return true
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    )
  })

  function handleDraftChange(event) {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  function resetComposer() {
    setDraft(createEmptyNote())
    setEditingId(null)
  }

  function handleSave(event) {
    event.preventDefault()
    const title = draft.title.trim()
    const content = draft.content.trim()

    if (!title && !content) return

    const timestamp = Date.now()

    if (editingId) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title || 'Untitled note',
                content,
                updatedAt: timestamp,
              }
            : note,
        ),
      )
    } else {
      const newNote = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(timestamp),
        title: title || 'Untitled note',
        content,
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      setNotes((current) => [newNote, ...current])
    }

    resetComposer()
  }

  function handleEdit(note) {
    setEditingId(note.id)
    setDraft({ title: note.title, content: note.content })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleDelete(noteId) {
    setNotes((current) => current.filter((note) => note.id !== noteId))
    if (editingId === noteId) {
      resetComposer()
    }
  }

  return (
    <div className="app-shell">
      <div className="background-blur blur-one" aria-hidden="true" />
      <div className="background-blur blur-two" aria-hidden="true" />

      <main className="notes-app">
        <header className="app-header">
          <div>
            <p className="eyebrow">Your calm little space</p>
            <h1>Pastel Notes</h1>
            <p className="subtitle">
              Capture ideas, make quick plans, and keep your thoughts organized.
            </p>
          </div>
          <div className="header-stats" aria-label="Notes summary">
            <span className="stat-pill">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
          </div>
        </header>

        <section className="composer-card" aria-labelledby="composer-title">
          <div className="composer-heading">
            <div>
              <p className="section-label">{editingId ? 'Editing note' : 'Create a note'}</p>
              <h2 id="composer-title">{editingId ? 'Update your note' : 'What’s on your mind?'}</h2>
            </div>
            {editingId && (
              <button type="button" className="ghost-button" onClick={resetComposer}>
                Cancel edit
              </button>
            )}
          </div>

          <form className="composer-form" onSubmit={handleSave}>
            <label className="field">
              <span>Title</span>
              <input
                name="title"
                type="text"
                placeholder="Give your note a title"
                value={draft.title}
                onChange={handleDraftChange}
                maxLength={80}
              />
            </label>

            <label className="field">
              <span>Note</span>
              <textarea
                name="content"
                placeholder="Write something you want to remember..."
                value={draft.content}
                onChange={handleDraftChange}
                rows={5}
              />
            </label>

            <div className="composer-actions">
              <p className="composer-hint">
                {editingId ? 'Changes are saved to this device when you update.' : 'Notes are saved to this device automatically.'}
              </p>
              <button type="submit" className="primary-button">
                {editingId ? 'Update note' : 'Save note'}
              </button>
            </div>
          </form>
        </section>

        <section className="notes-section" aria-labelledby="notes-title">
          <div className="notes-toolbar">
            <div>
              <p className="section-label">Your notes</p>
              <h2 id="notes-title">All notes</h2>
            </div>
            <label className="search-field">
              <span className="visually-hidden">Search notes</span>
              <input
                type="search"
                placeholder="Search notes..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {visibleNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">{notes.length === 0 ? 'No notes yet' : 'No matching notes'}</p>
              <p className="empty-copy">
                {notes.length === 0
                  ? 'Start by writing your first note above. It will appear here.'
                  : 'Try a different search term to find the note you’re looking for.'}
              </p>
            </div>
          ) : (
            <div className="notes-grid">
              {visibleNotes.map((note, index) => (
                <article
                  key={note.id}
                  className={`note-card ${PASTEL_CARDS[index % PASTEL_CARDS.length]}`}
                >
                  <div className="note-card-body">
                    <p className="note-date">Updated {formatDate(note.updatedAt)}</p>
                    <h3>{note.title}</h3>
                    <p className="note-content">{note.content || 'No additional details.'}</p>
                  </div>

                  <div className="note-actions">
                    <button type="button" className="ghost-button" onClick={() => handleEdit(note)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDelete(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
