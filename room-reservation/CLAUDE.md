# room-reservation（会議室の予約）

## 目的
社内の会議室の空きを確かめ、予約するアプリ。演習用。

## 使う技術
- Node.js（22.13 以上）、Express、SQLite（Node.js 組み込みの node:sqlite）
- 画面は public/ の HTML と JavaScript（フレームワークは使わない）
- テストは Node.js の標準のテスト機能（node --test）

## よく使うコマンド
- 起動：npm start（http://localhost:3000）
- 全部のテスト：npm test

## ファイルの役割
- src/rules.js：業務のルール（予約できるかの判断）。データベースや画面に触らない
- src/db.js：データベースの読み書き
- src/app.js：API の受け付け
- public/：画面
- test/rules.test.js：判断の単体テスト
- test/api.test.js：API の統合テスト（テスト専用のメモリのデータベースを使う）

## 仕様と決定
- 作業の前に、必ず docs/spec.md を読むこと。仕様書にないものは作らず、必要なら提案すること
- 設計の決定は docs/adr/ を読み、それに従うこと

## ルール
- 新しいパッケージを入れる前に、必ず相談すること
- テストを書き換えたり、飛ばしたり、消したりして通さないこと。テストが間違っていると思ったら、理由を説明して相談すること
- 作業が終わったら、npm test で全部のテストを流し、tests・pass・fail・skipped の数を報告すること
- 何を変えたかと、確かめていないことを、日本語で短く報告すること
