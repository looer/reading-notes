<template>
  <div class="max-w-4xl mx-auto">
    <header class="mb-8 sm:mb-12 text-center">
      <h1 ref="heading" class="text-2xl sm:text-3xl font-bold mb-2 font-serif">
        Favorites
      </h1>
      <p class="opacity-75">
        {{ favoriteList.length }}
        {{ favoriteList.length === 1 ? "note" : "notes" }} saved on this device
      </p>
    </header>

    <div v-if="favoriteList.length" class="space-y-6 sm:space-y-12">
      <AnnotationCard
        v-for="favorite in favoriteList"
        :key="favorite.identifier"
        :annotation="favorite"
        :book="favorite.book"
        show-book />
    </div>
    <div v-else class="text-center opacity-75 py-12">
      <p>No favorites yet.</p>
      <p class="mt-2">Tap the ☆ on a note to save it here.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { favoriteList } = useFavorites()

const heading = ref<HTMLElement>()
useObservePageHeading(heading)
useHead({ title: "Favorites · Reading Notes" })
</script>
