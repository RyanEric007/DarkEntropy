// Run the portrait scan only while it is on screen.
const portrait = document.querySelector('figure');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    portrait.classList.toggle('sleep', !entry.isIntersecting);
  }).observe(portrait);
}
