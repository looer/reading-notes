import { useIntersectionObserver } from "@vueuse/core"

/** Whether the page's own heading is on screen (then the top bar hides its title) */
export function usePageHeadingVisible() {
  return useState("page-heading-visible", () => true)
}

/** Call from a page with a big heading: the top bar shows the title once it scrolls away */
export function useObservePageHeading(heading: Ref<HTMLElement | null | undefined>) {
  const visible = usePageHeadingVisible()
  useIntersectionObserver(
    heading,
    ([entry]) => {
      if (entry) visible.value = entry.isIntersecting
    },
    // the sticky top bar covers the first ~56px
    { rootMargin: "-56px 0px 0px 0px" }
  )
  onBeforeUnmount(() => {
    visible.value = true
  })
}
