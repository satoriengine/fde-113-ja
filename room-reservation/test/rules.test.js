const test = require("node:test");
const assert = require("node:assert/strict");
const { checkReservation } = require("../src/rules");

const now = "2030-04-01T08:00";
const roomA = { capacity: 6 };

test("空いている時間なら予約できる", () => {
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T10:00", end_at: "2030-04-01T11:00", attendees: 4 },
    roomA, [], now
  );
  assert.deepEqual(result, { ok: true });
});

test("重なる時間は予約できない", () => {
  const existing = [{ room_id: 1, start_at: "2030-04-01T10:00", end_at: "2030-04-01T11:00" }];
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T10:30", end_at: "2030-04-01T11:30", attendees: 2 },
    roomA, existing, now
  );
  assert.deepEqual(result, { ok: false, reason: "overlap" });
});

test("終わりと始まりが同じ時刻なら予約できる", () => {
  const existing = [{ room_id: 1, start_at: "2030-04-01T10:00", end_at: "2030-04-01T11:00" }];
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T11:00", end_at: "2030-04-01T12:00", attendees: 2 },
    roomA, existing, now
  );
  assert.deepEqual(result, { ok: true });
});

test("定員を超える人数は予約できない", () => {
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T10:00", end_at: "2030-04-01T11:00", attendees: 7 },
    roomA, [], now
  );
  assert.deepEqual(result, { ok: false, reason: "capacity" });
});

test("過去の日時は予約できない", () => {
  const result = checkReservation(
    { room_id: 1, start_at: "2030-03-31T10:00", end_at: "2030-03-31T11:00", attendees: 2 },
    roomA, [], now
  );
  assert.deepEqual(result, { ok: false, reason: "past" });
});

test("終わりが始まり以前なら予約できない", () => {
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T11:00", end_at: "2030-04-01T10:00", attendees: 2 },
    roomA, [], now
  );
  assert.deepEqual(result, { ok: false, reason: "invalid-time" });
});

test("9:00 より前に始まる予約はできない", () => {
  const result = checkReservation(
    { room_id: 1, start_at: "2030-04-01T08:30", end_at: "2030-04-01T09:30", attendees: 2 },
    roomA, [], now
  );
  assert.deepEqual(result, { ok: false, reason: "out-of-hours" });
});
