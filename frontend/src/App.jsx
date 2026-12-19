
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

const categories = [
  'All stories',
  'Technology',
  'Business',
  'Sports',
  'Science',
  'Entertainment',
  'Health',
  'Politics',
  'General',
]

const USER_KEY = 'dailydigest_user'

// ========================================
// HELPER FUNCTIONS
// ========================================

const getArticleCategory = (article) => {
  const category = article.originalCategory || article.category

  if (Array.isArray(category)) return category.join(', ')

  return category || 'General'
}

const getArticleDate = (date) => {
  if (!date) return 'Recently published'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Recently published'
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const getViewedDate = (date) => {
  if (!date) return 'Recently viewed'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Recently viewed'
  }

  return parsedDate.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getArticleKey = (article) =>
  article.id || article.articleId || article.url || article.title

const getErrorMessage = async (response) => {
  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

// ========================================
// BRAND
// ========================================

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="DailyDigest home">
      <span className="brand-mark" aria-hidden="true">D</span>

      <span>
        Daily<span className="brand-accent">Digest</span>
      </span>
    </a>
  )
}

// ========================================
// GOOGLE LOGIN BUTTON
// ========================================

function GoogleLoginButton({ onCredential }) {
  const buttonRef = useRef(null)

  useEffect(() => {
    let intervalId

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) {
        return false
      }

      if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        console.error('Google Client ID is missing.')
        return true
      }

      buttonRef.current.innerHTML = ''

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            onCredential(response.credential)
          }
        },
      })

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'medium',
        text: 'signin_with',
        shape: 'pill',
        width: 190,
      })

      return true
    }

    if (!initializeGoogle()) {
      intervalId = window.setInterval(() => {
        if (initializeGoogle()) {
          window.clearInterval(intervalId)
        }
      }, 200)
    }

    return () => {
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [onCredential])

  return <div ref={buttonRef}></div>
}

// ========================================
// HEADER
// ========================================

function Header({
  search,
  onSearchChange,
  user,
  authLoading,
  onLogout,
  onGoogleCredential,
  onShowBookmarks,
  onShowHistory,
  isBookmarksView,
  isHistoryView,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />

        <nav className="main-nav" aria-label="Main navigation">
          <a
            className={`nav-link${!isBookmarksView && !isHistoryView ? ' active' : ''}`}
            href="#top"
            onClick={() => {
              onShowBookmarks(false)
              onShowHistory(false)
            }}
          >
            Today
          </a>

          <a
            className="nav-link"
            href="#national"
            onClick={() => {
              onShowBookmarks(false)
              onShowHistory(false)
            }}
          >
            National
          </a>

          <a
            className="nav-link"
            href="#international"
            onClick={() => {
              onShowBookmarks(false)
              onShowHistory(false)
            }}
          >
            International
          </a>

          <button
            className={`nav-link${isBookmarksView ? ' active' : ''}`}
            type="button"
            onClick={() => onShowBookmarks(true)}
          >
            ♡ Saved Articles
          </button>

          <button
            className={`nav-link${isHistoryView ? ' active' : ''}`}
            type="button"
            onClick={() => onShowHistory(true)}
          >
            ◷ Reading History
          </button>
        </nav>

        {!isBookmarksView && !isHistoryView && (
          <label className="search-box">
            <span className="search-icon" aria-hidden="true">⌕</span>

            <span className="visually-hidden">Search stories</span>

            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search stories..."
            />

            <kbd>⌘ K</kbd>
          </label>
        )}

        <div className="header-auth">
          {authLoading ? (
            <span className="text-secondary small">Signing in...</span>
          ) : user ? (
            <div className="user-account">
              <span className="user-name">{user.name}</span>

              <button
                className="btn btn-outline-dark btn-sm"
                type="button"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <GoogleLoginButton onCredential={onGoogleCredential} />
          )}
        </div>
      </div>
    </header>
  )
}

// ========================================
// CATEGORY NAVIGATION
// ========================================

function CategoryNav({ selectedCategory, onSelectCategory }) {
  return (
    <nav className="category-nav" aria-label="News categories">
      <div className="container category-list">
        {categories.map((category) => (
          <button
            className={`category-button${selectedCategory === category ? ' selected' : ''}`}
            key={category}
            onClick={() => onSelectCategory(category)}
            type="button"
          >
            {category}
          </button>
        ))}

        <span className="edition-label">DAILY EDITION</span>
      </div>
    </nav>
  )
}

// ========================================
// ARTICLE META
// ========================================

function ArticleMeta({ article }) {
  return (
    <div className="article-meta">
      <span className="publisher-name">
        <span className="publisher-icon" aria-hidden="true">✦</span>
        {article.author || 'DailyDigest'}
      </span>

      <span className="date-badge">
        <span aria-hidden="true">◷</span>
        {getArticleDate(article.publishedAt || article.date)}
      </span>
    </div>
  )
}

// ========================================
// NEWS IMAGE WITH FALLBACK
// ========================================

