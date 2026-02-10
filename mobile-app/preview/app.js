const state = {
  screen: "login",
  tasks: [
    { id: 1, title: "Biology midterm review", deadline: "Feb 16", hours: 6, difficulty: "Hard" },
    { id: 2, title: "Calculus problem set", deadline: "Feb 12", hours: 3, difficulty: "Medium" },
  ],
  schedule: [],
  aiOutput: "AI-generated notes will appear here.",
  premium: false,
  progress: { rate: 82, risk: "Medium", upcoming: 2, overdue: 0 },
  chat: [
    { id: 1, role: "assistant", text: "Hi! Ask me anything about your study plan." },
  ],
};

function loadState() {
  try {
    const cached = JSON.parse(localStorage.getItem("studyflow_demo") || "{}");
    if (cached.tasks) state.tasks = cached.tasks;
    if (cached.chat) state.chat = cached.chat;
    if (cached.premium !== undefined) state.premium = cached.premium;
  } catch {
    // ignore
  }
}

function saveState() {
  localStorage.setItem("studyflow_demo", JSON.stringify({
    tasks: state.tasks,
    chat: state.chat,
    premium: state.premium,
  }));
}

function initBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const group = new THREE.Group();
  scene.add(group);

  const geometry = new THREE.TorusKnotGeometry(0.6, 0.18, 128, 16);
  const material = new THREE.MeshStandardMaterial({
    color: 0xf9b208,
    metalness: 0.4,
    roughness: 0.25,
    emissive: 0x2f5d62,
    emissiveIntensity: 0.2,
  });
  const knot = new THREE.Mesh(geometry, material);
  group.add(knot);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const light = new THREE.DirectionalLight(0xffffff, 1.2);
  light.position.set(2, 2, 3);
  scene.add(light);

  camera.position.z = 3.2;

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", onResize);

  function animate() {
    knot.rotation.x += 0.003;
    knot.rotation.y += 0.004;
    knot.rotation.z += 0.002;
    group.position.y = Math.sin(Date.now() * 0.0006) * 0.1;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

function $(sel) {
  return document.querySelector(sel);
}

function showScreen(name) {
  state.screen = name;
  document.querySelectorAll("[data-screen]").forEach((el) => {
    el.classList.toggle("hidden", el.dataset.screen !== name);
  });
  document.querySelectorAll("[data-tab]").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === name);
  });
  if (name === "tasks") renderTasks();
  if (name === "scheduler") renderSchedule();
  if (name === "tools") renderAI();
  if (name === "progress") renderProgress();
  if (name === "tutor") renderChat();
}

function renderTasks() {
  const list = $("#taskList");
  list.innerHTML = "";
  state.tasks.forEach((task) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${task.title}</h3>
      <p>Deadline: ${task.deadline}</p>
      <p>Study time: ${task.hours} hrs</p>
      <p>Difficulty: ${task.difficulty}</p>
      <div class="actions">
        <button class="btn ghost" data-edit="${task.id}">Edit</button>
        <button class="btn danger" data-delete="${task.id}">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
  saveState();
}

function renderSchedule() {
  const list = $("#scheduleList");
  if (state.schedule.length === 0) {
    state.schedule = state.tasks.map((task, idx) => ({
      id: idx + 1,
      label: `${task.title} (${Math.max(1, Math.round(task.hours / 2))}h)`,
      time: ["Mon 7:00 PM", "Tue 6:00 PM", "Wed 7:30 PM"][idx % 3],
    }));
  }
  list.innerHTML = "";
  state.schedule.forEach((block) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${block.label}</h3>
      <p>${block.time}</p>
      <button class="btn ghost">Sync to calendar</button>
    `;
    list.appendChild(card);
  });
}

function renderAI() {
  $("#aiOutput").textContent = state.aiOutput;
  const badge = $("#premiumBadge");
  if (badge) {
    badge.textContent = state.premium ? "Premium unlocked" : "Premium locked";
  }
  saveState();
}

function renderProgress() {
  $("#progressRate").textContent = `${state.progress.rate}%`;
  $("#progressMeta").textContent = `Upcoming tasks: ${state.progress.upcoming} • Overdue: ${state.progress.overdue}`;
  $("#progressRisk").textContent = state.progress.risk;
  $("#progressBar").style.width = `${Math.max(10, 100 - state.progress.rate)}%`;
}

function renderChat() {
  const thread = $("#chatThread");
  thread.innerHTML = "";
  state.chat.forEach((msg) => {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${msg.role}`;
    bubble.textContent = msg.text;
    thread.appendChild(bubble);
  });
  saveState();
}

