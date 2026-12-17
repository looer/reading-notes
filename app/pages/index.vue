<!-- pages/index.vue -->
<template>
  <div class="max-w-4xl mx-auto text-center">
    <h1 class="text-3xl sm:text-4xl font-bold mb-4 font-serif">
      <span class="hidden lg:inline">Welcome to Your </span>
      <span class="lg:hidden">My </span>Reading Notes
    </h1>
    <p class="text-xl hidden lg:block">
      Select a book from the sidebar to view your annotations
    </p>
    <div class="mt-4 lg:mt-8 p-4 sm:p-8 bg-base-100 rounded-lg shadow-lg">
      <h2 class="text-2xl font-semibold mb-4 hidden sm:block">Quick Stats</h2>
      <div v-if="books" class="grid grid-cols-2 gap-4">
        <div class="p-4 bg-base-200 rounded-lg">
          <p class="text-3xl font-bold">
            {{ books.length }}
          </p>
          <p class="text-gray-600 dark:text-gray-400">Books with Notes</p>
        </div>
        <div class="p-4 bg-base-200 rounded-lg">
          <p class="text-3xl font-bold">
            {{ totalAnnotations }}
          </p>
          <p class="text-gray-600 dark:text-gray-400">Total Annotations</p>
        </div>
      </div>
    </div>
    <div class="p-4 bg-base-200 rounded-lg">
      <div class="flex gap-4 justify-center flex-wrap">
        <button class="btn btn-primary sm:btn-wide flex-1 sm:flex-none" @click="goToRandomBook">
          Random book
        </button>
        <button class="btn btn-success sm:btn-wide flex-1 sm:flex-none" @click="goToRandomNote">
          Random note
        </button>
      </div>
    </div>

    <NuxtLink to="/favorites" class="btn btn-ghost w-full mt-4 lg:hidden">
      ★ Favorites
    </NuxtLink>

    <!-- On mobile the home page is the book list -->
    <BookList class="lg:hidden text-left px-0" :shortcut="false" />
  </div>
</template>

<script setup lang="ts">
const { data: books } = await useBookSummaries()
const { goToRandomBook, goToRandomNote } = useRandomNavigation()

const totalAnnotations = computed(
  () =>
    books.value?.reduce((total, book) => total + book.annotationCount, 0) ?? 0
)
</script>
