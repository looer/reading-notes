<!-- components/BookList.vue -->
<template>
  <nav class="w-full min-w-0 p-4" aria-label="Books">
    <div v-if="pending" class="flex justify-center p-4">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="error" class="p-4 text-error">Failed to load books</div>
    <template v-else>
      <div v-if="variant === 'page'" class="flex items-center justify-between gap-2 mb-3">
        <h2 class="font-serif text-xl font-semibold">
          Library
          <span class="ml-1 font-sans text-sm font-normal opacity-50">
            {{ books?.length }} books
          </span>
        </h2>
        <select
          v-model="sortBy"
          aria-label="Sort books"
          class="select select-ghost select-sm w-auto">
          <option value="annotations">Most notes</option>
          <option value="date">Recently read</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <div class="flex flex-col gap-2 mb-4">
        <label class="input w-full min-w-0">
          <svg
            class="h-[1em] opacity-50 shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            aria-hidden="true">
            <g
              stroke-linejoin="round"
              stroke-linecap="round"
              stroke-width="2.5"
              fill="none"
              stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </g>
          </svg>
          <input
            ref="searchInput"
            v-model="search"
            type="search"
            class="grow min-w-0"
            placeholder="Search books and notes" />
          <template v-if="shortcut">
            <kbd class="kbd kbd-sm hidden lg:inline-flex">⌘</kbd>
            <kbd class="kbd kbd-sm hidden lg:inline-flex">K</kbd>
          </template>
        </label>
        <select
          v-if="variant === 'sidebar'"
          v-model="sortBy"
          aria-label="Sort books"
          class="select w-full">
          <option value="annotations">Most notes</option>
          <option value="date">Recently read</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <ul
        class="grid gap-x-4"
        :class="{ 'sm:grid-cols-2': variant === 'page' }">
        <li v-for="book in sortedBooks" :key="book.fileName" class="min-w-0">
          <NuxtLink
            :to="`/book/${book.slug}`"
            class="flex items-baseline gap-3 rounded-box px-3 py-2.5 transition-colors"
            :class="[
              variant === 'page' ? 'hover:bg-base-100' : 'hover:bg-base-200',
              { 'bg-base-300!': route.params.id === book.slug },
            ]"
            :aria-current="route.params.id === book.slug ? 'page' : undefined">
            <span class="min-w-0 flex-1">
              <span class="block font-serif font-medium leading-snug line-clamp-2">
                {{ book.title }}
              </span>
              <span class="block text-sm opacity-60 truncate mt-0.5">
                {{ book.author }}
              </span>
            </span>
            <span
              class="shrink-0 text-sm tabular-nums opacity-50"
              :title="`${book.annotationCount} notes`">
              {{ book.annotationCount }}
            </span>
          </NuxtLink>
        </li>
      </ul>

      <template v-if="noteQuery">
        <h4 class="mt-6 mb-2 px-1 text-sm font-semibold opacity-60 flex items-center gap-2">
          In your notes
          <span v-if="notesPending" class="loading loading-spinner loading-xs"></span>
          <span v-else class="badge badge-sm">
            {{ notes?.length ?? 0 }}{{ notes?.length === 50 ? "+" : "" }}
          </span>
        </h4>
        <NuxtLink
          v-for="note in notes"
          :key="note.identifier"
          :to="`/book/${note.slug}#${note.identifier}`"
          class="block rounded-box px-3 py-2.5 mb-1 transition-colors"
          :class="variant === 'page' ? 'hover:bg-base-100' : 'hover:bg-base-200'">
          <p class="font-serif text-sm leading-snug [overflow-wrap:anywhere]">
            {{ note.before }}<mark class="marker bg-transparent text-inherit">{{ note.match }}</mark>{{ note.after }}
          </p>
          <p class="text-xs opacity-60 truncate mt-1">{{ note.title }}</p>
        </NuxtLink>
      </template>

      <p
        v-if="!sortedBooks.length && (!noteQuery || (!notesPending && !notes?.length))"
        class="text-center opacity-60 py-6">
        Nothing found for “{{ search }}”
      </p>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { refDebounced, useMagicKeys, whenever } from "@vueuse/core"
import type { NoteMatch } from "~~/server/api/search.get"

const props = withDefaults(
  defineProps<{
    shortcut?: boolean
    /** sidebar: one narrow column; page: wider layout with a two-column grid */
    variant?: "sidebar" | "page"
  }>(),
  { shortcut: true, variant: "sidebar" }
)

const searchInput = ref<HTMLInputElement>()
const drawerOpen = useDrawerOpen()

if (props.shortcut) {
  const { meta_k } = useMagicKeys()
  whenever(meta_k, () => {
    drawerOpen.value = true
    // wait for the drawer to open before focusing the search input
    setTimeout(() => {
      searchInput.value?.focus()
    }, 150)
  })
}

const { pending, data: books, error } = await useBookSummaries()
const { search, sortBy } = useBookListState()
const sortedBooks = useSortedBooks(books)

// Full-text search in the notes, from 3 characters on
const debouncedSearch = refDebounced(search, 250)
const noteQuery = computed(() => {
  const q = debouncedSearch.value.trim()
  return q.length >= 3 ? q : ""
})
const { data: notes, pending: notesPending } = useFetch<NoteMatch[]>(
  "/api/search",
  {
    query: { q: noteQuery },
    server: false,
    lazy: true,
    immediate: !!noteQuery.value,
    watch: [noteQuery],
    default: () => [],
  }
)
const route = useRoute()
</script>
