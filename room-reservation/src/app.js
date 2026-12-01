// API の受け付け
const express = require("express");
const path = require("node:path");
const { openDatabase } = require("./db");
const { checkReservation } = require("./rules");

const MESSAGES = {
  "invalid-time": "終わりの時刻は、始まりの時刻より後にしてください",
  past: "過去の日時は予約できません",
  "out-of-hours": "予約できるのは 9:00〜18:00 です",
  capacity: "人数が定員を超えています",
  overlap: "その時間は、すでに予約されています",
};

function nowString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createApp({ dbPath = path.join(__dirname, "..", "data", "app.db"), now = nowString } = {}) {
  const db = openDatabase(dbPath);
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  app.get("/api/rooms", (req, res) => {
    res.json(db.listRooms());
  });

  app.get("/api/reservations", (req, res) => {
    const date = req.query.date;
    if (!date) {
      return res.status(400).json({ error: "日付を指定してください" });
    }
    res.json(db.listReservationsByDate(date));
  });

  app.post("/api/reservations", (req, res) => {
    const { room_id, user_name, start_at, end_at, purpose, attendees } = req.body ?? {};
    if (!room_id || !user_name || !start_at || !end_at || !attendees) {
      return res.status(400).json({ error: "入力が足りません" });
    }
    const room = db.findRoom(room_id);
    if (!room) {
      return res.status(404).json({ error: "会議室が見つかりません" });
    }
    const existing = db.listReservationsByDate(start_at.slice(0, 10));
    const result = checkReservation(
      { room_id, start_at, end_at, attendees: Number(attendees) },
      room,
      existing,
      now()
    );
    if (!result.ok) {
      const status = result.reason === "overlap" ? 409 : 400;
      return res.status(status).json({ error: MESSAGES[result.reason], reason: result.reason });
    }
    const created = db.insertReservation({ room_id, user_name, start_at, end_at, purpose, attendees: Number(attendees) });
    res.status(201).json(created);
  });

  app.delete("/api/reservations/:id", (req, res) => {
    const reservation = db.findReservation(Number(req.params.id));
    if (!reservation) {
      return res.status(404).json({ error: "予約が見つかりません" });
    }
    db.deleteReservation(reservation.id);
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp };
