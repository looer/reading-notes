<template>
  <div class="min-h-screen bg-base-200">
    <div class="drawer lg:drawer-open">
      <input
        id="sidebar-drawer"
        v-model="drawerOpen"
        type="checkbox"
        class="drawer-toggle" />

      <!-- Drawer content -->
      <div class="drawer-content">
        <!-- Page content -->
        <div class="flex flex-col">
          <div
            class="sticky top-0 z-10 flex items-center gap-2 px-2 py-2 sm:px-4 bg-base-200/90 backdrop-blur border-b transition-[border-color,box-shadow] lg:static lg:bg-transparent lg:backdrop-blur-none lg:border-transparent lg:shadow-none"
            :class="scrolled ? 'border-base-content/10 shadow-sm' : 'border-transparent'">
            <button
              v-if="route.path !== '/'"
              class="btn btn-ghost btn-sm gap-1 px-2 lg:hidden"
              aria-label="Back to all books"
              @click="backToBooks">
              <span aria-hidden="true" class="text-lg">←</span>
              Books
            </button>
            <button
              v-if="pageTitle"
              class="flex-1 min-w-0 truncate text-center font-serif font-bold transition-opacity lg:hidden"
              :class="headingVisible ? 'opacity-0 pointer-events-none' : 'opacity-100'"
              :aria-hidden="headingVisible"
              :tabindex="headingVisible ? -1 : 0"
              @click="scrollToTop">
              {{ pageTitle }}
            </button>
            <NuxtLink
              v-if="route.path === '/'"
              to="/"
              class="font-serif text-lg font-semibold px-2 lg:hidden">
              Reading Notes
            </NuxtLink>
            <div class="flex-1 hidden lg:block"></div>
            <div class="flex items-center gap-1 ml-auto">
              <NuxtLink
                v-if="route.path !== '/favorites'"
                to="/favorites"
                class="btn btn-ghost btn-sm btn-square lg:hidden"
                aria-label="Favorites">
                <IconsStarFavorite class="size-5" />
              </NuxtLink>
              <label
                class="btn btn-ghost btn-sm btn-square swap swap-rotate"
                aria-label="Toggle dark theme">
                <input
                  type="checkbox"
                  :checked="isDark"
                  @change="toggleTheme" />
                <IconsSun />
                <IconsMoon />
              </label>
            </div>
          </div>

          <main class="flex-1 px-4 pt-2 pb-8 sm:px-8 sm:pt-4">
            <NuxtPage />
          </main>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="drawer-side">
        <label for="sidebar-drawer" class="drawer-overlay"></label>
        <aside class="w-80 min-h-screen bg-base-100">
          <div class="p-4 border-b border-base-300 flex items-center justify-between gap-2">
            <h1 class="font-serif text-lg font-bold whitespace-nowrap">
              <NuxtLink to="/" class="link link-hover">
                My Reading Notes
              </NuxtLink>
            </h1>
            <NuxtLink
              to="/favorites"
              class="btn btn-ghost btn-sm"
              active-class="btn-active">
              ★ Favorites
            </NuxtLink>
          </div>
          <div class="overflow-y-auto h-[calc(100vh-4rem)]">
            <BookList />
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useWindowScroll } from "@vueuse/core"

const route = useRoute()
const router = useRouter()
const drawerOpen = useDrawerOpen()
const { data: books } = await useBookSummaries()

const currentBook = computed(() =>
  route.name === "book-id"
    ? books.value?.find((book) => book.slug === route.params.id)
    : undefined
)

const pageTitle = computed(
  () =>
    currentBook.value?.title ??
    (route.path === "/favorites" ? "Favorites" : undefined)
)

// Close the mobile sidebar as soon as the user picks a page
watch(
  () => route.path,
  () => {
    drawerOpen.value = false
  }
)

// Go back to the list where the user left it (scroll position included)
const backToBooks = () => {
  if (window.history.state?.back === "/") {
    router.back()
  } else {
    router.push("/")
  }
}

// Theme: saved in a cookie so the server renders the right one (no flash).
// Without a choice, the system preference decides (daisyUI --prefersdark).
const theme = useCookie<"retro" | "inkwell" | "halloween" | null>("theme", {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax",
  default: () => null,
})
// "halloween" was the previous dark theme
if (theme.value === "halloween") theme.value = "inkwell"
useHead({ htmlAttrs: { "data-theme": () => theme.value ?? undefined } })

const systemDark = ref(false)
onMounted(() => {
  systemDark.value = window.matchMedia("(prefers-color-scheme: dark)").matches
})
const isDark = computed(() =>
  theme.value ? theme.value === "inkwell" : systemDark.value
)
const toggleTheme = () => {
  theme.value = isDark.value ? "retro" : "inkwell"
}

const headingVisible = usePageHeadingVisible()
const { y } = useWindowScroll()
const scrolled = computed(() => y.value > 4)

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" })
</script>
