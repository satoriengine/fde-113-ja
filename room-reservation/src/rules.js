// 予約できるかを判断する（業務のルール）
// データベースや画面には触らず、入力を受け取って結果を返すだけ

const OPEN = "09:00";
const CLOSE = "18:00";

function timePart(dateTime) {
  return dateTime.slice(11, 16);
}

function datePart(dateTime) {
  return dateTime.slice(0, 10);
}

/**
 * @param {{room_id:number, start_at:string, end_at:string, attendees:number}} newReservation
 * @param {{capacity:number}} room
 * @param {Array<{room_id:number, start_at:string, end_at:string}>} existing その日の予約
 * @param {string} now 今の日時（YYYY-MM-DDTHH:MM）
 */
function checkReservation(newReservation, room, existing, now) {
  const { start_at, end_at, attendees } = newReservation;

  if (end_at <= start_at) {
    return { ok: false, reason: "invalid-time" };
  }
  if (start_at < now) {
    return { ok: false, reason: "past" };
  }
  if (datePart(start_at) !== datePart(end_at) || timePart(start_at) < OPEN || timePart(end_at) > CLOSE) {
    return { ok: false, reason: "out-of-hours" };
  }
  if (attendees >= room.capacity) {
    return { ok: false, reason: "capacity" };
  }
  for (const r of existing) {
    if (start_at < r.end_at && r.start_at < end_at) {
      return { ok: false, reason: "overlap" };
    }
  }
  return { ok: true };
}

module.exports = { checkReservation };
