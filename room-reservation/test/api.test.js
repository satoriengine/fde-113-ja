const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");

// テストごとに、テスト専用の空のデータベース（メモリの中）でアプリを起動する
async function startServer() {
  const app = createApp({ dbPath: ":memory:", now: () => "2030-04-01T08:00" });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  return { server, base };
}

function reserve(base, body) {
  return fetch(`${base}/api/reservations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const sample = {
  room_id: 1,
  user_name: "山田",
  start_at: "2030-04-01T10:00",
  end_at: "2030-04-01T11:00",
  attendees: 4,
  purpose: "定例",
};

test("会議室の一覧を取得できる", async () => {
  const { server, base } = await startServer();
  const res = await fetch(`${base}/api/rooms`);
  assert.equal(res.status, 200);
  server.close();
});

test("予約できる", async () => {
  const { server, base } = await startServer();
  const res = await reserve(base, sample);
  assert.equal(res.status, 201);
  server.close();
});

test("重なる予約は 409 になる", async () => {
  const { server, base } = await startServer();
  await reserve(base, sample);
  const res = await reserve(base, { ...sample, user_name: "佐藤", start_at: "2030-04-01T10:30", end_at: "2030-04-01T11:30" });
  assert.equal(res.status, 409);
  const body = await res.json();
  assert.equal(body.error, "その時間は、すでに予約されています");
  server.close();
});

test("名前がないと予約できない", async () => {
  const { server, base } = await startServer();
  const res = await reserve(base, { ...sample, user_name: "" });
  assert.equal(res.status, 400);
  server.close();
});

test("日付を指定して予約の一覧を取得できる", async () => {
  const { server, base } = await startServer();
  await reserve(base, sample);
  const res = await fetch(`${base}/api/reservations?date=2030-04-01`);
  await res.json();
  server.close();
});

test("自分の予約を取り消せる", async () => {
  const { server, base } = await startServer();
  const created = await (await reserve(base, sample)).json();
  const res = await fetch(`${base}/api/reservations/${created.id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_name: "山田" }),
  });
  assert.equal(res.status, 204);
  server.close();
});
