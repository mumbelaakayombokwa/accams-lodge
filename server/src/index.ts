import "dotenv/config";
import { app } from "./app.js";
import { runPrestartTasks } from "./prestart.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT must be a valid TCP port number");
}

async function startServer(): Promise<void> {
  await runPrestartTasks();

  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Acamm's Lodge API listening on port ${port}`);
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`${signal} received; closing the API server`);
    server.close((error) => {
      if (error) {
        console.error("Error while closing the API server:", error);
        process.exitCode = 1;
      }
    });

    server.closeIdleConnections();
  };

  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

void startServer().catch((error: unknown) => {
  console.error("Could not start the API server:", error);
  process.exitCode = 1;
});
