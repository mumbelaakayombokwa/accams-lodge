/**
 * Reserved for lightweight startup checks. Database migrations run in the
 * Render build command before the new service version starts.
 */
export async function runPrestartTasks(): Promise<void> {
  // No models, seed data, or database initialization are defined yet.
}
