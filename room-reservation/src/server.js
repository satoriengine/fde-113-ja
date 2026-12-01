const { createApp } = require("./app");

const port = process.env.PORT || 3000;
createApp().listen(port, () => {
  console.log(`会議室の予約: http://localhost:${port}`);
});