function NewsImage({ src, alt, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [src])

  if (!src || imageFailed) {
    return (
      <div className={`news-image-fallback ${className}`}>
        <div className="fallback-content">
          <span className="fallback-icon">✦</span>
          <span className="fallback-brand">
            Daily<span>Digest</span>
          </span>
          <span className="fallback-caption">YOUR DAILY NEWS</span>
        </div>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt || 'News article'}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  )
}

// ========================================
// ARTICLE OPEN LINK
// ========================================

function ArticleOpenLink({ article, onArticleOpen }) {
  if (!article?.url) return null

  return (
    <a
      className="btn btn-dark btn-sm"
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onArticleOpen(article)}
    >
      Read Article ↗
    </a>
  )
}

// ========================================
// BOOKMARK BUTTON
// ========================================

function BookmarkButton({ isBookmarked, isLoading, onClick }) {
  return (
    <button
      className="btn btn-outline-dark btn-sm"
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
      title={isBookmarked ? 'Remove bookmark' : 'Save article'}
    >
      {isLoading
        ? 'Saving...'
        : isBookmarked
          ? '♥ Saved'
          : '♡ Save'}
    </button>
  )
}

// ========================================
// AI SUMMARY BUTTON
// ========================================

function AISummaryButton({
  article,
  isOpen,
  isLoading,
  onToggle,
}) {
  return (
    <button
      className={`summary-button${isOpen ? ' summary-active' : ''}${isLoading ? ' summary-loading' : ''}`}
      onClick={() => onToggle(article)}
      type="button"
      disabled={isLoading}
      aria-expanded={isOpen}
    >
      <span className="summary-sparkle" aria-hidden="true">
        {isLoading ? '◌' : '✦'}
      </span>

      <span>
        {isLoading
          ? 'Creating Summary...'
          : isOpen
            ? 'Hide AI Summary'
            : 'Generate AI Summary'}
      </span>

      {!isLoading && (
        <span className="summary-arrow" aria-hidden="true">
          {isOpen ? '↑' : '→'}
        </span>
      )}
    </button>
  )
}

// ========================================
// AI SUMMARY CONTENT
// ========================================

function SummaryContent({ summary, error }) {
  if (error) {
    return (
      <div className="summary-text summary-error">
        <strong>Unable to generate summary</strong>
        <p>{error}</p>
      </div>
    )
  }

  if (!summary) return null

  return (
    <div className="summary-text">
      <strong>AI Summary</strong>
      <p>{summary.summary}</p>

      <strong>Key Takeaways</strong>

      <ul>
        {summary.keyTakeaways.map((point, index) => (
          <li key={index}>{point}</li>
        ))}
      </ul>
    </div>
  )
}

// ========================================
// FEATURED ARTICLE
// ========================================

function FeaturedArticle({
  article,
  summary,
  summaryOpen,
  summaryLoading,
  summaryError,
  onSummaryToggle,
  isBookmarked,
  bookmarkLoading,
  onBookmarkToggle,
  onArticleOpen,
}) {
  if (!article) return null

  return (
    <article className="featured-card">
      <div className="featured-copy">
        <span className="eyebrow">
          <span className="live-dot" />
          THE DAILY BRIEF
        </span>

        <span className="story-category">
          {getArticleCategory(article)}
        </span>

        <h1>{article.title}</h1>

        <p className="featured-description">
          {article.description || 'Read the latest news and updates.'}
        </p>

        {summaryOpen && (
          <SummaryContent summary={summary} error={summaryError} />
        )}

        <div className="featured-footer">
          <ArticleMeta article={article} />

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <BookmarkButton
              isBookmarked={isBookmarked}
              isLoading={bookmarkLoading}
              onClick={() => onBookmarkToggle(article)}
            />

            <ArticleOpenLink
              article={article}
              onArticleOpen={onArticleOpen}
            />

            <AISummaryButton
              article={article}
              isOpen={summaryOpen}
              isLoading={summaryLoading}
              onToggle={onSummaryToggle}
            />
          </div>
        </div>
      </div>

      <div className="featured-image-wrap">
        <NewsImage
          src={article.image}
          alt={article.title}
          className="featured-image"
        />

        <span className="image-caption">THE FUTURE, IN FOCUS</span>
      </div>
    </article>
  )
}

// ========================================
// ARTICLE CARD
// ========================================

function ArticleCard({
  article,
  summary,
  summaryOpen,
  summaryLoading,
  summaryError,
  onSummaryToggle,
  isBookmarked,
  bookmarkLoading,
  onBookmarkToggle,
  onArticleOpen,
}) {
  return (
    <article className="article-card">
      <NewsImage
        src={article.image}
        alt={article.title}
        className="article-image"
      />

      <div className="article-content">
        <span className="story-category">
          {getArticleCategory(article)}
        </span>

        <h3>{article.title}</h3>

        <p className="article-description">
          {article.description || 'Read the latest news and updates.'}
        </p>

        {summaryOpen && (
          <SummaryContent summary={summary} error={summaryError} />
        )}

        <div className="article-bottom">
          <ArticleMeta article={article} />

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <BookmarkButton
              isBookmarked={isBookmarked}
              isLoading={bookmarkLoading}
              onClick={() => onBookmarkToggle(article)}
            />

            <ArticleOpenLink
              article={article}
              onArticleOpen={onArticleOpen}
            />

            <AISummaryButton
              article={article}
              isOpen={summaryOpen}
              isLoading={summaryLoading}
              onToggle={onSummaryToggle}
            />
          </div>
        </div>
      </div>
    </article>
  )
}

