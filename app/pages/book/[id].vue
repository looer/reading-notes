<!-- pages/book/[id].vue -->
<template>
  <div v-if="book" class="max-w-4xl mx-auto">
    <!-- Mobile: title and note fill the screen, the note centered in the space left -->
    <div class="flex flex-col min-h-[calc(100svh-4rem)] sm:block sm:min-h-0">
    <header class="mb-6 sm:mb-12 text-center">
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

    <!-- Mobile: one note at a time, swipe left and right -->
    <div
      class="sm:hidden flex items-center justify-between mb-1">
      <button
        class="btn btn-ghost btn-circle"
        :disabled="currentNote === 0"
        aria-label="Previous note"
        @click="showNote(currentNote - 1)">
        <span aria-hidden="true" class="text-xl">‹</span>
      </button>
      <span class="text-sm tabular-nums opacity-60" aria-live="polite">
        {{ currentNote + 1 }} / {{ book.annotations.length }}
      </span>
      <button
        class="btn btn-ghost btn-circle"
        :disabled="currentNote === book.annotations.length - 1"
        aria-label="Next note"
        @click="showNote(currentNote + 1)">
        <span aria-hidden="true" class="text-xl">›</span>
      </button>
    </div>

    <div
      ref="track"
      class="-mx-4 flex grow basis-0 items-center overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:block sm:overflow-visible sm:space-y-12"
      :class="{ 'transition-[min-height] duration-300 motion-reduce:transition-none': animateHeight }"
      :style="trackHeight ? { minHeight: `${trackHeight}px` } : undefined"
      @scroll.passive="onTrackScroll">
      <div
        v-for="annotation in book.annotations"
        :key="annotation.identifier"
        class="w-full shrink-0 snap-start snap-always px-4 pt-2 pb-8 sm:p-0">
        <AnnotationCard
          :annotation="annotation"
          :book="book"
          :highlighted="mounted && route.hash === `#${annotation.identifier}`" />
      </div>
    </div>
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
import { useDebounceFn, useMediaQuery, useResizeObserver } from "@vueuse/core"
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

// Mobile carousel (below the sm breakpoint): one note per slide
const isCarousel = useMediaQuery("(max-width: 639.98px)")
const track = ref<HTMLElement>()
const currentNote = ref(0)

const slideAt = (index: number) =>
  track.value?.children[index] as HTMLElement | undefined

const showNote = (index: number, behavior: ScrollBehavior = "smooth") => {
  if (!track.value || !book.value) return
  const clamped = Math.max(0, Math.min(index, book.value.annotations.length - 1))
  track.value.scrollTo({ left: clamped * track.value.clientWidth, behavior })
}

const onTrackScroll = () => {
  if (!isCarousel.value || !track.value) return
  currentNote.value = Math.round(track.value.scrollLeft / track.value.clientWidth)
  settleAfterSwipe()
}

// After a swipe to another note, go back to the top of the page: the new note starts there
let settledNote = 0
const settleAfterSwipe = useDebounceFn(() => {
  if (currentNote.value === settledNote) return
  settledNote = currentNote.value
  if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" })
}, 150)

// A note taller than the screen makes the track grow; the others stay centered in it
const trackHeight = ref<number>()
const animateHeight = ref(false)
const activeSlide = computed(() =>
  isCarousel.value ? slideAt(currentNote.value) : undefined
)
useResizeObserver(activeSlide, () => {
  trackHeight.value = activeSlide.value?.offsetHeight
})
watch(activeSlide, (slide) => {
  trackHeight.value = slide?.offsetHeight
})

// Show the note in the #hash: on first load and when the hash changes on the same page
const scrollToHash = () => {
  if (!route.hash || !book.value) return
  // ids look like "urn:uuid:…", which is not a valid CSS selector
  const id = decodeURIComponent(route.hash.slice(1))
  nextTick(() => {
    if (isCarousel.value) {
      const index = book.value?.annotations.findIndex((a) => a.identifier === id) ?? -1
      if (index < 0) return
      showNote(index, "instant")
      currentNote.value = index
      window.scrollTo({ top: 0, behavior: "instant" })
    } else {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  })
}
// The server never sees the #hash: highlight only in the browser, after hydration
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
  scrollToHash()
  // Animate the height only after the first measure, not on page load
  setTimeout(() => (animateHeight.value = true), 100)
})
watch(() => route.hash, scrollToHash)

// A new book starts from its first note
watch(
  () => route.params.id,
  () => {
    currentNote.value = 0
    if (!route.hash) showNote(0, "instant")
  }
)
</script>
