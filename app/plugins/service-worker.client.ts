// Registers the offline service worker (production only: in dev it would get in the way of hot reload)
declare global {
  interface Window {
    __offlineRedirect?: string
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  // Offline, the service worker answers unknown pages with the home page plus the real target
  const target = window.__offlineRedirect
  if (target && target !== "/") {
    nuxtApp.hook("app:mounted", () => {
      navigateTo(target, { replace: true })
    })
  }

  if (import.meta.dev || !("serviceWorker" in navigator)) return
  const register = () =>
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("Service worker registration failed", error)
    })
  if (document.readyState === "complete") register()
  else window.addEventListener("load", register, { once: true })
})
