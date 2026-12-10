const DB_NAME = "mahb-browser-setup";
const STORE = "media";
const slots = ["windows", "disk", "game"];
let db;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function transaction(mode, action) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    const request = action(store);
    tx.oncomplete = () => resolve(request?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
const getItem = key => transaction("readonly", store => store.get(key));
const putItem = (key, value) => transaction("readwrite", store => store.put(value, key));
const removeItem = key => transaction("readwrite", store => store.delete(key));

function prettySize(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function showSlot(slot, record) {
  const state = document.getElementById("state-" + slot);
  const detail = document.getElementById("detail-" + slot);
  if (!record) {
    state.textContent = "Not added";
    state.classList.remove("ready");
    detail.textContent = "No media selected";
    return;
  }
  state.textContent = record.kind === "url" ? "LINK SAVED" : "SAVED IN THIS BROWSER";
  state.classList.add("ready");
  detail.textContent = record.kind === "url" ? record.value : record.name + " · " + prettySize(record.size);
}
async function initialize() {
  try {
    db = await openDatabase();
    for (const slot of slots) showSlot(slot, await getItem(slot));
  } catch (error) {
    document.getElementById("readiness").textContent = "Browser storage unavailable: " + error.message;
  }
}
for (const slot of slots) {
  document.getElementById("file-" + slot).addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await putItem(slot, {kind:"file", name:file.name, size:file.size, type:file.type, file});
      showSlot(slot, await getItem(slot));
      document.getElementById("url-" + slot).value = "";
      document.getElementById("readiness").textContent = "Saved " + file.name + " in this browser.";
    } catch (error) {
      document.getElementById("readiness").textContent = "Could not save file. Browser storage may be full: " + error.message;
    }
  });
}
document.querySelectorAll("[data-save-url]").forEach(button => {
  button.addEventListener("click", async () => {
    const slot = button.dataset.saveUrl;
    const input = document.getElementById("url-" + slot);
    const value = input.value.trim();
    if (!value) { input.focus(); return; }
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP and HTTPS links are supported.");
      await putItem(slot, {kind:"url", value:url.href});
      showSlot(slot, await getItem(slot));
      document.getElementById("file-" + slot).value = "";
      document.getElementById("readiness").textContent = "Saved link for " + slot + ". The file has not been downloaded.";
    } catch (error) {
      document.getElementById("readiness").textContent = "Please enter a valid HTTP or HTTPS URL.";
    }
  });
});
document.getElementById("check-ready").addEventListener("click", async () => {
  const records = await Promise.all(slots.map(getItem));
  const missing = slots.filter((slot, index) => !records[index]);
  const readiness = document.getElementById("readiness");
  if (missing.length) {
    readiness.textContent = "Still needed: " + missing.join(", ") + ".";
    return;
  }
  readiness.textContent = "All three media references are saved. Emulator boot and disk mounting still need to be connected and tested.";
});
document.getElementById("clear-data").addEventListener("click", async () => {
  if (!confirm("Remove all saved media selections from this browser?")) return;
  await Promise.all(slots.map(removeItem));
  for (const slot of slots) {
    showSlot(slot, null);
    document.getElementById("file-" + slot).value = "";
    document.getElementById("url-" + slot).value = "";
  }
  document.getElementById("readiness").textContent = "Saved selections cleared.";
});
initialize();