function addTaskFromForm() {
  const title = $("#taskTitle").value.trim();
  const deadline = $("#taskDeadline").value.trim();
  const hours = Number($("#taskHours").value.trim());
  const difficulty = $("#taskDifficulty").value.trim() || "Medium";
  if (!title || !deadline || !hours) return;
  const id = state.tasks.length ? Math.max(...state.tasks.map((t) => t.id)) + 1 : 1;
  state.tasks.push({ id, title, deadline, hours, difficulty });
  $("#taskTitle").value = "";
  $("#taskDeadline").value = "";
  $("#taskHours").value = "";
  $("#taskDifficulty").value = "";
  showScreen("tasks");
}

function sendChat() {
  const input = $("#chatInput");
  if (!input.value.trim()) return;
  if (!state.premium) {
    state.chat.push({ id: Date.now(), role: "assistant", text: "Upgrade to Premium to use the Tutor." });
    renderChat();
    return;
  }
  state.chat.push({ id: Date.now(), role: "user", text: input.value.trim() });
  state.chat.push({ id: Date.now() + 1, role: "assistant", text: "Got it. Let's break it into 3 blocks and review tomorrow." });
  input.value = "";
  renderChat();
}

function wireEvents() {
  $("#loginBtn").addEventListener("click", () => showScreen("tasks"));
  $("#createAccountBtn").addEventListener("click", () => showScreen("signup"));
  $("#backToLogin").addEventListener("click", () => showScreen("login"));
  $("#signupBtn").addEventListener("click", () => showScreen("tasks"));
  $("#addTaskBtn").addEventListener("click", () => showScreen("add"));
  $("#cancelTaskBtn").addEventListener("click", () => showScreen("tasks"));
  $("#saveTaskBtn").addEventListener("click", addTaskFromForm);
  $("#resyncBtn").addEventListener("click", () => renderSchedule());
  $("#upgradeBtn").addEventListener("click", upgradePremium);
  $("#summarizeBtn").addEventListener("click", () => {
    if (!state.premium) return;
    state.aiOutput = "• Key idea: Active recall boosts memory.\n• Tip: Study in 25–30 min blocks.";
    renderAI();
  });
  $("#flashcardsBtn").addEventListener("click", () => {
    if (!state.premium) return;
    state.aiOutput = "Q: What is osmosis?\nA: Movement of water across a membrane.";
    renderAI();
  });
  $("#questionsBtn").addEventListener("click", () => {
    if (!state.premium) return;
    state.aiOutput = "• Explain the stages of mitosis.\n• Solve 2x + 5 = 17.";
    renderAI();
  });
  $("#chatSend").addEventListener("click", sendChat);

  document.body.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.dataset.delete) {
      const id = Number(target.dataset.delete);
      state.tasks = state.tasks.filter((t) => t.id !== id);
      renderTasks();
    }
  });

  document.body.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const tab = target.closest("[data-tab]");
    if (!tab) return;
    const tabName = tab.getAttribute("data-tab");
    if (tabName) showScreen(tabName);
  });
}

window.showScreen = showScreen;
window.toggleScreenshotMode = function () {
  document.body.classList.toggle("screenshot-mode");
};

wireEvents();
loadState();
showScreen("login");
initBackground();
