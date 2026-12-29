/** The changes that are being sent */
const changes = new Set();

/**
 * Call the API. If it fails, the message of the error can be shown to the user, and its `status` is
 * the one of the answer, if there was one. What reads waits until the changes that are being sent
 * have ended, or else it could receive the old data.
 */
export async function api(path, options = {}) {
  if (!options.method) {
    while (changes.size) {
      await Promise.allSettled(changes);
      await new Promise((resolve) => setTimeout(resolve)); // one that waited for these is sent now
    }
    return send(path, options);
  }
  const change = send(path, options);
  changes.add(change);
  try {
    return await change;
  } finally {
    changes.delete(change);
  }
}

let opening = null; // the dialog that is loading, as { hash, parent }, where it was opened from

/** Whether the page, and the dialog if there was one, are still open. */
const isWanted = ({ hash, parent }) => location.hash === hash && (!parent || parent.open);

/** Whether a dialog is going to open, unless its page is left before that */
export const isDialogLoading = () => Boolean(opening && isWanted(opening));

/** When the address changes, or else the dialog could still open after coming back to the page. */
export function forgetDialog() {
  opening = null;
}

/**
 * Load what a dialog needs before it opens. The result is undefined, and the dialog does not open,
 * after a second tap, or if the page or the dialog where it was opened is not there any more.
 */
export async function loadForDialog(load) {
  if (isDialogLoading()) return;
  const parent = [...document.querySelectorAll("dialog[open]")].at(-1);
  const current = { hash: location.hash, parent };
  opening = current;
  try {
    const loaded = await load();
    if (opening === current && isWanted(current)) return loaded;
  } catch (error) {
    if (opening === current && isWanted(current)) throw error;
  } finally {
    if (opening === current) opening = null;
  }
}

async function send(path, { method, body }) {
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
    const message = typeof detail === "string" ? detail : `Request failed (${response.status})`;
    throw Object.assign(new Error(message), { status: response.status });
  }
  return response.status === 204 ? null : response.json();
}
