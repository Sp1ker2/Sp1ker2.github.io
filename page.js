// The word falls to pieces and repairs itself: that is what the projects are about.
const word = document.getElementById('break')
const letters = [...word.children]
letters.forEach((s, i) => s.style.setProperty('--i', i))
let timer = 0
word.addEventListener('click', () => {
  clearTimeout(timer)
  for (const s of letters) s.style.transform = `translate(${(Math.random() - 0.5) * 1.6}em, ${0.3 + Math.random() * 1.1}em) rotate(${(Math.random() - 0.5) * 260}deg)`
  timer = setTimeout(() => letters.forEach((s, i) => setTimeout(() => (s.style.transform = ''), i * 90)), 900)
})
