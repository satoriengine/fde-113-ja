# 会議室の予約（演習用）

ブック「AIが作ったものを確かめる」で使う、練習用のアプリです。
AIのコーディングツールに作らせた、という想定のアプリです。

## 動かし方
```bash
npm install      # 最初の1回だけ
npm start        # http://localhost:3000 をブラウザで開く
npm test         # 全部のテストを流す
```

- Node.js 22.13 以上が必要です（`node -v` で確かめる）
- 起動時に `ExperimentalWarning: SQLite is an experimental feature` という警告が出ることがあります。Node.js に組み込まれた SQLite を使っているためで、演習には影響しません（docs/adr/001-sqlite.md）
- データは data/app.db に保存されます。最初の状態に戻したいときは、サーバーを止めてから data/app.db を消し、もう一度 npm start します

## ファイル
- docs/spec.md：仕様書（受け入れ基準 AC-1〜AC-13）
- docs/adr/：設計の決定の記録
- CLAUDE.md：AIのコーディングツールへの説明書
