const PIN_CODE = "aden";
const STORAGE_KEY = "berry_bucket_tulip_only_v1";
const DEFAULT_NOTE =
  "happy holiday dan semangat buat besok ujian nya, btw maaf ya beberapa bulan lalu suka cuekin kamu, marahin kamu sekarang aku sadar kalo aku ga layak untuk mu karna sifat ku kyk gitu andai kita bisa mengulang dari awal lg kalo kamu mau jadi ku akan tetap stay disini menunggu hati mu terbuka lagi kalo nggak juga gpp :) b ku bikin ini cmn biar hubungan teman kita ga asing aja";
const DEFAULT_PLANTS = [
  { seed: "🌱", sprout: "🌿", bloom: "🌷", label: "Tulip", stage: 0 }
];

const pinView = document.getElementById("pin-view");
const bucketView = document.getElementById("bucket-view");
const pinForm = document.getElementById("pin-form");
const pinInput = document.getElementById("pin-input");
const pinMsg = document.getElementById("pin-msg");
const hintBtn = document.getElementById("hint-btn");

const bucketWrap = document.querySelector(".bucket-wrap");
const bucketFlowers = document.getElementById("bucket-flowers");
const waterEffect = document.getElementById("water-effect");
const waterBtn = document.getElementById("water-btn");
const summaryList = document.getElementById("summary-list");
const seedButtons = document.querySelectorAll("button[data-bloom]");
const resetBtn = document.getElementById("reset-btn");
const noteInput = document.getElementById("note-input");
const saveBtn = document.getElementById("save-btn");
const copyLinkBtn = document.getElementById("copy-link-btn");
const saveMsg = document.getElementById("save-msg");
const bloomMessageCard = document.getElementById("bloom-message-card");
const bloomMessageText = document.getElementById("bloom-message-text");

let plants = DEFAULT_PLANTS.map((p) => ({ ...p }));
let note = DEFAULT_NOTE;
let wrongAttempts = 0;
let waterTimer = null;

function createPlantFromBloom(bloomEmoji, customLabel) {
  const presets = {
    "🌷": { seed: "🌱", sprout: "🌿", bloom: "🌷", label: "Tulip" },
    "🍓": { seed: "🍓", sprout: "🍓", bloom: "🍓", label: "Stroberi" },
    "🎀": { seed: "🎀", sprout: "🎀", bloom: "🎀", label: "Pita" }
  };
  const chosen = presets[bloomEmoji] || {
    seed: "🌱",
    sprout: "🌿",
    bloom: "🌷",
    label: customLabel || "Tulip"
  };
  return { ...chosen, stage: 0 };
}

function getStageVisual(plant) {
  if (plant.stage <= 0) {
    return { icon: plant.seed, text: "Bibit" };
  }
  if (plant.stage === 1) {
    return { icon: plant.sprout, text: "Tumbuh" };
  }
  return { icon: plant.bloom, text: "Mekar" };
}

function hasTulipBloomed() {
  return plants.some((p) => p.bloom === "🌷" && p.stage >= 2);
}

function loadData() {
  const params = new URLSearchParams(window.location.search);
  const urlNote = params.get("note");
  const urlItems = params.get("items");

  if (urlNote || urlItems) {
    if (urlNote) note = urlNote;
    if (urlItems) {
      const parsed = urlItems.split(",").filter(Boolean).map((entry) => {
        const [emoji, stageStr] = entry.split(":");
        const p = createPlantFromBloom(emoji);
        const st = Number(stageStr);
        p.stage = Number.isFinite(st) ? Math.max(0, Math.min(2, st)) : 0;
        return p;
      });
      if (parsed.length) plants = parsed;
    }
    saveData();
  } else {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.plants)) {
          plants = parsed.plants.map((p) => ({
            seed: p.seed || "🌱",
            sprout: p.sprout || "🌿",
            bloom: p.bloom || "🌷",
            label: p.label || "Tulip",
            stage: Math.max(0, Math.min(2, Number(p.stage) || 0))
          }));
        }
        if (typeof parsed.note === "string" && parsed.note.trim()) {
          note = parsed.note;
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  noteInput.value = note;
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ plants, note }));
  } catch (e) {
    console.error(e);
  }
}

function showSaveNotice(text) {
  saveMsg.textContent = text;
  setTimeout(() => {
    if (saveMsg.textContent === text) saveMsg.textContent = "";
  }, 2400);
}

