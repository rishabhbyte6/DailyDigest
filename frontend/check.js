import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const categories = [
  "All stories",
  "Technology",
  "Business",
  "Sports",
  "Science",
  "Entertainment",
  "Health",
  "Politics",
  "General"
];
const USER_KEY = "dailydigest_user";
const getArticleCategory = (article) => {
  const category = article.originalCategory || article.category;
  if (Array.isArray(category)) {
    return category.join(", ");
  }
  return category || "General";
};
const getArticleDate = (date) => {
  if (!date) return "Recently published";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently published";
  }
  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
const getArticleKey = (article) => article.id || article.url || article.title;
const getErrorMessage = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};
function Brand() {
  return /* @__PURE__ */ React.createElement("a", { className: "brand", href: "#top", "aria-label": "DailyDigest home" }, /* @__PURE__ */ React.createElement("span", { className: "brand-mark", "aria-hidden": "true" }, "D"), /* @__PURE__ */ React.createElement("span", null, "Daily", /* @__PURE__ */ React.createElement("span", { className: "brand-accent" }, "Digest")));
}
function GoogleLoginButton({ onCredential }) {
  const buttonRef = useRef(null);
  useEffect(() => {
    let intervalId;
    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) {
        return false;
      }
      if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        console.error("Google Client ID is missing.");
        return true;
      }
      buttonRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            onCredential(response.credential);
          }
        }
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "medium",
        text: "signin_with",
        shape: "pill",
        width: 190
      });
      return true;
    };
    if (!initializeGoogle()) {
      intervalId = window.setInterval(() => {
        if (initializeGoogle()) {
          window.clearInterval(intervalId);
        }
      }, 200);
    }
    return () => {
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, [onCredential]);
  return /* @__PURE__ */ React.createElement("div", { ref: buttonRef });
}
function Header({
  search,
  onSearchChange,
  user,
  authLoading,
  onLogout,
  onGoogleCredential
}) {
  return /* @__PURE__ */ React.createElement("header", { className: "site-header" }, /* @__PURE__ */ React.createElement("div", { className: "container header-inner" }, /* @__PURE__ */ React.createElement(Brand, null), /* @__PURE__ */ React.createElement("nav", { className: "main-nav", "aria-label": "Main navigation" }, /* @__PURE__ */ React.createElement("a", { className: "nav-link active", href: "#top" }, "Today"), /* @__PURE__ */ React.createElement("a", { className: "nav-link", href: "#national" }, "National"), /* @__PURE__ */ React.createElement("a", { className: "nav-link", href: "#international" }, "International")), /* @__PURE__ */ React.createElement("label", { className: "search-box" }, /* @__PURE__ */ React.createElement("span", { className: "search-icon", "aria-hidden": "true" }, "\u2315"), /* @__PURE__ */ React.createElement("span", { className: "visually-hidden" }, "Search stories"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "search",
      value: search,
      onChange: (event) => onSearchChange(event.target.value),
      placeholder: "Search stories..."
    }
  ), /* @__PURE__ */ React.createElement("kbd", null, "\u2318 K")), /* @__PURE__ */ React.createElement("div", { className: "header-auth" }, authLoading ? /* @__PURE__ */ React.createElement("span", { className: "text-secondary small" }, "Signing in...") : user ? /* @__PURE__ */ React.createElement("div", { className: "user-account" }, /* @__PURE__ */ React.createElement("span", { className: "user-name" }, user.name), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn btn-outline-dark btn-sm",
      type: "button",
      onClick: onLogout
    },
    "Logout"
  )) : /* @__PURE__ */ React.createElement(
    GoogleLoginButton,
    {
      onCredential: onGoogleCredential
    }
  ))));
}
function CategoryNav({ selectedCategory, onSelectCategory }) {
  return /* @__PURE__ */ React.createElement("nav", { className: "category-nav", "aria-label": "News categories" }, /* @__PURE__ */ React.createElement("div", { className: "container category-list" }, categories.map((category) => /* @__PURE__ */ React.createElement(
    "button",
    {
      className: `category-button${selectedCategory === category ? " selected" : ""}`,
      key: category,
      onClick: () => onSelectCategory(category),
      type: "button"
    },
    category
  )), /* @__PURE__ */ React.createElement("span", { className: "edition-label" }, "DAILY EDITION")));
}
function ArticleMeta({ article }) {
  return /* @__PURE__ */ React.createElement("div", { className: "article-meta" }, /* @__PURE__ */ React.createElement("span", { className: "publisher-name" }, /* @__PURE__ */ React.createElement("span", { className: "publisher-icon", "aria-hidden": "true" }, "\u2726"), article.author || "DailyDigest"), /* @__PURE__ */ React.createElement("span", { className: "date-badge" }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u25F7"), getArticleDate(article.publishedAt || article.date)));
}
function NewsImage({ src, alt, className = "" }) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    setImageFailed(false);
  }, [src]);
  if (!src || imageFailed) {
    return /* @__PURE__ */ React.createElement("div", { className: `news-image-fallback ${className}` }, /* @__PURE__ */ React.createElement("div", { className: "fallback-content" }, /* @__PURE__ */ React.createElement("span", { className: "fallback-icon" }, "\u2726"), /* @__PURE__ */ React.createElement("span", { className: "fallback-brand" }, "Daily", /* @__PURE__ */ React.createElement("span", null, "Digest")), /* @__PURE__ */ React.createElement("span", { className: "fallback-caption" }, "YOUR DAILY NEWS")));
  }
  return /* @__PURE__ */ React.createElement(
    "img",
    {
      className,
      src,
      alt: alt || "News article",
      loading: "lazy",
      onError: () => setImageFailed(true)
    }
  );
}
function AISummaryButton({
  article,
  isOpen,
  isLoading,
  onToggle
}) {
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      className: `summary-button${isOpen ? " summary-active" : ""}${isLoading ? " summary-loading" : ""}`,
      onClick: () => onToggle(article),
      type: "button",
      disabled: isLoading,
      "aria-expanded": isOpen
    },
    /* @__PURE__ */ React.createElement("span", { className: "summary-sparkle", "aria-hidden": "true" }, isLoading ? "\u25CC" : "\u2726"),
    /* @__PURE__ */ React.createElement("span", null, isLoading ? "Creating Summary..." : isOpen ? "Hide AI Summary" : "Generate AI Summary"),
    !isLoading && /* @__PURE__ */ React.createElement("span", { className: "summary-arrow", "aria-hidden": "true" }, isOpen ? "\u2191" : "\u2192")
  );
}
function SummaryContent({ summary, error }) {
  if (error) {
    return /* @__PURE__ */ React.createElement("div", { className: "summary-text summary-error" }, /* @__PURE__ */ React.createElement("strong", null, "Unable to generate summary"), /* @__PURE__ */ React.createElement("p", null, error));
  }
  if (!summary) return null;
  return /* @__PURE__ */ React.createElement("div", { className: "summary-text" }, /* @__PURE__ */ React.createElement("strong", null, "AI Summary"), /* @__PURE__ */ React.createElement("p", null, summary.summary), /* @__PURE__ */ React.createElement("strong", null, "Key Takeaways"), /* @__PURE__ */ React.createElement("ul", null, summary.keyTakeaways.map((point, index) => /* @__PURE__ */ React.createElement("li", { key: index }, point))));
}
function FeaturedArticle({
  article,
  summary,
  summaryOpen,
  summaryLoading,
  summaryError,
  onSummaryToggle
}) {
  if (!article) return null;
  return /* @__PURE__ */ React.createElement("article", { className: "featured-card" }, /* @__PURE__ */ React.createElement("div", { className: "featured-copy" }, /* @__PURE__ */ React.createElement("span", { className: "eyebrow" }, /* @__PURE__ */ React.createElement("span", { className: "live-dot" }), "THE DAILY BRIEF"), /* @__PURE__ */ React.createElement("span", { className: "story-category" }, getArticleCategory(article)), /* @__PURE__ */ React.createElement("h1", null, article.title), /* @__PURE__ */ React.createElement("p", { className: "featured-description" }, article.description || "Read the latest news and updates."), summaryOpen && /* @__PURE__ */ React.createElement(
    SummaryContent,
    {
      summary,
      error: summaryError
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "featured-footer" }, /* @__PURE__ */ React.createElement(ArticleMeta, { article }), /* @__PURE__ */ React.createElement(
    AISummaryButton,
    {
      article,
      isOpen: summaryOpen,
      isLoading: summaryLoading,
      onToggle: onSummaryToggle
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "featured-image-wrap" }, /* @__PURE__ */ React.createElement(
    NewsImage,
    {
      src: article.image,
      alt: article.title,
      className: "featured-image"
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "image-caption" }, "THE FUTURE, IN FOCUS")));
}
function ArticleCard({
  article,
  summary,
  summaryOpen,
  summaryLoading,
  summaryError,
  onSummaryToggle
}) {
  return /* @__PURE__ */ React.createElement("article", { className: "article-card" }, /* @__PURE__ */ React.createElement(
    NewsImage,
    {
      src: article.image,
      alt: article.title,
      className: "article-image"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "article-content" }, /* @__PURE__ */ React.createElement("span", { className: "story-category" }, getArticleCategory(article)), /* @__PURE__ */ React.createElement("h3", null, article.title), /* @__PURE__ */ React.createElement("p", { className: "article-description" }, article.description || "Read the latest news and updates."), summaryOpen && /* @__PURE__ */ React.createElement(
    SummaryContent,
    {
      summary,
      error: summaryError
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "article-bottom" }, /* @__PURE__ */ React.createElement(ArticleMeta, { article }), /* @__PURE__ */ React.createElement(
    AISummaryButton,
    {
      article,
      isOpen: summaryOpen,
      isLoading: summaryLoading,
      onToggle: onSummaryToggle
    }
  ))));
}
function NewsSection({
  id,
  title,
  kicker,
  articles,
  summaries,
  openSummaryId,
  summaryLoadingId,
  summaryErrors,
  onSummaryToggle
}) {
  return /* @__PURE__ */ React.createElement("section", { className: "latest-section", id }, /* @__PURE__ */ React.createElement("div", { className: "section-heading" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "section-kicker" }, kicker), /* @__PURE__ */ React.createElement("h2", null, title)), /* @__PURE__ */ React.createElement("span", { className: "story-count" }, articles.length, " STORIES")), articles.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "article-grid" }, articles.map((article) => {
    const articleId = getArticleKey(article);
    return /* @__PURE__ */ React.createElement(
      ArticleCard,
      {
        key: articleId,
        article,
        summary: summaries[articleId],
        summaryOpen: openSummaryId === articleId,
        summaryLoading: summaryLoadingId === articleId,
        summaryError: summaryErrors[articleId],
        onSummaryToggle
      }
    );
  })) : /* @__PURE__ */ React.createElement("div", { className: "empty-state" }, /* @__PURE__ */ React.createElement("span", null, "\u2315"), /* @__PURE__ */ React.createElement("h3", null, "No stories available"), /* @__PURE__ */ React.createElement("p", null, "Try selecting another category.")));
}
function App() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All stories");
  const [refreshKey, setRefreshKey] = useState(0);
  const [nationalArticles, setNationalArticles] = useState([]);
  const [internationalArticles, setInternationalArticles] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");
  const [summaries, setSummaries] = useState({});
  const [summaryErrors, setSummaryErrors] = useState({});
  const [openSummaryId, setOpenSummaryId] = useState(null);
  const [summaryLoadingId, setSummaryLoadingId] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);
  const handleGoogleCredential = useCallback(async (credential) => {
    try {
      setAuthLoading(true);
      const response = await fetch(
        `${API_BASE}/api/auth/google`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ credential })
        }
      );
      const data = await getErrorMessage(response);
      if (!data.user) {
        throw new Error("User information missing from server response.");
      }
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setUser(data.user);
      console.log("Google Login Successful:", data.user.name);
    } catch (err) {
      console.error("Google Login Error:", err);
      alert(err.message || "Google login failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }, []);
  const handleLogout = useCallback(async () => {
    try {
      setAuthLoading(true);
      const response = await fetch(
        `${API_BASE}/api/auth/logout`,
        {
          method: "POST",
          credentials: "include"
        }
      );
      await getErrorMessage(response);
      localStorage.removeItem(USER_KEY);
      setUser(null);
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
      console.log("User logged out successfully");
    } catch (err) {
      console.error("Logout Error:", err);
      alert(err.message || "Unable to logout. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }, []);
  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch(
          `${API_BASE}/api/auth/me`,
          {
            method: "GET",
            credentials: "include"
          }
        );
        const data = await getErrorMessage(response);
        if (data.user) {
          setUser(data.user);
          localStorage.setItem(
            USER_KEY,
            JSON.stringify(data.user)
          );
          console.log("Session restored:", data.user.name);
        } else {
          localStorage.removeItem(USER_KEY);
          setUser(null);
        }
      } catch (err) {
        localStorage.removeItem(USER_KEY);
        setUser(null);
        console.log("No active login session");
      } finally {
        setAuthLoading(false);
      }
    };
    verifySession();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    const fetchAllNews = async () => {
      try {
        setLoading(true);
        setError("");
        const category = selectedCategory === "All stories" ? "" : `?category=${encodeURIComponent(
          selectedCategory.toLowerCase()
        )}`;
        const response = await fetch(
          `${API_BASE}/api/news${category}`,
          { signal: controller.signal }
        );
        const data = await getErrorMessage(response);
        setNationalArticles(data.national?.articles || []);
        setInternationalArticles(
          data.international?.articles || []
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("News Fetch Error:", err);
          setError(err.message || "Unable to load news.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchAllNews();
    return () => controller.abort();
  }, [selectedCategory, refreshKey]);
  useEffect(() => {
    const controller = new AbortController();
    const searchNews = async () => {
      if (!debouncedSearch) {
        setSearchResults([]);
        setSearchLoading(false);
        return;
      }
      try {
        setSearchLoading(true);
        const response = await fetch(
          `${API_BASE}/api/news/search?q=${encodeURIComponent(
            debouncedSearch
          )}`,
          { signal: controller.signal }
        );
        const data = await getErrorMessage(response);
        setSearchResults(data.articles || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("News Search Error:", err);
          setSearchResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    };
    searchNews();
    return () => controller.abort();
  }, [debouncedSearch]);
  const filteredSearchResults = useMemo(() => {
    if (selectedCategory === "All stories") {
      return searchResults;
    }
    return searchResults.filter(
      (article) => getArticleCategory(article).toLowerCase().includes(selectedCategory.toLowerCase())
    );
  }, [searchResults, selectedCategory]);
  async function toggleSummary(article) {
    const articleId = getArticleKey(article);
    if (openSummaryId === articleId) {
      setOpenSummaryId(null);
      return;
    }
    setOpenSummaryId(articleId);
    if (summaries[articleId]) {
      return;
    }
    if (summaryLoadingId) {
      return;
    }
    try {
      setSummaryLoadingId(articleId);
      setSummaryErrors((previous) => ({
        ...previous,
        [articleId]: ""
      }));
      const response = await fetch(
        `${API_BASE}/api/news/summarize`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: article.title,
            description: article.description || article.title
          })
        }
      );
      const data = await getErrorMessage(response);
      setSummaries((previous) => ({
        ...previous,
        [articleId]: {
          summary: data.summary,
          keyTakeaways: data.keyTakeaways
        }
      }));
    } catch (err) {
      console.error("Summary Error:", err);
      setSummaryErrors((previous) => ({
        ...previous,
        [articleId]: err.message || "Unable to generate summary."
      }));
    } finally {
      setSummaryLoadingId(null);
    }
  }
  const isSearchMode = Boolean(search.trim());
  const featuredArticle = isSearchMode ? filteredSearchResults[0] : nationalArticles[0] || internationalArticles[0];
  const remainingSearchArticles = filteredSearchResults.slice(1);
  const remainingNationalArticles = nationalArticles.filter(
    (article) => getArticleKey(article) !== getArticleKey(featuredArticle || {})
  );
  const remainingInternationalArticles = internationalArticles.filter(
    (article) => getArticleKey(article) !== getArticleKey(featuredArticle || {})
  );
  const isWaitingForSearch = isSearchMode && search.trim() !== debouncedSearch.trim();
  const today = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).toUpperCase();
  return /* @__PURE__ */ React.createElement("div", { id: "top" }, /* @__PURE__ */ React.createElement(
    Header,
    {
      search,
      onSearchChange: setSearch,
      user,
      authLoading,
      onLogout: handleLogout,
      onGoogleCredential: handleGoogleCredential
    }
  ), /* @__PURE__ */ React.createElement(
    CategoryNav,
    {
      selectedCategory,
      onSelectCategory: (category) => {
        setSelectedCategory(category);
        setOpenSummaryId(null);
      }
    }
  ), /* @__PURE__ */ React.createElement("main", { className: "container page-content" }, /* @__PURE__ */ React.createElement("section", { className: "welcome-row" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "welcome-kicker" }, "A little more informed, every day."), /* @__PURE__ */ React.createElement("h2", null, "Your world, in a nutshell.")), /* @__PURE__ */ React.createElement("div", { className: "edition-date" }, /* @__PURE__ */ React.createElement("span", null, "\u25F7"), " ", today)), error && /* @__PURE__ */ React.createElement("div", { className: "alert alert-danger", role: "alert" }, error, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn btn-sm btn-outline-danger ms-3",
      onClick: () => setRefreshKey((previous) => previous + 1),
      type: "button"
    },
    "Retry"
  )), loading && !isSearchMode && /* @__PURE__ */ React.createElement("div", { className: "text-center py-5" }, /* @__PURE__ */ React.createElement("div", { className: "spinner-border text-primary", role: "status" }, /* @__PURE__ */ React.createElement("span", { className: "visually-hidden" }, "Loading...")), /* @__PURE__ */ React.createElement("p", { className: "mt-3 text-secondary" }, "Fetching the latest news...")), !loading && !isSearchMode && featuredArticle && /* @__PURE__ */ React.createElement("section", { "aria-label": "Featured news" }, /* @__PURE__ */ React.createElement(
    FeaturedArticle,
    {
      article: featuredArticle,
      summary: summaries[getArticleKey(featuredArticle)],
      summaryOpen: openSummaryId === getArticleKey(featuredArticle),
      summaryLoading: summaryLoadingId === getArticleKey(featuredArticle),
      summaryError: summaryErrors[getArticleKey(featuredArticle)],
      onSummaryToggle: toggleSummary
    }
  )), isSearchMode && /* @__PURE__ */ React.createElement(React.Fragment, null, !isWaitingForSearch && !searchLoading && featuredArticle && /* @__PURE__ */ React.createElement("section", { "aria-label": "Featured search result" }, /* @__PURE__ */ React.createElement(
    FeaturedArticle,
    {
      article: featuredArticle,
      summary: summaries[getArticleKey(featuredArticle)],
      summaryOpen: openSummaryId === getArticleKey(featuredArticle),
      summaryLoading: summaryLoadingId === getArticleKey(featuredArticle),
      summaryError: summaryErrors[getArticleKey(featuredArticle)],
      onSummaryToggle: toggleSummary
    }
  )), /* @__PURE__ */ React.createElement(
    NewsSection,
    {
      id: "search-results",
      title: "Search Results",
      kicker: "YOUR SEARCH",
      articles: remainingSearchArticles,
      summaries,
      openSummaryId,
      summaryLoadingId,
      summaryErrors,
      onSummaryToggle: toggleSummary
    }
  )), isSearchMode && (isWaitingForSearch || searchLoading) && /* @__PURE__ */ React.createElement("div", { className: "text-center py-4" }, /* @__PURE__ */ React.createElement("div", { className: "spinner-border spinner-border-sm text-primary" }), /* @__PURE__ */ React.createElement("span", { className: "ms-2 text-secondary" }, "Searching news...")), isSearchMode && !isWaitingForSearch && !searchLoading && filteredSearchResults.length === 0 && /* @__PURE__ */ React.createElement("div", { className: "empty-state" }, /* @__PURE__ */ React.createElement("span", null, "\u2315"), /* @__PURE__ */ React.createElement("h3", null, "No stories found"), /* @__PURE__ */ React.createElement("p", null, "Try another search keyword or category.")), !loading && !isSearchMode && /* @__PURE__ */ React.createElement(
    NewsSection,
    {
      id: "national",
      title: "National News",
      kicker: "INDIA",
      articles: remainingNationalArticles,
      summaries,
      openSummaryId,
      summaryLoadingId,
      summaryErrors,
      onSummaryToggle: toggleSummary
    }
  ), !loading && !isSearchMode && /* @__PURE__ */ React.createElement(
    NewsSection,
    {
      id: "international",
      title: "International News",
      kicker: "AROUND THE WORLD",
      articles: remainingInternationalArticles,
      summaries,
      openSummaryId,
      summaryLoadingId,
      summaryErrors,
      onSummaryToggle: toggleSummary
    }
  ), /* @__PURE__ */ React.createElement("footer", { className: "site-footer" }, /* @__PURE__ */ React.createElement(Brand, null), /* @__PURE__ */ React.createElement("span", null, "Your daily dose of what matters."), /* @__PURE__ */ React.createElement("span", null, "\xA9 ", (/* @__PURE__ */ new Date()).getFullYear(), " DailyDigest"))));
}
export default App;
