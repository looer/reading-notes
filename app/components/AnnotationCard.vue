<template>
  <div
    :id="annotation.identifier"
    class="card bg-base-100 shadow-xl hover:shadow-2xl transition-all group scroll-mt-20"
    :class="{ 'ring-2 ring-primary': highlighted }">
    <div class="card-body p-5 sm:p-8">
      <NuxtLink
        v-if="showBook"
        :to="`/book/${book.slug}#${annotation.identifier}`"
        class="link link-hover text-sm opacity-75 mb-2">
        {{ book.title }} — {{ book.author }}
      </NuxtLink>

      <blockquote class="text-xl sm:text-2xl font-serif leading-relaxed">
        <IconsQuote class="w-6 h-6 sm:w-8 sm:h-8 opacity-50 sm:m-6" />
        <p class="mx-auto py-4 sm:py-6 sm:px-12 whitespace-pre-line text-pretty">
          {{ annotation.text }}
        </p>
        <IconsQuote
          class="w-6 h-6 sm:w-8 sm:h-8 opacity-50 ml-auto sm:mr-6 sm:mb-6 rotate-180" />
      </blockquote>

      <div class="card-actions justify-between items-center">
        <NuxtTime
          :datetime="annotation.date"
          locale="it-IT"
          day="numeric"
          month="short"
          year="numeric"
          class="opacity-50 sm:pl-12 text-sm" />

        <div class="flex">
          <button
            class="btn btn-ghost btn-square opacity-50 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
            @click="copyAnnotation">
            <div class="tooltip" :data-tip="copied ? 'Copied!' : 'Copy'">
              <span class="sr-only">Copy</span>
              <IconsCopy class="w-6 h-6" />
            </div>
          </button>
          <button
            class="btn btn-ghost btn-square opacity-50 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
            @click="tweetAnnotation">
            <div class="tooltip" data-tip="Tweet">
              <span class="sr-only">Tweet</span>
              <IconsXLogo class="w-6 h-6" />
            </div>
          </button>
          <button
            class="btn btn-ghost btn-square transition-opacity"
            :class="
              favorite
                ? 'text-warning'
                : 'opacity-50 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
            "
            :aria-pressed="favorite"
            @click="toggleFavorite(annotation, book)">
            <div
              class="tooltip"
              :data-tip="favorite ? 'Remove from favorites' : 'Add to favorites'">
              <span class="sr-only">
                {{ favorite ? "Remove from favorites" : "Add to favorites" }}
              </span>
              <IconsStar v-if="favorite" class="w-6 h-6" />
              <IconsStarFavorite v-else class="w-6 h-6" />
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Annotation } from "~/utils/parser"
import type { BookRef } from "~/composables/useFavorites"

const props = defineProps<{
  annotation: Annotation
  book: BookRef
  highlighted?: boolean
  showBook?: boolean
}>()

const { isFavorite, toggleFavorite } = useFavorites()
const favorite = computed(() => isFavorite(props.annotation.identifier))

const formatted = computed(
  () => `${props.annotation.text}\n\n- ${props.book.author}, ${props.book.title}`
)

const copied = ref(false)
const copyAnnotation = async () => {
  await navigator.clipboard.writeText(formatted.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}

const tweetAnnotation = () => {
  const url = new URL("https://twitter.com/intent/tweet")
  url.searchParams.set("text", formatted.value)
  window.open(url.toString(), "_blank")
}
</script>