function triggerWaterSplash() {
  clearTimeout(waterTimer);
  waterEffect.classList.remove("hidden", "active");
  bucketWrap.classList.remove("watering");

  void waterEffect.offsetWidth;

  waterEffect.classList.add("active");
  bucketWrap.classList.add("watering");

  waterTimer = setTimeout(() => {
    waterEffect.classList.remove("active");
    waterEffect.classList.add("hidden");
    bucketWrap.classList.remove("watering");
  }, 1050);
}

function renderAll() {
  bucketFlowers.innerHTML = "";
  summaryList.innerHTML = "";

  if (plants.length === 0) {
    bucketFlowers.innerHTML = '<span class="muted">Bucket kosong. Tambah bibit tulip lalu klik Siram.</span>';
  } else {
    plants.forEach((plant, idx) => {
      const visual = getStageVisual(plant);

      const slot = document.createElement("div");
      slot.className = `plant-slot stage-${plant.stage}`;
      slot.title = `${plant.label} (${visual.text}) — klik untuk hapus`;

      const iconEl = document.createElement("span");
      iconEl.className = "plant-emoji";
      iconEl.textContent = visual.icon;

      const tagEl = document.createElement("span");
      tagEl.className = "stage-tag";
      tagEl.textContent = visual.text;

      slot.appendChild(iconEl);
      slot.appendChild(tagEl);

      slot.addEventListener("click", () => {
        plants.splice(idx, 1);
        saveData();
        renderAll();
      });

      bucketFlowers.appendChild(slot);
    });

    const totals = {};
    plants.forEach((plant) => {
      const visual = getStageVisual(plant);
      const key = `${visual.icon} ${plant.label} (${visual.text})`;
      totals[key] = (totals[key] || 0) + 1;
    });

    Object.entries(totals).forEach(([key, count]) => {
      const li = document.createElement("li");
      li.textContent = `${key} x${count}`;
      summaryList.appendChild(li);
    });
  }

  if (hasTulipBloomed()) {
    bloomMessageText.textContent = `"${note}"`;
    bloomMessageCard.classList.remove("hidden");
  } else {
    bloomMessageCard.classList.add("hidden");
  }
}

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const guess = pinInput.value.trim().toLowerCase();

  if (guess === PIN_CODE) {
    pinView.classList.add("hidden");
    bucketView.classList.remove("hidden");
    loadData();
    renderAll();
  } else {
    wrongAttempts += 1;
    pinInput.value = "";
    pinMsg.textContent = wrongAttempts >= 2
      ? "Clue: 4 huruf, mulai 'a' dan akhir 'n'"
      : "PIN belum cocok, coba lagi.";
  }
});

hintBtn.addEventListener("click", () => {
  pinMsg.textContent = "Clue: 4 huruf, mulai 'a' dan akhir 'n'";
  pinInput.focus();
});

seedButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const newPlant = createPlantFromBloom(btn.dataset.bloom, btn.dataset.label);
    plants.push(newPlant);
    saveData();
    renderAll();
  });
});

waterBtn.addEventListener("click", () => {
  if (plants.length === 0) {
    showSaveNotice("Tambahkan bibit tulip dulu sebelum menyiram.");
    return;
  }

  triggerWaterSplash();
  plants = plants.map((p) => ({
    ...p,
    stage: Math.min(2, p.stage + 1)
  }));
  saveData();
  renderAll();

  if (hasTulipBloomed()) {
    showSaveNotice("Tulip mekar dan pesannya keluar.");
  } else {
    showSaveNotice("Disiram! Bibit mulai tumbuh.");
  }
});

resetBtn.addEventListener("click", () => {
  plants = [];
  saveData();
  renderAll();
});

saveBtn.addEventListener("click", () => {
  const clean = noteInput.value.trim();
  note = clean || DEFAULT_NOTE;
  saveData();
  renderAll();
  showSaveNotice("Pesan tersimpan.");
});

copyLinkBtn.addEventListener("click", async () => {
  const clean = noteInput.value.trim();
  if (clean) {
    note = clean;
    saveData();
    renderAll();
  }

  const shareUrl = new URL(window.location.origin + window.location.pathname);
  shareUrl.searchParams.set("note", note);
  if (plants.length) {
    shareUrl.searchParams.set("items", plants.map((p) => `${p.bloom}:${p.stage}`).join(","));
  }

  try {
    await navigator.clipboard.writeText(shareUrl.toString());
    showSaveNotice("Link tersalin.");
  } catch {
    prompt("Salin link ini:", shareUrl.toString());
  }
});
