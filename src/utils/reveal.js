// Observe each item once, including items mounted after an asynchronous load.
let observer
export default {
  mounted(el, { value = 0 }) {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    observer ??= new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        target.classList.remove('reveal-pending')
        if (target.matches(':focus-within')) continue
        target.classList.add('reveal-in')
        target.addEventListener('animationend', () => target.classList.remove('reveal-in'), { once: true })
      }
    })
    el.style.setProperty('--reveal-delay', Math.min(value, 180) + 'ms')
    el.classList.add('reveal-pending')
    observer.observe(el)
  },
  unmounted(el) { observer?.unobserve(el) }
}
