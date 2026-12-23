import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Marks each of the page's sections `is-away` while it is well off the screen, and `style.css` stops its endless
 * animations then. A browser keeps running them for sections nobody sees, and together they took over half of a
 * phone's main thread. The margin wakes a section before it arrives, so none is seen standing still.
 */
export function useRestOffScreen(selector: string) {
  let io: IntersectionObserver | null = null
  onMounted(() => {
    if (!('IntersectionObserver' in window)) return
    io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)), { rootMargin: '30% 0px' })
    document.querySelectorAll(selector).forEach((el) => io!.observe(el))
  })
  onBeforeUnmount(() => io?.disconnect())
}
