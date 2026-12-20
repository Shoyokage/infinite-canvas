// Load the owner's GoatCounter tag once per top-level entry. The site preloads
// room.html in an iframe, and project changes use hashes on the same page.
;(() => {
  if (window !== window.top || location.origin !== 'https://shoyokage.github.io') return
  if (!location.pathname.startsWith('/infinite-canvas/')) return
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return

  const tag = document.createElement('script')
  tag.dataset.goatcounter = 'https://shoyokage.goatcounter.com/count'
  tag.dataset.goatcounterSettings = JSON.stringify({
    path: '/infinite-canvas/', title: 'Infinite Canvas', no_events: true, referrer: ''
  })
  tag.async = true
  tag.src = 'https://gc.zgo.at/count.js'
  tag.referrerPolicy = 'no-referrer'
  document.head.append(tag)
})()
