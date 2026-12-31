import { ExercisePlayer } from './player'

type Entry = { id: string; name: string; muscles: { name: string; share: number }[] }
type Ex = { key: string; name: string; plan: string; reps: number[]; words: string }
type Row = { r: string; w: string }

const x = (n: number, r: number) => Array<number>(n).fill(r)
const e = (key: string, name: string, reps: number[], words: string, note = ''): Ex => ({
  key, name, reps, words,
  plan: reps.length ? reps.join('، ') : note || 'العدد مو محدد بالجدول',
})

const days: { title: string; list: Ex[] }[] = [
  { title: 'اليوم الأول', list: [
    e('1a', 'بنچ عالي جهاز', [10, 10, 8, 8], 'incline press'),
    e('1b', 'بنچ مستوي لايف فتنس', x(4, 8), 'chest press'),
    e('1c', 'تفتيح دمبلص عالي', x(4, 10), 'incline fly'),
    e('1d', 'بنچ أسفل وسط', [10, 8, 6, 6], 'decline press'),
    e('1e', 'كيرل بكرة وسط', x(4, 8), 'cable curl'),
    e('1f', 'كيرل Z ضيق لاري', x(4, 8), 'preacher curl'),
    e('1g', 'كيرل دمبلص متتالي جالس', x(4, 8), 'seated curl'),
    e('1h', 'ساعد', [], 'wrist curl'),
  ] },
  { title: 'اليوم الثاني', list: [
    e('2a', 'سحب بكرة أمامي عريض', [12, 10, 10, 8], 'pulldown'),
    e('2b', 'سحب همر مقلوب من الأعلى مفرد', x(4, 10), 'row'),
    e('2c', 'سحب سيتد وسط عالي', x(4, 8), 'seated row'),
    e('2d', 'سحب T متوازي', x(4, 8), 't bar row'),
    e('2e', 'باك أب', x(4, 12), 'back extension'),
    e('2f', 'ترابيس بكرة حبل', [10, 10, 8, 8], 'shrug'),
    e('2g', 'ترابيس Z ضيق نايم', x(4, 8), 'lying'),
    e('2h', 'ترابيس دمبلص باليدين', x(3, 10), 'dumbbell shrug'),
    e('2i', 'معدة', [], 'crunch'),
  ] },
  { title: 'اليوم الثالث', list: [
    e('3a', 'رجل أمامي', [10, 10, 8, 8], 'leg extension'),
    e('3b', 'دفع ماكنة عريض وضيق', x(4, 8), 'leg press'),
    e('3c', 'رجل خلفي نايم', x(4, 10), 'leg curl'),
    e('3d', 'نشر دمبلص أمامي مقلوب', [10, 10, 8, 8], 'front raise'),
    e('3e', 'نشر جانبي جهاز', x(4, 10), 'lateral raise'),
    e('3f', 'فتح عكسي جهاز', x(4, 10), 'reverse fly'),
    e('3g', 'سحب بار وسط للصدر', x(4, 8), 'upright row'),
    e('3h', 'كالف', [], 'calf raise'),
  ] },
]

// التخزين على الموبايل
const read = <T>(k: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem('gym:' + k) ?? '') as T } catch { return fallback }
}
const write = (k: string, v: unknown) => {
  try { localStorage.setItem('gym:' + k, JSON.stringify(v)) } catch { alert('ما انحفظ: ذاكرة المتصفح ما متاحة') }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  n.textContent = text
  n.className = cls
  return n
}
const button = (text: string, run: () => void, cls = '') => {
  const b = el('button', text, cls)
  b.onclick = run
  return b
}

document.documentElement.lang = 'ar'
document.documentElement.dir = 'rtl'
const style = el('style', `
*{box-sizing:border-box}
html,body{margin:0;height:auto;overflow:auto!important;background:#eef0ee;color:#17201c;font:16px/1.6 system-ui,sans-serif;display:block}
nav{position:sticky;top:0;z-index:2;display:flex;gap:4px;padding:8px;background:#17201c}
nav button{flex:1;background:none;color:#fff;border:0}
nav button.on{background:#f2b705;color:#17201c}
main{max-width:560px;margin:auto;padding:0 14px 40px}
section{padding:14px 0;border-bottom:2px solid #c9cfcb}
h2{margin:0;font-size:1.15rem}
p{margin:2px 0 8px;color:#4d5a54}
button,input{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #9aa59f;background:#fff;color:#17201c}
.row{display:flex;gap:8px;align-items:center;margin:6px 0}
.row input{width:0;flex:1;text-align:center}
canvas{display:block;width:100%;height:320px;touch-action:none;margin:8px 0;background:#fff}
ul{list-style:none;padding:0;max-height:220px;overflow:auto}
li button{width:100%;margin:2px 0;direction:ltr}
`)
document.head.append(style)

