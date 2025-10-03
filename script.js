const API_URL = "https://jsonplaceholder.typicode.com/todos";
const STORAGE_KEY = "todo";

let todos = [];

// --------------------
const form  = document.getElementById("todo-form");
const input = document.getElementById("task-input");
const list  = document.getElementById("todo-list");
const empty = document.getElementById("empty");

// --------------------
function load(){
  try { todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { todos = []; }
  if (!Array.isArray(todos)) todos = [];
}
function save(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// --------------------
function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function setEmpty(msg){
  if (!empty) return;
  empty.textContent = msg;
  empty.style.display = "";
}
function hideEmpty(){
  if (!empty) return;
  empty.textContent = "";
  empty.style.display = "none";
}

// --------------------
function render(){
  list.innerHTML = "";
  if (todos.length === 0){
    setEmpty("タスクはまだありません。入力して「追加」を押してください。");
    return;
  }
  hideEmpty();

  const frag = document.createDocumentFragment();
  for (const t of todos){
    frag.appendChild(renderItem(t));
  }
  list.appendChild(frag);
}

function renderItem(t){
  const li = document.createElement("li");
  li.className = "item";
  li.dataset.id = String(t.id);

  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.className = "check";
  cb.checked = !!t.completed;

  const label = document.createElement("span");
  label.className = "label" + (t.completed ? " done" : "");
  label.textContent = t.text;

  const del = document.createElement("button");
  del.className = "delete-btn";
  del.type = "button";
  del.textContent = "削除";

  li.append(cb, label, del);
  return li;
}

// --------------------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text){ input.focus(); return; }

  todos.unshift({ id: uid(), text, completed: false });
  save();
  input.value = "";
  input.focus();
  render();
});

list.addEventListener("change", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.classList.contains("check")) return;

  const li = target.closest("li.item");
  if (!li) return;
  const id = li.dataset.id;

  const t = todos.find(x => String(x.id) === String(id));
  if (!t) return;
  t.completed = target.checked;
  save();
  render();
});

list.addEventListener("click", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.classList.contains("delete-btn")) return;

  const li = target.closest("li.item");
  if (!li) return;
  const id = li.dataset.id;

  todos = todos.filter(x => String(x.id) !== String(id));
  save();
  render();
  input.focus();
});

// ----------API----------
async function preloadFromAPI(){

  setEmpty("読み込み中…");
  try {
    const res = await fetch(API_URL, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // 10件取り込み
    const first5 = data.slice(0, 10).map(d => ({
      id: uid(),
      text: String(d.title || "").trim() || "(無題)",
      completed: !!d.completed
    }));

    todos = first5;
    save();
    render();
  } catch (err) {
    console.error("初期データ取得に失敗:", err);
    setEmpty("データの取得に失敗しました。時間をおいて再度お試しください。");
    render();
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  load();
  render();
  await preloadFromAPI();
});
