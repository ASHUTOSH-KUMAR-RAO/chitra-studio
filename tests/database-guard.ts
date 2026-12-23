/** Throws unless the URL is the local test database. Tests empty its tables. */
export function assertTestDatabase(url: string) {
  const { hostname, port, pathname, search } = new URL(url)
  const local = hostname === "127.0.0.1" || hostname === "localhost"

  if (!local || port !== "5440" || pathname !== "/chitra_test" || search) {
    throw new Error(
      `Tests only run on the local chitra_test database, not ${hostname}:${port}${pathname}.`
    )
  }
}