const nav = el('nav')
const main = el('main')
document.body.replaceChildren(nav, main)

const data = new URL('data', document.baseURI).href
const canvas = el('canvas')
let player: ExercisePlayer | undefined
let catalog: Entry[] = []

async function show(entry: Entry, box: HTMLElement) {
  box.prepend(canvas)
  try {
    player ??= new ExercisePlayer(canvas, { data })
    await player.load(entry.id, 'male', entry.muscles.map((m) => m.share))
  } catch {
    alert('ما تحمّلت الحركة. تأكد من الإنترنت وحاول مرة ثانية.')
  }
}

function motion(ex: Ex): HTMLElement {
  const box = el('div')
  const draw = () => {
    box.replaceChildren()
    const saved = catalog.find((c) => c.id === read<string>('map:' + ex.key, ''))
    if (saved) box.append(button('شوف الحركة', () => void show(saved, box)), ' ')
    box.append(button(saved ? 'غيّر الحركة' : 'اختار الحركة', pick))
  }
  const pick = () => {
    const search = el('input')
    search.value = ex.words
    search.dir = 'ltr'
    const results = el('ul')
    const filter = () => {
      const words = search.value.toLowerCase().split(/\s+/)
      const found = catalog.filter((c) => words.every((w) => c.name.toLowerCase().includes(w)))
      results.replaceChildren(...found.slice(0, 40).map((c) => {
        const li = el('li')
        li.append(button(c.name, () => {
          void show(c, box)
          const ok = button('هاي حركتي، احفظها', () => { write('map:' + ex.key, c.id); draw() })
          box.querySelector('.ok')?.remove()
          ok.className = 'ok'
          canvas.after(ok)
        }))
        return li
      }))
      if (!found.length) results.append(el('li', 'ما متوفر بهالكلمات. جرّب كلمة ثانية.'))
    }
    search.oninput = filter
    box.replaceChildren(search, results, button('ما متوفر / إلغاء', () => { write('map:' + ex.key, ''); draw() }))
    filter()
  }
  draw()
  return box
}

function log(ex: Ex): HTMLElement {
  const box = el('div')
  const today = new Date().toLocaleDateString('en-CA')
  const history = read<Record<string, Row[]>>('log:' + ex.key, {})
  const last = Object.keys(history).filter((d) => d < today).sort().pop()
  const previous = last ? history[last] : []
  const rows: Row[] = history[today] ?? ex.reps.map(() => ({ r: '', w: '' }))
  if (!rows.length) rows.push({ r: '', w: '' })
  if (last) box.append(el('p', `آخر مرة ${last}: ` + previous.map((p) => `${p.r || '-'} × ${p.w || '-'} كغم`).join('، ')))
  const add = (row: Row, i: number) => {
    const line = el('div', '', 'row')
    const field = (k: 'r' | 'w', hint: string) => {
      const input = el('input')
      input.inputMode = 'decimal'
      input.placeholder = hint
      input.value = row[k]
      input.oninput = () => { row[k] = input.value; history[today] = rows; write('log:' + ex.key, history) }
      return input
    }
    line.append(el('span', String(i + 1)), field('r', ex.reps[i] ? `تكرار (${ex.reps[i]})` : 'تكرار'), field('w', 'الوزن كغم'))
    box.insertBefore(line, more)
  }
  const more = button('+ مجموعة', () => { rows.push({ r: '', w: '' }); add(rows[rows.length - 1], rows.length - 1) })
  box.append(more)
  rows.forEach(add)
  return box
}

function open(i: number) {
  canvas.remove()
  nav.querySelectorAll('button').forEach((b, n) => b.classList.toggle('on', n === i))
  main.replaceChildren(...days[i].list.map((ex) => {
    const s = el('section')
    s.append(el('h2', ex.name), el('p', ex.plan), motion(ex), log(ex))
    return s
  }))
  scrollTo(0, 0)
}

days.forEach((d, i) => nav.append(button(d.title, () => open(i))))

async function start() {
  try {
    const json = (await (await fetch(data + '/catalog.json')).json()) as Entry[] | { exercises: Entry[] }
    catalog = Array.isArray(json) ? json : json.exercises
  } catch {
    main.before(el('p', 'فهرس الحركات ما تحمّل. التسجيل يشتغل، بس الحركات لا.'))
  }
  open(0)
}
void start()