// ========================================
// NEWS SECTION
// ========================================

function NewsSection({
  id,
  title,
  kicker,
  articles,
  summaries,
  openSummaryId,
  summaryLoadingId,
  summaryErrors,
  onSummaryToggle,
  bookmarks,
  bookmarkLoadingId,
  onBookmarkToggle,
  onArticleOpen,
}) {
  return (
    <section className="latest-section" id={id}>
      <div className="section-heading">
        <div>
          <span className="section-kicker">{kicker}</span>
          <h2>{title}</h2>
        </div>

        <span className="story-count">
          {articles.length} STORIES
        </span>
      </div>

      {articles.length > 0 ? (
        <div className="article-grid">
          {articles.map((article) => {
            const articleId = getArticleKey(article)

            return (
              <ArticleCard
                key={articleId}
                article={article}
                summary={summaries[articleId]}
                summaryOpen={openSummaryId === articleId}
                summaryLoading={summaryLoadingId === articleId}
                summaryError={summaryErrors[articleId]}
                onSummaryToggle={onSummaryToggle}
                isBookmarked={bookmarks.some(
                  (item) => item.articleId === String(articleId)
                )}
                bookmarkLoading={bookmarkLoadingId === articleId}
                onBookmarkToggle={onBookmarkToggle}
                onArticleOpen={onArticleOpen}
              />
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span>⌕</span>
          <h3>No stories available</h3>
          <p>Try selecting another category.</p>
        </div>
      )}
    </section>
  )
}

// ========================================
// MY BOOKMARKS SECTION
// ========================================

function BookmarksSection({
  bookmarks,
  loading,
  onRemoveBookmark,
  bookmarkLoadingId,
  onArticleOpen,
}) {
  return (
    <section className="latest-section" id="my-bookmarks">
      <div className="section-heading">
        <div>
          <span className="section-kicker">YOUR COLLECTION</span>
          <h2>My Bookmarks</h2>
        </div>

        <span className="story-count">
          {bookmarks.length} SAVED ARTICLES
        </span>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-3 text-secondary">Loading your bookmarks...</p>
        </div>
      ) : bookmarks.length > 0 ? (
        <div className="article-grid">
          {bookmarks.map((bookmark) => {
            const article = {
              id: bookmark.articleId,
              title: bookmark.title,
              description: bookmark.description,
              category: bookmark.category,
              author: bookmark.author,
              image: bookmark.image,
              url: bookmark.url,
              publishedAt: bookmark.publishedAt,
            }

            return (
              <article className="article-card" key={bookmark._id}>
                <NewsImage
                  src={article.image}
                  alt={article.title}
                  className="article-image"
                />

                <div className="article-content">
                  <span className="story-category">
                    {getArticleCategory(article)}
                  </span>

                  <h3>{article.title}</h3>

                  <p className="article-description">
                    {article.description || 'Read the latest news and updates.'}
                  </p>

                  <div className="article-bottom">
                    <ArticleMeta article={article} />

                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <button
                        className="btn btn-outline-dark btn-sm"
                        type="button"
                        disabled={bookmarkLoadingId === bookmark.articleId}
                        onClick={() => onRemoveBookmark(bookmark)}
                      >
                        {bookmarkLoadingId === bookmark.articleId
                          ? 'Removing...'
                          : '♥ Remove'}
                      </button>

                      <ArticleOpenLink
                        article={article}
                        onArticleOpen={onArticleOpen}
                      />
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span>♡</span>
          <h3>No saved articles yet</h3>
          <p>
            Browse the latest news and use the Save button to
            build your personal reading collection.
          </p>
        </div>
      )}
    </section>
  )
}

// ========================================
// READING HISTORY SECTION
// ========================================

function ReadingHistorySection({
  history,
  loading,
  onRemoveHistory,
  onClearHistory,
  historyLoadingId,
  onArticleOpen,
}) {
  return (
    <section className="latest-section" id="reading-history">
      <div className="section-heading">
        <div>
          <span className="section-kicker">YOUR READING ACTIVITY</span>
          <h2>Reading History</h2>
        </div>

        <div className="d-flex flex-wrap gap-2 align-items-center">
          <span className="story-count">
            {history.length} VIEWED ARTICLES
          </span>

          {history.length > 0 && (
            <button
              className="btn btn-outline-danger btn-sm"
              type="button"
              onClick={onClearHistory}
              disabled={Boolean(historyLoadingId)}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-3 text-secondary">
            Loading your reading history...
          </p>
        </div>
      ) : history.length > 0 ? (
        <div className="article-grid">
          {history.map((item) => {
            const article = {
              id: item.articleId,
              title: item.title,
              description: item.description,
              category: item.category,
              author: item.author,
              image: item.image,
              url: item.url,
              publishedAt: item.publishedAt,
            }

            return (
              <article className="article-card" key={item._id}>
                <NewsImage
                  src={article.image}
                  alt={article.title}
                  className="article-image"
                />

                <div className="article-content">
                  <span className="story-category">
                    {getArticleCategory(article)}
                  </span>

                  <h3>{article.title}</h3>

                  <p className="article-description">
                    {article.description || 'Read the latest news and updates.'}
                  </p>

                  <p className="small text-secondary mb-3">
                    <span aria-hidden="true">◷</span>{' '}
                    Last viewed: {getViewedDate(item.lastViewedAt)}
                  </p>

                  <div className="article-bottom">
                    <ArticleMeta article={article} />

                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <button
                        className="btn btn-outline-dark btn-sm"
                        type="button"
                        disabled={historyLoadingId === item._id}
                        onClick={() => onRemoveHistory(item)}
                      >
                        {historyLoadingId === item._id
                          ? 'Removing...'
                          : 'Remove'}
                      </button>

                      <ArticleOpenLink
                        article={article}
                        onArticleOpen={onArticleOpen}
                      />
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span>◷</span>
          <h3>No reading history yet</h3>
          <p>
            Articles you open using Read Article will appear here.
          </p>
        </div>
      )}
    </section>
  )
}

// ========================================
// MAIN APP
// ========================================

function App() {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [selectedCategory, setSelectedCategory] =
    useState('All stories')

  const [refreshKey, setRefreshKey] = useState(0)

  const [nationalArticles, setNationalArticles] = useState([])
  const [internationalArticles, setInternationalArticles] = useState([])
  const [searchResults, setSearchResults] = useState([])

  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [error, setError] = useState('')

  const [summaries, setSummaries] = useState({})
  const [summaryErrors, setSummaryErrors] = useState({})
  const [openSummaryId, setOpenSummaryId] = useState(null)
  const [summaryLoadingId, setSummaryLoadingId] = useState(null)

  // ========================================
  // AUTHENTICATION STATE
  // ========================================

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY)
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const [authLoading, setAuthLoading] = useState(true)

  // ========================================
  // BOOKMARK STATE
  // ========================================

  const [bookmarks, setBookmarks] = useState([])
  const [bookmarksLoading, setBookmarksLoading] = useState(false)
  const [bookmarkLoadingId, setBookmarkLoadingId] = useState(null)
  const [bookmarkError, setBookmarkError] = useState('')
  const [isBookmarksView, setIsBookmarksView] = useState(false)

  // ========================================
  // READING HISTORY STATE
  // ========================================

  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyLoadingId, setHistoryLoadingId] = useState(null)
  const [historyError, setHistoryError] = useState('')
  const [isHistoryView, setIsHistoryView] = useState(false)
  // ========================================
  // BROWSER BACK BUTTON NAVIGATION
  // ========================================

  useEffect(() => {
    window.history.replaceState(
      {
        dailyDigestView: 'home',
        selectedCategory: 'All stories',
      },
      '',
      window.location.href
    )

    const handleBrowserBack = (event) => {
      const previousView = event.state?.dailyDigestView || 'home'
      const previousCategory =
        event.state?.selectedCategory || 'All stories'

      setIsBookmarksView(previousView === 'bookmarks')
      setIsHistoryView(previousView === 'history')
      setSelectedCategory(previousCategory)
    }

    window.addEventListener('popstate', handleBrowserBack)

    return () => {
      window.removeEventListener('popstate', handleBrowserBack)
    }
  }, [])

  const openAppView = (view) => {
    const currentView = isBookmarksView
      ? 'bookmarks'
      : isHistoryView
        ? 'history'
        : 'home'

    if (currentView === view) return

    window.history.pushState(
      {
        dailyDigestView: view,
        selectedCategory,
      },
      '',
      window.location.href
    )

    setIsBookmarksView(view === 'bookmarks')
    setIsHistoryView(view === 'history')
  }

  // ========================================
  // CATEGORY BROWSER NAVIGATION
  // ========================================

  const handleCategoryChange = (category) => {
    if (selectedCategory === category) return

    window.history.pushState(
      {
        dailyDigestView: 'home',
        selectedCategory: category,
      },
      '',
      window.location.href
    )

    setSelectedCategory(category)
    setOpenSummaryId(null)
  }
  // ========================================
  // GOOGLE AUTHENTICATION
  // ========================================

  const handleGoogleCredential = useCallback(async (credential) => {
    try {
      setAuthLoading(true)

      const response = await fetch(`${API_BASE}/api/auth/google`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ credential }),
      })

      const data = await getErrorMessage(response)

      if (!data.user) {
        throw new Error('User information missing from server response.')
      }

      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      setUser(data.user)

      console.log('Google Login Successful:', data.user.name)
    } catch (err) {
      console.error('Google Login Error:', err)
      alert(err.message || 'Google login failed. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }, [])

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = useCallback(async () => {
    try {
      setAuthLoading(true)

      const response = await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })

      await getErrorMessage(response)

      localStorage.removeItem(USER_KEY)

      setUser(null)
      setBookmarks([])
      setHistory([])
      setIsBookmarksView(false)
      setIsHistoryView(false)

      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect()
      }

      console.log('User logged out successfully')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Unable to logout. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }, [])

  // ========================================
  // CHECK EXISTING LOGIN SESSION
  // ========================================

  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/auth/me`, {
          method: 'GET',
          credentials: 'include',
        })

        const data = await getErrorMessage(response)

        if (data.user) {
          setUser(data.user)

          localStorage.setItem(USER_KEY, JSON.stringify(data.user))

          console.log('Session restored:', data.user.name)
        } else {
          localStorage.removeItem(USER_KEY)
          setUser(null)
        }
      } catch {
        localStorage.removeItem(USER_KEY)
        setUser(null)

        console.log('No active login session')
      } finally {
        setAuthLoading(false)
      }
    }

    verifySession()
  }, [])

  // ========================================
  // FETCH USER BOOKMARKS
  // ========================================

  const fetchBookmarks = useCallback(async () => {
    if (!user) {
      setBookmarks([])
      return
    }

    try {
      setBookmarksLoading(true)
      setBookmarkError('')

      const response = await fetch(`${API_BASE}/api/bookmarks`, {
        method: 'GET',
        credentials: 'include',
      })

      const data = await getErrorMessage(response)

      setBookmarks(data.bookmarks || [])
    } catch (err) {
      console.error('Fetch Bookmarks Error:', err)
      setBookmarkError(err.message || 'Unable to load bookmarks.')
    } finally {
      setBookmarksLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) fetchBookmarks()
  }, [authLoading, fetchBookmarks])

  // ========================================
  // FETCH USER READING HISTORY
  // ========================================

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setHistory([])
      return
    }

    try {
      setHistoryLoading(true)
      setHistoryError('')

      const response = await fetch(`${API_BASE}/api/history`, {
        method: 'GET',
        credentials: 'include',
      })

      const data = await getErrorMessage(response)

      setHistory(data.history || [])
    } catch (err) {
      console.error('Fetch Reading History Error:', err)
      setHistoryError(err.message || 'Unable to load reading history.')
    } finally {
      setHistoryLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) fetchHistory()
  }, [authLoading, fetchHistory])

  // ========================================
  // TRACK OPENED ARTICLE
  // ========================================

  const handleArticleOpen = useCallback(async (article) => {
    if (!user || !article?.url || !article?.title) {
      return
    }

    const articleId = String(getArticleKey(article))

    try {
      const response = await fetch(`${API_BASE}/api/history`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          articleId,
          title: article.title,
          description: article.description || '',
          category: getArticleCategory(article),
          author: article.author || 'DailyDigest',
          image: article.image || '',
          url: article.url,
          publishedAt: article.publishedAt || article.date || '',
        }),
      })

      const data = await getErrorMessage(response)

      if (data.history) {
        setHistory((previous) => [
          data.history,
          ...previous.filter(
            (item) => item.articleId !== data.history.articleId
          ),
        ])
      }
    } catch (err) {
      console.error('Reading History Tracking Error:', err)
    }
  }, [user])

  // ========================================
  // REMOVE ONE HISTORY ENTRY
  // ========================================

  const handleRemoveHistory = useCallback(async (item) => {
    if (historyLoadingId) return

    try {
      setHistoryLoadingId(item._id)
      setHistoryError('')

      const response = await fetch(
        `${API_BASE}/api/history/${item._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      await getErrorMessage(response)

      setHistory((previous) =>
        previous.filter((entry) => entry._id !== item._id)
      )
    } catch (err) {
      console.error('Remove History Error:', err)
      setHistoryError(err.message || 'Unable to remove history entry.')
      alert(err.message || 'Unable to remove history entry.')
    } finally {
      setHistoryLoadingId(null)
    }
  }, [historyLoadingId])

  // ========================================
  // CLEAR ALL HISTORY
  // ========================================

  const handleClearHistory = useCallback(async () => {
    if (historyLoadingId || history.length === 0) return

    const confirmed = window.confirm(
      'Are you sure you want to clear your entire reading history?'
    )

    if (!confirmed) return

    try {
      setHistoryLoadingId('clearing')
      setHistoryError('')

      const response = await fetch(`${API_BASE}/api/history`, {
        method: 'DELETE',
        credentials: 'include',
      })

      await getErrorMessage(response)

      setHistory([])
    } catch (err) {
      console.error('Clear History Error:', err)
      setHistoryError(err.message || 'Unable to clear reading history.')
      alert(err.message || 'Unable to clear reading history.')
    } finally {
      setHistoryLoadingId(null)
    }
  }, [historyLoadingId, history.length])

  // ========================================
  // SAVE OR REMOVE BOOKMARK
  // ========================================

  const handleBookmarkToggle = useCallback(async (article) => {
    if (!user) {
      alert('Please login with Google to save articles.')
      return
    }

    const articleId = String(getArticleKey(article))

    if (!article.url) {
      alert('This article does not have a valid URL.')
      return
    }

    if (bookmarkLoadingId) return

    const existingBookmark = bookmarks.find(
      (item) => item.articleId === articleId
    )

    try {
      setBookmarkLoadingId(articleId)
      setBookmarkError('')

      if (existingBookmark) {
        const response = await fetch(
          `${API_BASE}/api/bookmarks/${existingBookmark._id}`,
          {
            method: 'DELETE',
            credentials: 'include',
          }
        )

        await getErrorMessage(response)

        setBookmarks((previous) =>
          previous.filter((item) => item._id !== existingBookmark._id)
        )
      } else {
        const response = await fetch(`${API_BASE}/api/bookmarks`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            articleId,
            title: article.title,
            description: article.description || '',
            category: getArticleCategory(article),
            author: article.author || 'DailyDigest',
            image: article.image || '',
            url: article.url,
            publishedAt: article.publishedAt || article.date || '',
          }),
        })

        const data = await getErrorMessage(response)

        setBookmarks((previous) => [data.bookmark, ...previous])
      }
    } catch (err) {
      console.error('Bookmark Error:', err)

      setBookmarkError(err.message || 'Unable to update bookmark.')
      alert(err.message || 'Unable to update bookmark.')

      if (err.message === 'Article is already bookmarked') {
        fetchBookmarks()
      }
    } finally {
      setBookmarkLoadingId(null)
    }
  }, [user, bookmarks, bookmarkLoadingId, fetchBookmarks])

  // ========================================
  // REMOVE BOOKMARK FROM MY BOOKMARKS
  // ========================================

  const handleRemoveBookmark = useCallback(async (bookmark) => {
    if (bookmarkLoadingId) return

    try {
      setBookmarkLoadingId(bookmark.articleId)
      setBookmarkError('')

      const response = await fetch(
        `${API_BASE}/api/bookmarks/${bookmark._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      await getErrorMessage(response)

      setBookmarks((previous) =>
        previous.filter((item) => item._id !== bookmark._id)
      )
    } catch (err) {
      console.error('Remove Bookmark Error:', err)

      setBookmarkError(err.message || 'Unable to remove bookmark.')
      alert(err.message || 'Unable to remove bookmark.')
    } finally {
      setBookmarkLoadingId(null)
    }
  }, [bookmarkLoadingId])

  // ========================================
  // DEBOUNCE SEARCH INPUT
  // ========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  // ========================================
  // FETCH NATIONAL + INTERNATIONAL NEWS
  // ========================================

  useEffect(() => {
    const controller = new AbortController()

    const fetchAllNews = async () => {
      try {
        setLoading(true)
        setError('')

        const category =
          selectedCategory === 'All stories'
            ? ''
            : `?category=${encodeURIComponent(selectedCategory.toLowerCase())}`

        const response = await fetch(
          `${API_BASE}/api/news${category}`,
          { signal: controller.signal }
        )

        const data = await getErrorMessage(response)

        setNationalArticles(data.national?.articles || [])
        setInternationalArticles(data.international?.articles || [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('News Fetch Error:', err)
          setError(err.message || 'Unable to load news.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchAllNews()

    return () => controller.abort()
  }, [selectedCategory, refreshKey])

  // ========================================
  // SEARCH NEWS
  // ========================================

  useEffect(() => {
    const controller = new AbortController()

    const searchNews = async () => {
      if (!debouncedSearch) {
        setSearchResults([])
        setSearchLoading(false)
        return
      }

      try {
        setSearchLoading(true)

        const response = await fetch(
          `${API_BASE}/api/news/search?q=${encodeURIComponent(debouncedSearch)}`,
          { signal: controller.signal }
        )

        const data = await getErrorMessage(response)

        setSearchResults(data.articles || [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('News Search Error:', err)
          setSearchResults([])
        }
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false)
      }
    }

    searchNews()

    return () => controller.abort()
  }, [debouncedSearch])

  // ========================================
  // FILTER SEARCH RESULTS BY CATEGORY
  // ========================================

  const filteredSearchResults = useMemo(() => {
    if (selectedCategory === 'All stories') return searchResults

    return searchResults.filter((article) =>
      getArticleCategory(article)
        .toLowerCase()
        .includes(selectedCategory.toLowerCase())
    )
  }, [searchResults, selectedCategory])

  // ========================================
  // AI SUMMARY
  // ========================================

  async function toggleSummary(article) {
    const articleId = getArticleKey(article)

    if (openSummaryId === articleId) {
      setOpenSummaryId(null)
      return
    }

    setOpenSummaryId(articleId)

    if (summaries[articleId]) return
    if (summaryLoadingId) return

    try {
      setSummaryLoadingId(articleId)

      setSummaryErrors((previous) => ({
        ...previous,
        [articleId]: '',
      }))

      const response = await fetch(`${API_BASE}/api/news/summarize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: article.title,
          description: article.description || article.title,
        }),
      })

      const data = await getErrorMessage(response)

      setSummaries((previous) => ({
        ...previous,
        [articleId]: {
          summary: data.summary,
          keyTakeaways: data.keyTakeaways,
        },
      }))
    } catch (err) {
      console.error('Summary Error:', err)

      setSummaryErrors((previous) => ({
        ...previous,
        [articleId]: err.message || 'Unable to generate summary.',
      }))
    } finally {
      setSummaryLoadingId(null)
    }
  }

  // ========================================
  // SELECT FEATURED ARTICLE
  // ========================================

  const isSearchMode = Boolean(search.trim())

  const featuredArticle = isSearchMode
    ? filteredSearchResults[0]
    : nationalArticles[0] || internationalArticles[0]

  const remainingSearchArticles = filteredSearchResults.slice(1)

  const remainingNationalArticles = nationalArticles.filter(
    (article) =>
      getArticleKey(article) !== getArticleKey(featuredArticle || {})
  )

  const remainingInternationalArticles = internationalArticles.filter(
    (article) =>
      getArticleKey(article) !== getArticleKey(featuredArticle || {})
  )

  const isWaitingForSearch =
    isSearchMode && search.trim() !== debouncedSearch.trim()

  // ========================================
  // CURRENT DATE
  // ========================================

  const today = new Date()
    .toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .toUpperCase()

  // ========================================
  // RENDER
  // ========================================

  return (
    <div id="top">
      <Header
        search={search}
        onSearchChange={setSearch}
        user={user}
        authLoading={authLoading}
        onLogout={handleLogout}
        onGoogleCredential={handleGoogleCredential}
        onShowBookmarks={(show) => {
          if (show) {
            openAppView('bookmarks')
          } else {
            setIsBookmarksView(false)
            setIsHistoryView(false)
          }
        }}
        onShowHistory={(show) => {
          if (show) {
            openAppView('history')
          } else {
            setIsHistoryView(false)
            setIsBookmarksView(false)
          }
        }}
        isBookmarksView={isBookmarksView}
        isHistoryView={isHistoryView}
      />

       { !isBookmarksView && !isHistoryView && (
        <CategoryNav
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
        />
      )}

      <main className="container page-content">

        {/* WELCOME */}

        {!isBookmarksView && !isHistoryView && (
          <section className="welcome-row">
            <div>
              <p className="welcome-kicker">
                A little more informed, every day.
              </p>

              <h2>Your world, in a nutshell.</h2>
            </div>

            <div className="edition-date">
              <span>◷</span> {today}
            </div>
          </section>
        )}

        {/* BOOKMARK ERROR */}

        {bookmarkError && (
          <div className="alert alert-warning" role="alert">
            {bookmarkError}

            <button
              className="btn btn-sm btn-outline-dark ms-3"
              type="button"
              onClick={() => setBookmarkError('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* HISTORY ERROR */}

        {historyError && (
          <div className="alert alert-warning" role="alert">
            {historyError}

            <button
              className="btn btn-sm btn-outline-dark ms-3"
              type="button"
              onClick={() => setHistoryError('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* MY BOOKMARKS VIEW */}

        {isBookmarksView && (
          <>
            {!user ? (
              <div className="empty-state">
                <span>♡</span>
                <h3>Please login to view your bookmarks</h3>
                <p>
                  Sign in with Google to access your saved articles.
                </p>
              </div>
            ) : (
              <BookmarksSection
                bookmarks={bookmarks}
                loading={bookmarksLoading}
                onRemoveBookmark={handleRemoveBookmark}
                bookmarkLoadingId={bookmarkLoadingId}
                onArticleOpen={handleArticleOpen}
              />
            )}
          </>
        )}

        {/* READING HISTORY VIEW */}

        {isHistoryView && (
          <>
            {!user ? (
              <div className="empty-state">
                <span>◷</span>
                <h3>Please login to view your reading history</h3>
                <p>
                  Sign in with Google to access your previously viewed articles.
                </p>
              </div>
            ) : (
              <ReadingHistorySection
                history={history}
                loading={historyLoading}
                onRemoveHistory={handleRemoveHistory}
                onClearHistory={handleClearHistory}
                historyLoadingId={historyLoadingId}
                onArticleOpen={handleArticleOpen}
              />
            )}
          </>
        )}

        {/* HOME VIEW */}

        {!isBookmarksView && !isHistoryView && (
          <>
            {/* ERROR MESSAGE */}

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}

                <button
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={() => setRefreshKey((previous) => previous + 1)}
                  type="button"
                >
                  Retry
                </button>
              </div>
            )}

            {/* LOADING */}

            {loading && !isSearchMode && (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>

                <p className="mt-3 text-secondary">
                  Fetching the latest news...
                </p>
              </div>
            )}

            {/* FEATURED STORY */}

            {!loading && !isSearchMode && featuredArticle && (
              <section aria-label="Featured news">
                <FeaturedArticle
                  article={featuredArticle}
                  summary={summaries[getArticleKey(featuredArticle)]}
                  summaryOpen={
                    openSummaryId === getArticleKey(featuredArticle)
                  }
                  summaryLoading={
                    summaryLoadingId === getArticleKey(featuredArticle)
                  }
                  summaryError={
                    summaryErrors[getArticleKey(featuredArticle)]
                  }
                  onSummaryToggle={toggleSummary}
                  isBookmarked={bookmarks.some(
                    (item) =>
                      item.articleId === String(getArticleKey(featuredArticle))
                  )}
                  bookmarkLoading={
                    bookmarkLoadingId === getArticleKey(featuredArticle)
                  }
                  onBookmarkToggle={handleBookmarkToggle}
                  onArticleOpen={handleArticleOpen}
                />
              </section>
            )}

            {/* SEARCH RESULTS */}

            {isSearchMode && (
              <>
                {!isWaitingForSearch && !searchLoading && featuredArticle && (
                  <section aria-label="Featured search result">
                    <FeaturedArticle
                      article={featuredArticle}
                      summary={summaries[getArticleKey(featuredArticle)]}
                      summaryOpen={
                        openSummaryId === getArticleKey(featuredArticle)
                      }
                      summaryLoading={
                        summaryLoadingId === getArticleKey(featuredArticle)
                      }
                      summaryError={
                        summaryErrors[getArticleKey(featuredArticle)]
                      }
                      onSummaryToggle={toggleSummary}
                      isBookmarked={bookmarks.some(
                        (item) =>
                          item.articleId === String(getArticleKey(featuredArticle))
                      )}
                      bookmarkLoading={
                        bookmarkLoadingId === getArticleKey(featuredArticle)
                      }
                      onBookmarkToggle={handleBookmarkToggle}
                      onArticleOpen={handleArticleOpen}
                    />
                  </section>
                )}

                <NewsSection
                  id="search-results"
                  title="Search Results"
                  kicker="YOUR SEARCH"
                  articles={remainingSearchArticles}
                  summaries={summaries}
                  openSummaryId={openSummaryId}
                  summaryLoadingId={summaryLoadingId}
                  summaryErrors={summaryErrors}
                  onSummaryToggle={toggleSummary}
                  bookmarks={bookmarks}
                  bookmarkLoadingId={bookmarkLoadingId}
                  onBookmarkToggle={handleBookmarkToggle}
                  onArticleOpen={handleArticleOpen}
                />
              </>
            )}

            {isSearchMode && (isWaitingForSearch || searchLoading) && (
              <div className="text-center py-4">
                <div className="spinner-border spinner-border-sm text-primary" />

                <span className="ms-2 text-secondary">
                  Searching news...
                </span>
              </div>
            )}

            {isSearchMode &&
              !isWaitingForSearch &&
              !searchLoading &&
              filteredSearchResults.length === 0 && (
                <div className="empty-state">
                  <span>⌕</span>
                  <h3>No stories found</h3>
                  <p>Try another search keyword or category.</p>
                </div>
              )}

            {/* NATIONAL NEWS */}

            {!loading && !isSearchMode && (
              <NewsSection
                id="national"
                title="National News"
                kicker="INDIA"
                articles={remainingNationalArticles}
                summaries={summaries}
                openSummaryId={openSummaryId}
                summaryLoadingId={summaryLoadingId}
                summaryErrors={summaryErrors}
                onSummaryToggle={toggleSummary}
                bookmarks={bookmarks}
                bookmarkLoadingId={bookmarkLoadingId}
                onBookmarkToggle={handleBookmarkToggle}
                onArticleOpen={handleArticleOpen}
              />
            )}

            {/* INTERNATIONAL NEWS */}

            {!loading && !isSearchMode && (
              <NewsSection
                id="international"
                title="International News"
                kicker="AROUND THE WORLD"
                articles={remainingInternationalArticles}
                summaries={summaries}
                openSummaryId={openSummaryId}
                summaryLoadingId={summaryLoadingId}
                summaryErrors={summaryErrors}
                onSummaryToggle={toggleSummary}
                bookmarks={bookmarks}
                bookmarkLoadingId={bookmarkLoadingId}
                onBookmarkToggle={handleBookmarkToggle}
                onArticleOpen={handleArticleOpen}
              />
            )}
          </>
        )}

        {/* FOOTER */}

        <footer className="site-footer">
          <Brand />

          <span>Your daily dose of what matters.</span>

          <span>
            © {new Date().getFullYear()} DailyDigest
          </span>
        </footer>
      </main>
    </div>
  )
}

export default App
