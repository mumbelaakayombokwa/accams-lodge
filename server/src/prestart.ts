/**
 * Reserved for lightweight startup checks that are safe to run on every deploy.
 * Keep schema migrations as an explicit deployment step, not an app-start side effect.
 */
export async function runPrestartTasks(): Promise<void> {
  // No models, seed data, or database initialization are defined yet.
}
