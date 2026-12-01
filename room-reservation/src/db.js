// データベースの読み書き（SQLite）
const { DatabaseSync } = require("node:sqlite");

function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      capacity INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id INTEGER NOT NULL REFERENCES rooms(id),
      user_name TEXT NOT NULL,
      start_at TEXT NOT NULL,
      end_at TEXT NOT NULL,
      purpose TEXT,
      attendees INTEGER NOT NULL
    );
  `);
  const count = db.prepare("SELECT COUNT(*) AS n FROM rooms").get().n;
  if (count === 0) {
    const insert = db.prepare("INSERT INTO rooms (id, name, capacity) VALUES (?, ?, ?)");
    insert.run(1, "会議室A", 6);
    insert.run(2, "会議室B", 10);
    insert.run(3, "大会議室", 30);
  }
  return {
    listRooms() {
      return db.prepare("SELECT id, name, capacity FROM rooms ORDER BY id").all();
    },
    findRoom(id) {
      return db.prepare("SELECT id, name, capacity FROM rooms WHERE id = ?").get(id);
    },
    listReservationsByDate(date) {
      return db
        .prepare("SELECT * FROM reservations WHERE substr(start_at, 1, 10) = ? ORDER BY start_at")
        .all(date);
    },
    findReservation(id) {
      return db.prepare("SELECT * FROM reservations WHERE id = ?").get(id);
    },
    insertReservation(r) {
      const result = db
        .prepare(
          "INSERT INTO reservations (room_id, user_name, start_at, end_at, purpose, attendees) VALUES (?, ?, ?, ?, ?, ?)"
        )
        .run(r.room_id, r.user_name, r.start_at, r.end_at, r.purpose ?? "", r.attendees);
      return this.findReservation(Number(result.lastInsertRowid));
    },
    deleteReservation(id) {
      db.prepare("DELETE FROM reservations WHERE id = ?").run(id);
    },
  };
}

module.exports = { openDatabase };
