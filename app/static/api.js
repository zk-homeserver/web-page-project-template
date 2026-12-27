/** Call the API. If it fails, the message of the error can be shown to the user. */
export async function api(path, { method, body } = {}) {
  let response;
  try {
    response = await fetch(`api/${path}`, {
      method,
      body: body && JSON.stringify(body),
      headers: body && { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(30_000), // a phone that loses its connection can wait for minutes
    });
  } catch {
    throw new Error("The server did not answer.");
  }
  if (!response.ok) {
    const { detail } = await response.json().catch(() => ({}));
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}
