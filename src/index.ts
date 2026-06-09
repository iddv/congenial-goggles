import { createApp } from "./app";

const PORT = Number(process.env.PORT ?? 3000);

createApp().listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Conductor listening on http://localhost:${PORT}`);
});
