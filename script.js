// ---------- Миний аялал: картууд массиваас үүснэ ----------
const journey = [
  {
    title: "1-р шат: HTML + CSS",
    text: "Веб хуудасны бүтэц, загварыг бүтээж, гар утас болон том дэлгэцэд тохируулан загварчилж сурсан.",
    code: "<main>\n  <section>...</section>\n</main>"
  },
  {
    title: "2-р шат: JavaScript",
    text: "Хэрэглэгчийн үйлдэлд хариу үзүүлэх, өгөгдөл боловсруулах болон хуудасны агуулгыг динамикаар өөрчилж сурсан.",
    code: "form.addEventListener('submit', e => {\n  e.preventDefault();\n});"
  },
  {
    title: "3-р шат: React",
    text: "Component ашиглан интерфэйсийг хэсэгчлэн зохион байгуулж, дахин ашиглах боломжтой бүтэц бүтээж сурсан.",
    code: "{items.map(i => <Card key={i.id} {...i} />)}"
  },
  {
    title: "4-р шат: API ба өгөгдөл",
    text: "API ашиглан өгөгдөл татах, илгээх болон веб системийг бусад үйлчилгээтэй холбож сурсан.",
    code: "const response = await fetch('/api/products');\nconst data = await response.json();"
  },
  {
    title: "5-р шат: Өгөгдлийн сан ба SQL",
    text: "Өгөгдлийн сангийн бүтэц зохион байгуулж, SQL ашиглан мэдээлэл хадгалах, хайх, шинэчилж сурсан.",
    code: "SELECT * FROM products\nWHERE price > 10000;"
  },
  {
    title: "9-р шат: Deploy ба Production",
    text: "Веб системээ GitHub болон Vercel ашиглан интернэтэд байршуулж, бодит хэрэглээнд нэвтрүүлж сурсан.",
    code: "git add .\ngit commit -m \"update\"\ngit push"
  }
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
// Supabase → Project Settings хэсгээс хуулна. service_role / secret түлхүүрийг ХЭЗЭЭ Ч бүү тавь.
const SUPABASE_URL = "https://uuwgwusqwlbdhgnallet.supabase.co";
const SUPABASE_KEY = "sb_publishable_P3M51W1ZcHAtMWsnCeUodg_7TvBqhMI";
const db = window.supabase && !SUPABASE_URL.includes("ТАНЫ")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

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
    el("strong", `${s.name} · ${s.cups} кофе · ${money(s.cups * PRICE)}`, item);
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

// localStorage нь сүүлд татсан жагсаалтын нөөц хуулбар
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(supporters));
  } catch {}
}

async function fetchSupporters() {
  if (!db) {
    statusText.textContent = "Supabase холбогдоогүй байна.";
    return;
  }
  const { data, error } = await db
    .from("supporters")
    .select("name, message, cups")
    .order("created_at", { ascending: false });
  if (error) {
    statusText.textContent = "Жагсаалтыг шинэчилж чадсангүй. Хуудсаа дахин ачаална уу.";
    return;
  }
  supporters = data;
  save();
  render();
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    statusText.textContent = "Нэрээ бичнэ үү.";
    nameInput.focus();
    return;
  }
  if (!db) {
    statusText.textContent = "Supabase холбогдоогүй байна.";
    return;
  }
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  const { error } = await db
    .from("supporters")
    .insert({ name, message: messageInput.value.trim(), cups });
  button.disabled = false;
if (error) {
  console.error(error);
  statusText.textContent = "Алдаа: " + error.message;
  return;
}
  statusText.textContent = `Баярлалаа, ${name}! ☕`;
  form.reset();
  select(1);
  await fetchSupporters();
});

render();
fetchSupporters();