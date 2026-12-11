import removeBackground from "@imgly/background-removal";
import "./style.css";

const app = document.querySelector("#app");
let inputFile = null;
let resultBlob = null;
let originalUrl = null;
let resultUrl = null;

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#"><span class="brand-mark">BG</span> Remove<span>BG</span></a>
    <span class="privacy"><i></i> Runs in your browser</span>
  </header>
  <main>
    <section class="hero">
      <div class="eyebrow">✨ SIMPLE. FAST. PRIVATE.</div>
      <h1>Remove image<br><span>backgrounds</span></h1>
      <p class="sub">Make your images transparent in seconds. No account needed.</p>
    </section>

    <section class="workspace">
      <div id="dropzone" class="dropzone">
        <div class="upload-icon">↑</div>
        <h2>Upload an image</h2>
        <p>Drag and drop your photo here, or choose a file</p>
        <label class="choose-btn" for="fileInput">Choose image</label>
        <input id="fileInput" type="file" accept="image/png,image/jpeg,image/webp" hidden />
        <small>JPG, PNG or WEBP · Best with clear subjects</small>
      </div>

      <div id="editor" class="editor hidden">
        <div class="preview-grid">
          <div class="preview-card">
            <div class="preview-heading">Original</div>
            <div class="preview-stage"><img id="originalPreview" alt="Original image"></div>
          </div>
          <div class="preview-card">
            <div class="preview-heading">Background removed</div>
            <div class="preview-stage checker"><img id="resultPreview" alt="Background removed result"></div>
          </div>
        </div>
        <div class="actions">
          <button id="removeBtn" class="primary">✂ Remove background</button>
          <button id="downloadBtn" class="secondary" disabled>↓ Download transparent PNG</button>
        </div>
        <div class="color-tools">
          <span>Preview background:</span>
          <button class="swatch selected" data-color="transparent" aria-label="Transparent"></button>
          <button class="swatch white" data-color="#ffffff" aria-label="White"></button>
          <button class="swatch blue" data-color="#dbeafe" aria-label="Light blue"></button>
          <button class="swatch pink" data-color="#fce7f3" aria-label="Light pink"></button>
          <label class="custom-color">Custom <input id="bgColor" type="color" value="#e5e7eb"></label>
          <button id="downloadBgBtn" class="text-btn" disabled>Download with background</button>
        </div>
        <p id="status" class="status" role="status">Choose “Remove background” to start.</p>
        <button id="resetBtn" class="reset">Choose another image</button>
      </div>
    </section>
    <section class="steps">
      <h2>How it works</h2>
      <div class="step-list">
        <article><b>01</b><h3>Upload</h3><p>Choose a photo from your device.</p></article>
        <article><b>02</b><h3>Remove</h3><p>AI detects the subject and separates it.</p></article>
        <article><b>03</b><h3>Download</h3><p>Save your transparent PNG.</p></article>
      </div>
    </section>
    <footer>© <span id="year"></span> Remove BG · Your photos stay on your device.</footer>
  </main>
`;

const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

function clearUrls() {
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  originalUrl = resultUrl = null;
}
function loadFile(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    $("status").textContent = "Please choose a JPG, PNG or WEBP image.";
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    $("status").textContent = "This starter version supports images up to 12 MB.";
    return;
  }
  clearUrls();
  inputFile = file;
  resultBlob = null;
  originalUrl = URL.createObjectURL(file);
  $("originalPreview").src = originalUrl;
  $("resultPreview").removeAttribute("src");
  $("editor").classList.remove("hidden");
  $("dropzone").classList.add("hidden");
  $("downloadBtn").disabled = true;
  $("downloadBgBtn").disabled = true;
  $("status").textContent = "Ready. Press Remove background.";
  $("removeBtn").disabled = false;
}
$("fileInput").addEventListener("change", e => loadFile(e.target.files[0]));
const dz = $("dropzone");
dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("dragover"); });
dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
dz.addEventListener("drop", e => {
  e.preventDefault(); dz.classList.remove("dragover"); loadFile(e.dataTransfer.files[0]);
});

$("removeBtn").addEventListener("click", async () => {
  if (!inputFile) return;
  const btn = $("removeBtn");
  btn.disabled = true;
  $("downloadBtn").disabled = true;
  $("downloadBgBtn").disabled = true;
  $("status").textContent = "Loading AI model and processing… First run may take longer.";
  try {
    resultBlob = await removeBackground(inputFile, {
      progress: (key, current, total) => {
        if (total) $("status").textContent = `Preparing AI model… ${Math.round(current / total * 100)}%`;
      }
    });
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(resultBlob);
    $("resultPreview").src = resultUrl;
    $("downloadBtn").disabled = false;
    $("downloadBgBtn").disabled = false;
    $("status").textContent = "Done! Your transparent image is ready.";
  } catch (err) {
    console.error(err);
    $("status").textContent = "Could not process this image. Try a smaller image or a modern browser, then try again.";
  } finally {
    btn.disabled = false;
  }
});

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
$("downloadBtn").addEventListener("click", () => {
  if (resultBlob) downloadBlob(resultBlob, "remove-bg-transparent.png");
});
async function makeBackground(color) {
  if (!resultBlob) return;
  const image = new Image();
  const tempUrl = URL.createObjectURL(resultBlob);
  image.src = tempUrl;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (color !== "transparent") { ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(image, 0, 0);
  URL.revokeObjectURL(tempUrl);
  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}
document.querySelectorAll(".swatch").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".swatch").forEach(x => x.classList.remove("selected"));
  btn.classList.add("selected");
  const color = btn.dataset.color;
  $("resultPreview").parentElement.style.background = color === "transparent" ? "" : color;
}));
$("bgColor").addEventListener("input", e => {
  document.querySelectorAll(".swatch").forEach(x => x.classList.remove("selected"));
  $("resultPreview").parentElement.style.background = e.target.value;
});
$("downloadBgBtn").addEventListener("click", async () => {
  const selected = document.querySelector(".swatch.selected");
  const color = selected ? selected.dataset.color : $("bgColor").value;
  const blob = await makeBackground(color);
  if (blob) downloadBlob(blob, "remove-bg-image.png");
});
$("resetBtn").addEventListener("click", () => {
  clearUrls(); inputFile = resultBlob = null;
  $("fileInput").value = "";
  $("editor").classList.add("hidden");
  $("dropzone").classList.remove("hidden");
  $("status").textContent = "";
});
