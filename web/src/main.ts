import './style.css';
import { REPO, VIEWS, type Field, type Step, type View } from './views';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} missing`);
  return el as T;
};

let view: View = VIEWS.find((v) => `#${v.id}` === location.hash) ?? VIEWS[0]!;
let steps: Step[] = [];
let index = 0;
let timer: number | undefined;

// ---------------------------------------------------------------- tabs

const tabs = $('tabs');
VIEWS.forEach((v, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tab';
  b.id = `tab-${v.id}`;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'stage');
  b.innerHTML = `<span class="num">0${i + 1}</span>`;
  b.append(v.title);
  b.addEventListener('click', () => select(v));
  tabs.append(b);
});
tabs.addEventListener('keydown', (e) => {
  const i = VIEWS.indexOf(view);
  const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
  if (next === null) return;
  e.preventDefault();
  const v = VIEWS[(next + VIEWS.length) % VIEWS.length]!;
  select(v);
  $(`tab-${v.id}`).focus();
});

function select(v: View): void {
  pause();
  view = v;
  history.replaceState(null, '', `#${v.id}`);
  for (const b of tabs.querySelectorAll('button')) {
    const on = b.id === `tab-${v.id}`;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  }
  $('puzzle-title').textContent = v.title;
  $('puzzle-idea').textContent = v.idea;
  $('puzzle-cost').textContent = v.cost;
  $('puzzle-pattern').textContent = v.pattern;
  const link = document.createElement('a');
  link.href = REPO + v.code;
  const code = document.createElement('code');
  // allow line breaks after each "/" rather than in the middle of a file name
  v.code.split('/').forEach((part, i, parts) => {
    code.append(part + (i < parts.length - 1 ? '/' : ''));
    if (i < parts.length - 1) code.append(document.createElement('wbr'));
  });
  link.append(code);
  $('puzzle-code').replaceChildren(link);
  const model = $('puzzle-model');
  model.hidden = !v.model;
  model.textContent = v.model ?? '';
  buildForm(v.fields);
  run();
}

// ---------------------------------------------------------------- input form

function buildForm(fields: Field[]): void {
  const form = $<HTMLFormElement>('input-form');
  form.replaceChildren();
  const ints = fields.filter((f) => f.kind === 'int');
  const row = document.createElement('div');
  row.className = 'row';
  for (const f of fields) {
    const label = document.createElement('label');
    label.htmlFor = `f-${f.id}`;
    const name = document.createElement('span');
    name.textContent = f.label;
    label.append(name);
    const input = document.createElement('input');
    input.id = `f-${f.id}`;
    input.name = f.id;
    input.autocomplete = 'off';
    input.spellcheck = false;
    if (f.kind === 'list') {
      input.type = 'text';
      input.inputMode = 'numeric';
    } else {
      input.type = f.kind === 'range' ? 'range' : 'number';
      input.min = String(f.min);
      input.max = String(f.max);
      input.step = '1';
    }
    // Set the value last: a range input clamps it to whatever min/max it has at that moment.
    input.value = f.value;
    if (f.kind === 'range') {
      const out = document.createElement('output');
      out.htmlFor.add(input.id);
      out.textContent = f.value;
      name.append(' ', out);
      input.addEventListener('input', () => (out.textContent = input.value));
    }
    input.addEventListener(f.kind === 'list' ? 'change' : 'input', run);
    label.append(input);
    if (f.hint) {
      const hint = document.createElement('span');
      hint.className = 'hint';
      hint.textContent = f.hint;
      label.append(hint);
    }
    (f.kind === 'int' && ints.length > 1 ? row : form).append(label);
  }
  if (row.childElementCount) form.append(row);
  const apply = document.createElement('button');
  apply.type = 'submit';
  apply.className = 'btn';
  apply.textContent = 'Run with this input';
  form.append(apply);
}
$<HTMLFormElement>('input-form').addEventListener('submit', (e) => {
  e.preventDefault();
  run();
});

function run(): void {
  pause();
  const data = Object.fromEntries(
    new FormData($<HTMLFormElement>('input-form')).entries(),
  ) as Record<string, string>;
  try {
    steps = view.steps(data);
    $('input-note').textContent = '';
  } catch (err) {
    $('input-note').textContent = err instanceof Error ? err.message : String(err);
    return;
  }
  index = 0;
  const scrub = $<HTMLInputElement>('scrub');
  scrub.max = String(steps.length - 1);
  render();
}

// ---------------------------------------------------------------- stepping

function render(): void {
  const step = steps[index]!;
  $('canvas').innerHTML = view.draw(step, steps);
  $('step-text').textContent = step.text;
  $('counter').textContent = `${index + 1} / ${steps.length}`;
  $<HTMLInputElement>('scrub').value = String(index);
  $<HTMLButtonElement>('prev').disabled = index === 0;
  $<HTMLButtonElement>('next').disabled = index === steps.length - 1;
}

function go(i: number): void {
  index = Math.max(0, Math.min(steps.length - 1, i));
  render();
}

function pause(): void {
  window.clearInterval(timer);
  timer = undefined;
  $('play').textContent = 'Play';
}

function play(): void {
  if (index >= steps.length - 1) go(0);
  // Long runs (Mars Lander) play faster so they finish in a few seconds.
  const delay = Math.max(40, Math.min(700, 6000 / steps.length));
  timer = window.setInterval(() => {
    if (index >= steps.length - 1) pause();
    else go(index + 1);
  }, delay);
  $('play').textContent = 'Pause';
}

$('prev').addEventListener('click', () => {
  pause();
  go(index - 1);
});
$('next').addEventListener('click', () => {
  pause();
  go(index + 1);
});
$('play').addEventListener('click', () => (timer === undefined ? play() : pause()));
$<HTMLInputElement>('scrub').addEventListener('input', (e) => {
  pause();
  go(Number((e.target as HTMLInputElement).value));
});
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.metaKey || e.ctrlKey || e.altKey || t.matches('input, textarea, [role="tab"]')) return;
  if (e.key === 'ArrowRight') {
    pause();
    go(index + 1);
  } else if (e.key === 'ArrowLeft') {
    pause();
    go(index - 1);
  } else if (e.key === 'Home') {
    pause();
    go(0);
  } else if (e.key === ' ' && !t.matches('button, a')) {
    e.preventDefault();
    $('play').click();
  }
});
window.addEventListener('hashchange', () => {
  const v = VIEWS.find((x) => `#${x.id}` === location.hash);
  if (v && v !== view) select(v);
});

// ---------------------------------------------------------------- theme

function currentTheme(): 'light' | 'dark' {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function labelTheme(): void {
  $('theme').setAttribute(
    'aria-label',
    currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
  );
}
$('theme').addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('codingames-theme', next);
  } catch {
    /* storage may be blocked; the toggle still works for this visit */
  }
  labelTheme();
});
matchMedia('(prefers-color-scheme: light)').addEventListener('change', labelTheme);

labelTheme();
select(view);
