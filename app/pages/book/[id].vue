<!-- pages/book/[id].vue -->
<template>
  <div v-if="book" class="max-w-4xl mx-auto">
    <header class="mb-8 sm:mb-12 text-center">
      <h1 ref="heading" class="text-2xl sm:text-3xl font-bold mb-2 font-serif text-balance">
        {{ book.title }}
      </h1>
      <p class="text-lg sm:text-xl opacity-75">by {{ book.author }}</p>
      <p v-if="lastNote" class="text-sm opacity-60 mt-3">
        {{ book.annotations.length }}
        {{ book.annotations.length === 1 ? "note" : "notes" }}, the last on
        <NuxtTime
          :datetime="lastNote.date"
          locale="en-GB"
          day="numeric"
          month="short"
          year="numeric" />
      </p>
    </header>

    <div class="space-y-6 sm:space-y-12">
      <AnnotationCard
        v-for="annotation in book.annotations"
        :key="annotation.identifier"
        :annotation="annotation"
        :book="book"
        :highlighted="mounted && route.hash === `#${annotation.identifier}`" />
    </div>

    <div class="flex justify-center mt-12 sm:mt-20">
      <button class="btn btn-success" @click="goToRandomNote">
        Another random note
      </button>
    </div>

    <nav
      v-if="previousBook || nextBook"
      class="grid grid-cols-2 gap-4 mt-8 mb-8"
      aria-label="Other books">
      <NuxtLink
        v-if="previousBook"
        :to="`/book/${previousBook.slug}`"
        class="card bg-base-100 hover:bg-base-300 transition-colors">
        <div class="card-body p-4">
          <span class="text-xs uppercase opacity-60">← Previous</span>
          <span class="font-serif font-bold line-clamp-2">
            {{ previousBook.title }}
          </span>
          <span class="text-sm opacity-75 truncate">
            {{ previousBook.author }}
          </span>
        </div>
      </NuxtLink>
      <div v-else></div>
      <NuxtLink
        v-if="nextBook"
        :to="`/book/${nextBook.slug}`"
        class="card bg-base-100 hover:bg-base-300 transition-colors text-right">
        <div class="card-body p-4">
          <span class="text-xs uppercase opacity-60">Next →</span>
          <span class="font-serif font-bold line-clamp-2">
            {{ nextBook.title }}
          </span>
          <span class="text-sm opacity-75 truncate">
            {{ nextBook.author }}
          </span>
        </div>
      </NuxtLink>
    </nav>
  </div>
  <div v-else-if="isPending" class="flex justify-center items-center h-64">
    <span class="loading loading-spinner loading-lg"></span>
  </div>
  <div v-else class="alert alert-error">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="stroke-current shrink-0 h-6 w-6"
      fill="none"
      viewBox="0 0 24 24">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <span>Book not found</span>
  </div>
</template>

<script setup lang="ts">
import type { Book } from "~/utils/parser"

const route = useRoute()
const { data: book, pending: isPending } = await useFetch<Book>(
  () => `/api/books/${route.params.id}`
)

// Previous/next follow the order (and search) currently set in the book list
const { data: books } = await useBookSummaries()
const sortedBooks = useSortedBooks(books)
const currentIndex = computed(() =>
  sortedBooks.value.findIndex((b) => b.slug === route.params.id)
)
const previousBook = computed(() =>
  currentIndex.value > 0 ? sortedBooks.value[currentIndex.value - 1] : undefined
)
const nextBook = computed(() =>
  currentIndex.value >= 0
    ? sortedBooks.value[currentIndex.value + 1]
    : undefined
)

const { goToRandomNote } = useRandomNavigation()

const lastNote = computed(() => book.value?.annotations.at(-1))

const heading = ref<HTMLElement>()
useObservePageHeading(heading)

// Center the highlighted note: on first load and when the hash changes on the same page
const scrollToHash = () => {
  if (!route.hash) return
  nextTick(() => {
    // ids look like "urn:uuid:…", which is not a valid CSS selector
    const element = document.getElementById(
      decodeURIComponent(route.hash.slice(1))
    )
    element?.scrollIntoView({ behavior: "smooth", block: "center" })
  })
}
// The server never sees the #hash: highlight only in the browser, after hydration
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
  scrollToHash()
})
watch(() => route.hash, scrollToHash)
</script>
