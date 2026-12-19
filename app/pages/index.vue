<!-- pages/index.vue -->
<template>
  <div class="max-w-2xl mx-auto lg:pt-16">
    <!-- One passage from the library, highlighted like on the Kobo -->
    <section
      v-if="passage"
      class="pt-4 pb-10 sm:pt-10 sm:pb-14"
      aria-label="A passage from your notes">
      <blockquote
        class="font-serif leading-[1.65] text-pretty transition-opacity duration-300"
        :class="[passageSize, { 'opacity-40': loading }]">
        <span :key="passage.annotation.identifier" class="marker marker-draw">{{
          passage.annotation.text
        }}</span>
      </blockquote>
      <p class="mt-5 opacity-75">
        <NuxtLink
          :to="`/book/${passage.book.slug}#${passage.annotation.identifier}`"
          class="font-serif italic link link-hover">
          {{ passage.book.title }}
        </NuxtLink>
        <span class="text-sm">, {{ passage.book.author }}</span>
      </p>
      <div class="mt-6 -ml-3 flex flex-wrap gap-1">
        <button class="btn btn-ghost btn-sm" :disabled="loading" @click="anotherPassage">
          Another passage
        </button>
        <button class="btn btn-ghost btn-sm" @click="goToRandomBook">
          Open a random book
        </button>
      </div>
      <p v-if="failed" class="mt-2 text-sm text-error" role="status">
        Couldn't load another passage. Check your connection and try again.
      </p>
      <p v-if="books" class="hidden lg:block mt-16 text-sm opacity-50">
        {{ formatNumber(totalAnnotations) }} notes from
        {{ formatNumber(books.length) }} books. Pick one from the sidebar.
      </p>
    </section>

    <!-- On mobile and tablet the home page is the book list -->
    <BookList class="lg:hidden p-0!" variant="page" :shortcut="false" />
  </div>
</template>

<script setup lang="ts">
import type { Annotation, Book } from "~/utils/parser"
import type { BookRef } from "~/composables/useFavorites"

const { data: books } = await useBookSummaries()
const { goToRandomBook } = useRandomNavigation()

// The first passage is picked on the server, so the first paint already shows it
const { data: passage } = await useFetch<{ book: BookRef; annotation: Annotation }>(
  "/api/random-note",
  { key: "home-passage" }
)

// The next ones are picked here, from the book data the service worker keeps:
// this works offline too
const loading = ref(false)
const failed = ref(false)

const pickBook = () => {
  const withNotes = books.value?.filter((book) => book.annotationCount > 0) ?? []
  // Weighted by number of notes, so every note has the same chance
  const total = withNotes.reduce((sum, book) => sum + book.annotationCount, 0)
  let r = Math.random() * total
  return withNotes.find((book) => (r -= book.annotationCount) < 0) ?? withNotes.at(-1)
}

const anotherPassage = async () => {
  loading.value = true
  failed.value = false
  try {
    const summary = pickBook()
    if (!summary) throw new Error("No books")
    const book = await $fetch<Book>(`/api/books/${summary.slug}`)
    const current = passage.value?.annotation.identifier
    const passages = book.annotations.filter(
      (a) => isPassage(a.text) && a.identifier !== current
    )
    const pool = passages.length ? passages : book.annotations
    const annotation = pool[Math.floor(Math.random() * pool.length)]
    if (!annotation) throw new Error("No notes")
    passage.value = {
      book: { slug: book.slug, title: book.title, author: book.author },
      annotation: { ...annotation, text: annotation.text.trim() },
    }
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

// Long passages get a smaller size so they still fit the first screen
const passageSize = computed(() => {
  const length = passage.value?.annotation.text.length ?? 0
  if (length > 260) return "text-xl sm:text-2xl"
  if (length > 140) return "text-[1.375rem] sm:text-[1.75rem]"
  return "text-2xl sm:text-[2rem]"
})

const formatNumber = (n: number) => n.toLocaleString("en-GB")

const totalAnnotations = computed(
  () =>
    books.value?.reduce((total, book) => total + book.annotationCount, 0) ?? 0
)
</script>
