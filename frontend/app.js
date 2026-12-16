const form = document.querySelector("#upload-form");
const picker = document.querySelector("#playlist");
const growButton = document.querySelector("#grow");
const welcome = document.querySelector("#welcome");
const rainforest = document.querySelector("#rainforest");
const loading = document.querySelector("#loading");
const errorMessage = document.querySelector("#error");

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Submit with fetch instead of navigating away.
  if (!picker.files.length || growButton.disabled) return;

  errorMessage.hidden = true;
  loading.hidden = false;
  form.setAttribute("aria-busy", "true");
  growButton.disabled = true;
  picker.disabled = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    if (!window.p5 || !sketchReady) {
      throw new Error("The drawing library hasn't loaded. Check your internet connection and reload the page.");
    }
    const body = new FormData();
    body.append("file", picker.files[0]);
    // The browser supplies the multipart Content-Type and boundary.
    const response = await fetch("/analyze", { method: "POST", body, signal: controller.signal });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      const detail = result?.detail;
      const message = typeof detail === "string" ? detail
        : Array.isArray(detail) ? detail.map((item) => item.msg).join("; ")
        : `Upload failed (${response.status}). Please try again.`;
      throw new Error(message);
    }
    if (!Array.isArray(result?.tracks) || result.tracks.length === 0) {
      throw new Error("The server returned no tracks. Please try another CSV.");
    }

    showTracks(result.tracks);
    document.querySelector("#summary").textContent = `${result.tracks.length} songs have taken root.`;
    const list = document.querySelector("#track-list");
    list.replaceChildren();
    for (const track of result.tracks) {
      const item = document.createElement("li");
      item.textContent = `${track.name} — ${track.artist}`;
      list.append(item);
    }
    welcome.hidden = true;
    rainforest.hidden = false;
    document.querySelector("#forest-title").focus();
  } catch (error) {
    errorMessage.textContent = error.name === "AbortError"
      ? "The upload took too long. Please try again."
      : error instanceof TypeError
        ? "Couldn't reach the server. Check that FastAPI is running and try again."
        : error.message;
    errorMessage.hidden = false;
  } finally {
    clearTimeout(timeout);
    loading.hidden = true;
    form.setAttribute("aria-busy", "false");
    growButton.disabled = false;
    picker.disabled = false;
  }
});

document.querySelector("#restart").addEventListener("click", () => {
  rainforest.hidden = true;
  welcome.hidden = false;
  errorMessage.hidden = true;
  form.reset();
  showTracks([]);
  document.querySelector("#track-list").replaceChildren();
  picker.focus();
});
