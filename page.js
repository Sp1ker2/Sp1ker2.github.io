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

const root = document.documentElement
const theme = document.getElementById('theme')
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
const showTheme = () => theme.setAttribute('aria-checked', isDark())
showTheme()
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', showTheme)
theme.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark'
  showTheme()
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme)
  } catch {} // not remembered, nothing else breaks
})

// Every project opens inside of this page, with its guide at the side. The address is #/name.
const viewer = document.getElementById('viewer')
const frame = viewer.querySelector('.frame')
const guide = document.getElementById('guide')
const tips = document.getElementById('tips')
const tabs = viewer.querySelector('nav')
const cards = new Map([...document.querySelectorAll('.board [data-open]')].map((a) => [a.dataset.open, a]))
for (const [id, card] of cards) {
  const tab = document.createElement('a')
  tab.href = `#/${id}`
  tab.textContent = card.querySelector('b').textContent
  tab.className = id
  tabs.append(tab)
}
const wide = matchMedia('(min-width: 1100px)')
const showGuide = (yes) => {
  viewer.classList.toggle('guided', yes)
  tips.setAttribute('aria-expanded', yes)
}
let now = '' // the project that is open
let next = '' // and the one that will be, when the pictures have moved

function show(id) {
  const card = cards.get(id)
  const name = card.querySelector('b').textContent
  viewer.className = id
  showGuide(wide.matches)
  frame.querySelector('iframe')?.remove() // the old site stops working at once
  frame.classList.remove('ready')
  frame.querySelector('img').src = card.querySelector('img').src
  const site = document.createElement('iframe')
  site.title = name
  site.allow = 'geolocation; clipboard-write; fullscreen; screen-wake-lock; accelerometer; gyroscope; magnetometer'
  site.addEventListener('load', () => frame.classList.add('ready'))
  site.src = card.getAttribute('href')
  frame.append(site)
  document.getElementById('alone').href = site.src
  guide.querySelector('h2').textContent = name
  guide.querySelector('.code').href = `https://github.com/Sp1ker2/${id}`
  guide.querySelector('ol').replaceChildren(...[...document.querySelectorAll(`[data-guide="${id}"] li`)].map((li) => {
    const [item, label, box] = ['li', 'label', 'input'].map((t) => document.createElement(t))
    box.type = 'checkbox'
    label.append(box, li.textContent)
    item.append(label)
    return item
  }))
  for (const tab of tabs.children) {
    const here = tab.className === id
    here ? tab.setAttribute('aria-current', 'page') : tab.removeAttribute('aria-current')
    if (here) requestAnimationFrame(() => tab.scrollIntoView({ inline: 'center', block: 'nearest' }))
  }
}

function route() {
  const id = /^#\/(\w+)$/.exec(location.hash)?.[1] ?? ''
  if (id === next) return
  next = id
  const picture = cards.get(id || now)?.querySelector('img')
  const change = () => {
    const opening = !now
    now = cards.has(id) ? id : ''
    root.classList.toggle('viewing', !!now)
    if (now) {
      show(id)
      if (opening) viewer.showModal()
    } else {
      frame.querySelector('iframe')?.remove()
      viewer.close()
    }
  }
  // The picture of the project grows into its window, and back.
  if (!document.startViewTransition || (now && id) || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  if (id) picture?.classList.add('flying')
  const flight = document.startViewTransition(() => {
    picture?.classList.toggle('flying', !id)
    change()
  })
  flight.ready.catch(() => {}) // skipped when somebody is in a hurry
  flight.finished.finally(() => picture?.classList.remove('flying'))
}
addEventListener('hashchange', route)
route()

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-open]')
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return // a new tab, as usual
  e.preventDefault()
  location.hash = `/${link.dataset.open}`
})
const leave = () => {
  const y = scrollY
  history.pushState(null, '', location.pathname)
  route()
  scrollTo({ top: y, behavior: 'instant' })
}
document.getElementById('close').addEventListener('click', leave)
viewer.addEventListener('cancel', (e) => {
  e.preventDefault()
  leave()
})
addEventListener('popstate', route)
tips.addEventListener('click', () => showGuide(!viewer.classList.contains('guided')))
