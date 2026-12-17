import type { Book, BookSummary } from "~/utils/parser"

export type SortBy = "annotations" | "title" | "author" | "date"

/** Lightweight list of all books (no annotation text), shared across the app */
export function useBookSummaries() {
  return useFetch<BookSummary[]>("/api/books", {
    key: "book-summaries",
    // Several components ask for the list: fetch it once per page load, then reuse it
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

/** Search and sort state, shared by the sidebar, the mobile home and prev/next links */
export function useBookListState() {
  const search = useState("book-search", () => "")
  const sortBy = useState<SortBy>("book-sort", () => "annotations")
  return { search, sortBy }
}

export function useSortedBooks(books: Ref<BookSummary[] | null | undefined>) {
  const { search, sortBy } = useBookListState()

  return computed(() => {
    const query = search.value.toLowerCase()
    const filtered = (books.value ?? []).filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
    )

    return filtered.sort((a, b) => {
      switch (sortBy.value) {
        case "title":
          return a.title.localeCompare(b.title)
        case "author":
          return a.author.localeCompare(b.author)
        case "date":
          return (
            new Date(b.lastAnnotationDate ?? 0).getTime() -
            new Date(a.lastAnnotationDate ?? 0).getTime()
          )
        default:
          return b.annotationCount - a.annotationCount
      }
    })
  })
}

/** Open state of the mobile sidebar drawer */
export function useDrawerOpen() {
  return useState("drawer-open", () => false)
}

/** Navigation to a random book or a random note, across all books */
export function useRandomNavigation() {
  const router = useRouter()
  const { data: books } = useNuxtData<BookSummary[]>("book-summaries")

  const pickRandomBook = () => {
    const withNotes = books.value?.filter((book) => book.annotationCount > 0) ?? []
    return withNotes[Math.floor(Math.random() * withNotes.length)]
  }

  const goToRandomBook = () => {
    const book = pickRandomBook()
    if (book) router.push(`/book/${book.slug}`)
  }

  const goToRandomNote = async () => {
    const summary = pickRandomBook()
    if (!summary) return
    const book = await $fetch<Book>(`/api/books/${summary.slug}`)
    const note = book.annotations[Math.floor(Math.random() * book.annotations.length)]
    if (note) router.push(`/book/${book.slug}#${note.identifier}`)
  }

  return { goToRandomBook, goToRandomNote }
}
