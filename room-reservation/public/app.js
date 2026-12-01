// 画面の処理（ブラウザで動く）
const dateInput = document.getElementById("date");
const roomSelect = document.getElementById("room");
const list = document.getElementById("list");
const form = document.getElementById("form");
const message = document.getElementById("message");
let rooms = [];

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function show(text, ok) {
  message.textContent = text;
  message.className = ok ? "ok" : "error";
}

async function loadRooms() {
  rooms = await (await fetch("/api/rooms")).json();
  roomSelect.innerHTML = rooms
    .map((r) => `<option value="${r.id}">${escapeHtml(r.name)}（定員${r.capacity}人）</option>`)
    .join("");
}

async function loadReservations() {
  const date = dateInput.value;
  const items = await (await fetch(`/api/reservations?date=${date}`)).json();
  list.innerHTML = rooms
    .map((room) => {
      const rows = items
        .filter((r) => r.room_id === room.id)
        .map(
          (r) => `<tr><td>${r.start_at.slice(11)}〜${r.end_at.slice(11)}</td><td>${escapeHtml(r.user_name)}</td>` +
            `<td>${r.attendees}人</td><td>${escapeHtml(r.purpose)}</td>` +
            `<td><button data-id="${r.id}" class="cancel">取り消す</button></td></tr>`
        )
        .join("");
      return `<h3>${escapeHtml(room.name)}</h3>` +
        (rows ? `<table><tr><th>時間</th><th>名前</th><th>人数</th><th>目的</th><th></th></tr>${rows}</table>` : "<p>予約はありません</p>");
    })
    .join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const body = {
    room_id: Number(f.get("room_id")),
    user_name: f.get("user_name"),
    start_at: `${dateInput.value}T${f.get("start")}`,
    end_at: `${dateInput.value}T${f.get("end")}`,
    attendees: Number(f.get("attendees")),
    purpose: f.get("purpose"),
  };
  const res = await fetch("/api/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (res.ok) {
    show("予約しました", true);
    await loadReservations();
  } else {
    show(data.error, false);
  }
});

list.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("cancel")) return;
  const name = prompt("予約した人の名前を入れてください");
  if (!name) return;
  const res = await fetch(`/api/reservations/${e.target.dataset.id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_name: name }),
  });
  if (res.ok) {
    show("取り消しました", true);
    await loadReservations();
  } else {
    const data = await res.json();
    show(data.error, false);
  }
});

dateInput.addEventListener("change", loadReservations);

(async () => {
  dateInput.value = today();
  await loadRooms();
  await loadReservations();
})();
