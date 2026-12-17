<!-- components/BookList.vue -->
<template>
  <nav class="menu w-full min-w-0 p-4">
    <div v-if="pending" class="flex justify-center p-4">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="error" class="p-4 text-error">Failed to load books</div>
    <template v-else>
      <div class="flex flex-col gap-2">
        <div class="flex gap-2">
          <label class="input">
            <svg
              class="h-[1em] opacity-50"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <g
                stroke-linejoin="round"
                stroke-linecap="round"
                stroke-width="2.5"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </g>
            </svg>
            <input
              type="search"
              class="grow"
              placeholder="Search books and notes"
              v-model="search"
              ref="searchInput"
            />
            <template v-if="shortcut">
              <kbd class="kbd kbd-sm hidden lg:inline-flex">⌘</kbd>
              <kbd class="kbd kbd-sm hidden lg:inline-flex">K</kbd>
            </template>
          </label>
        </div>
        <div class="flex gap-2 mb-3">
          <fieldset class="fieldset w-full">
            <select v-model="sortBy" aria-label="Sort books" class="select select-bordered">
              <option value="annotations">Sort by annotations</option>
              <option value="title">Sort by title</option>
              <option value="author">Sort by author</option>
              <option value="date">Sort by date</option>
            </select>
          </fieldset>
        </div>
      </div>

      <NuxtLink
        v-for="book in sortedBooks"
        :key="book.fileName"
        :to="`/book/${book.slug}`"
        class="card card-sm mb-2 w-full hover:bg-base-200 transition-all"
        :class="{ 'bg-base-200': route.params.id === book.slug }"
      >
        <div class="card-body">
          <h3 class="card-title text-base">{{ book.title }}</h3>
          <p class="text-sm opacity-75">{{ book.author }}</p>
          <p class="text-xs badge badge-outline">
            {{ book.annotationCount }} annotations
          </p>
        </div>
      </NuxtLink>

      <template v-if="noteQuery">
        <h4 class="menu-title px-0 mt-4 flex items-center gap-2">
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
          class="card card-sm mb-2 w-full hover:bg-base-200 transition-all">
          <div class="card-body min-w-0">
            <p class="font-serif text-sm leading-snug [overflow-wrap:anywhere]">
              {{ note.before }}<mark class="bg-warning/40 text-inherit rounded-sm">{{ note.match }}</mark>{{ note.after }}
            </p>
            <p class="text-xs opacity-60 truncate">{{ note.title }}</p>
          </div>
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

const props = withDefaults(defineProps<{ shortcut?: boolean }>(), {
  shortcut: true,
})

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
