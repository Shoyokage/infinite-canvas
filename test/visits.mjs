import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// No external requests during the test. Exercise the same script as the live site.
const script = readFileSync('src/visits.js', 'utf8')
for (const file of ['index.html', 'room.html']) {
  const html = readFileSync('docs/' + file, 'utf8')
  assert.equal(html.split('<script>' + script + '</script>').length, 2)
  assert.equal(html.split('goatcounter.com/count').length, 2)
  assert(!html.includes('goatcounter.com/counter/'))
}
function open({embedded = false, navigator = {}, url = 'https://shoyokage.github.io/infinite-canvas/?test=1#room/phone'} = {}) {
  const tags = []
  const window = new EventTarget()
  window.top = embedded ? {} : window
  const document = {
    createElement: type => ({type, dataset: {}}),
    head: {append: element => tags.push(element)}
  }
  runInNewContext(script, {document, window, location: new URL(url), navigator})
  window.dispatchEvent(new Event('hashchange'))
  window.dispatchEvent(new Event('popstate'))
  return tags
}
for (const options of [
  {embedded: true}, {url: 'file:///infinite-canvas/index.html'},
  {url: 'https://example.org/infinite-canvas/'}, {url: 'https://shoyokage.github.io/other/'},
  {url: 'http://127.0.0.1:4173/infinite-canvas/'},
  {navigator: {globalPrivacyControl: true}}, {navigator: {doNotTrack: '1'}}
]) assert.deepEqual(open(options), [])
for (const options of [{}, {url:'https://shoyokage.github.io/infinite-canvas/room.html'}]) {
  const tags = open(options)
  assert.equal(tags.length, 1)
  const [tag] = tags
  assert.equal(tag.type, 'script')
  assert.equal(tag.async, true)
  assert.equal(tag.src, 'https://gc.zgo.at/count.js')
  assert.equal(tag.dataset.goatcounter, 'https://shoyokage.goatcounter.com/count')
  assert.deepEqual(JSON.parse(tag.dataset.goatcounterSettings), {
    path: '/infinite-canvas/', title:'Infinite Canvas', no_events: true, referrer: ''
  })
}
console.log('Visitor tag passed · hosted top-level only · no public counter')
