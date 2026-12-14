// ---------- Миний аялал: картууд массиваас үүснэ ----------
const journey = [
  { title: "1-р шат: HTML", text: "Семантик таг хуудсанд утга, бүтэц өгдгийг ойлгосон.",
    code: "<main>\n  <section>...</section>\n</main>" },
  { title: "1-р шат: CSS", text: "Эхлээд утсанд зориулж бичээд, том дэлгэцэд багана нэмдэг болсон.",
    code: "@media (min-width: 768px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}" },
  { title: "2-р шат: JavaScript", text: "Үйлдэл барьж, дэлгэцийн агуулгыг өөрчилж сурсан.",
    code: "form.addEventListener('submit', e => {\n  e.preventDefault();\n});" },
  { title: "3-р шат: React", text: "Давтагдах хэсгийг component болгож, map ашиглан зурдаг.",
    code: "{items.map(i => <Card key={i.id} {...i} />)}" },
  { title: "Өгөгдлийн сан: Supabase", text: "Өгөгдлөө хүснэгтэд хадгалж, сайтаасаа уншиж сурсан.",
    code: "const { data } = await supabase\n  .from('products').select('*');" },
  { title: "9-р шат: Deploy", text: "GitHub руу push хийхэд сайт интернэтэд шинэчлэгддэг.",
    code: "git add .\ngit commit -m \"update\"\ngit push" },
  { title: "11-р шат: Хүртээмж", text: "Зурагт alt, талбарт label өгвөл хүн бүр ашиглаж чадна.",
    code: "<label for=\"name\">Нэр</label>\n<input id=\"name\">" }
];

// Элемент үүсгээд текстийг textContent-оор аюулгүй оруулна
function el(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.appendChild(node);
  return node;
}

journey.forEach(step => {
  const card = el("article", "", document.getElementById("journey"));
  el("h3", step.title, card);
  el("p", step.text, card);
  el("code", step.code, el("pre", "", card));
});

// ---------- Кофе хандив ----------
const KEY = "coffeeSupporters";
const PRICE = 5000;
const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const messageInput = document.getElementById("message");
const statusText = document.getElementById("status");
const sizeButtons = document.querySelectorAll("[data-cups]");
let cups = 1;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
let supporters = load();

const money = n => n.toLocaleString("en-US") + "₮";

function render() {
  const list = document.getElementById("supporters");
  list.textContent = "";
  supporters.forEach(s => {
    const item = el("li", "", list);
    el("strong", `${s.name} · ${s.cups} кофе`, item);
    if (s.message) el("p", s.message, item);
  });
  const total = supporters.reduce((sum, s) => sum + s.cups, 0);
  document.getElementById("total").textContent = `☕ ${total} кофе · ${money(total * PRICE)}`;
  document.getElementById("empty").hidden = supporters.length > 0;
}

function select(value) {
  cups = value;
  sizeButtons.forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.cups) === value));
}
sizeButtons.forEach(b => b.addEventListener("click", () => select(Number(b.dataset.cups))));

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    statusText.textContent = "Нэрээ бичнэ үү.";
    nameInput.focus();
    return;
  }
  supporters.unshift({ name, message: messageInput.value.trim(), cups });
  let note = `Баярлалаа, ${name}! ☕`;
  try {
    localStorage.setItem(KEY, JSON.stringify(supporters));
  } catch {
    note += " (Энэ браузерт хадгалж чадсангүй.)";
  }
  statusText.textContent = note;
  form.reset();
  select(1);
  render();
});

render();
