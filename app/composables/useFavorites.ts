import { useLocalStorage } from "@vueuse/core"
import type { Annotation } from "~/utils/parser"

export interface BookRef {
  slug: string
  title: string
  author: string
}

/** A favorite keeps everything needed to show it without fetching its book */
export interface FavoriteNote extends Annotation {
  book: BookRef
  addedAt: string
}

export function useFavorites() {
  // initOnMounted: the server never sees localStorage, so read it after hydration
  const favorites = useLocalStorage<Record<string, FavoriteNote>>(
    "reading-notes:favorites",
    {},
    { initOnMounted: true }
  )

  const isFavorite = (identifier: string) => identifier in favorites.value

  const toggleFavorite = (annotation: Annotation, book: BookRef) => {
    const { [annotation.identifier]: existing, ...rest } = favorites.value
    favorites.value = existing
      ? rest
      : {
          ...favorites.value,
          [annotation.identifier]: {
            ...annotation,
            book: { slug: book.slug, title: book.title, author: book.author },
            addedAt: new Date().toISOString(),
          },
        }
  }

  const favoriteList = computed(() =>
    Object.values(favorites.value).sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    )
  )

  return { favorites, favoriteList, isFavorite, toggleFavorite }
}
