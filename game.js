import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

// =============================================================================
// CONSTANTS & CONFIG
// =============================================================================
const ARENA_SIZE = 320;
const ARENA_HALF = ARENA_SIZE / 2;

const PLAYER_EYE_HEIGHT = 1.72;
const CROUCH_EYE_HEIGHT = 1.02;
const PRONE_EYE_HEIGHT = 0.46;
const PLAYER_RADIUS = 0.52;
const WALK_SPEED = 9.0;
const SPRINT_SPEED = 13.5;
const CROUCH_SPEED = 5.4;
const PRONE_SPEED = 3.2;
const JUMP_VELOCITY = 8.2;
const GRAVITY = 22.0;
const MOUSE_SENSITIVITY = 0.0021;

const TPS_CAM_DIST = 4.5;
const TPS_SHOULDER_OFFSET = 0.78;
const TPS_CAM_HEIGHT_OFFSET = 0.52;

const MAX_AMMO = 20;
const FIRE_COOLDOWN = 0.16;
const RELOAD_TIME = 1.25;
const BULLET_SPEED = 92;

const MAX_HEALTH = 100;
const KILLS_PER_WAVE = 7;
const BEST_SCORE_KEY = "wildwood_best_score_v1";

// =============================================================================
// DOM REFERENCES
// =============================================================================
const canvas = document.getElementById("game-canvas");
const hudEl = document.getElementById("hud");
const scoreEl = document.getElementById("score-value");
const waveEl = document.getElementById("wave-value");
const killsEl = document.getElementById("kills-value");
const comboBadgeEl = document.getElementById("combo-badge");
const healthEl = document.getElementById("health-value");
const healthBarEl = document.getElementById("health-bar");
const ammoEl = document.getElementById("ammo-value");
const ammoMaxEl = document.getElementById("ammo-max");
const reloadHintEl = document.getElementById("reload-hint");
const crosshairEl = document.getElementById("crosshair");
const sniperScopeEl = document.getElementById("sniper-scope");
const hitmarkerEl = document.getElementById("hitmarker");
const toastEl = document.getElementById("toast");
const damageVignetteEl = document.getElementById("damage-vignette");
const muzzleVignetteEl = document.getElementById("muzzle-vignette");

const startScreenEl = document.getElementById("start-screen");
const pauseScreenEl = document.getElementById("pause-screen");
const gameoverScreenEl = document.getElementById("gameover-screen");
const playBtn = document.getElementById("play-btn");
const resumeBtn = document.getElementById("resume-btn");
const pauseRestartBtn = document.getElementById("pause-restart-btn");
const leaveGameBtn = document.getElementById("leave-game-btn");
const restartBtn = document.getElementById("restart-btn");
const gameoverMenuBtn = document.getElementById("gameover-menu-btn");
const menuBestScoreEl = document.getElementById("menu-best-score");

const finalScoreEl = document.getElementById("final-score");
const finalBestEl = document.getElementById("final-best");
const finalKillsEl = document.getElementById("final-kills");
const finalWaveEl = document.getElementById("final-wave");
const finalAccuracyEl = document.getElementById("final-accuracy");
const finalHeadshotsEl = document.getElementById("final-headshots");

// Multiplayer DOM refs
const playerNameInput = document.getElementById("player-name-input");
const mpActionsEl = document.getElementById("mp-actions");
const mpJoinRowEl = document.getElementById("mp-join-row");
const hostBtn = document.getElementById("host-btn");
const roomCodeInput = document.getElementById("room-code-input");
const joinBtn = document.getElementById("join-btn");
const mpLobbyEl = document.getElementById("mp-lobby");
const lobbyRoomCodeEl = document.getElementById("lobby-room-code");
const copyCodeBtn = document.getElementById("copy-code-btn");
const lobbyPlayersEl = document.getElementById("lobby-players");
const lobbyStartBtn = document.getElementById("lobby-start-btn");
const lobbyLeaveBtn = document.getElementById("lobby-leave-btn");
const mpStatusEl = document.getElementById("mp-status");
const coopHudBadgeEl = document.getElementById("coop-hud-badge");
const hudRoomCodeEl = document.getElementById("hud-room-code");
const hudPlayerCountEl = document.getElementById("hud-player-count");

// Room Setup, Mode, Team PvP & Respawn DOM refs
const storyHudTopEl = document.getElementById("story-hud-top");
const coopHudTopEl = document.getElementById("coop-hud-top");
const redScoreEl = document.getElementById("red-score-value");
const blueScoreEl = document.getElementById("blue-score-value");
const coopRoomLabelEl = document.getElementById("coop-room-label");
const matchTimerEl = document.getElementById("match-timer-value");

const hostSetupBoxEl = document.getElementById("host-setup-box");
const roomNameInput = document.getElementById("room-name-input");
const roomModeSelect = document.getElementById("room-mode-select");
const roomTimeSelect = document.getElementById("room-time-select");
const confirmHostBtn = document.getElementById("confirm-host-btn");
const cancelHostBtn = document.getElementById("cancel-host-btn");

const lobbyRoomNameEl = document.getElementById("lobby-room-name");
const lobbyTimeBadgeEl = document.getElementById("lobby-time-badge");
const lobbyModeCoopBtn = document.getElementById("lobby-mode-coop");
const lobbyModeStoryBtn = document.getElementById("lobby-mode-story");
const teamPickerBoxEl = document.getElementById("team-picker-box");
const pickTeamRedBtn = document.getElementById("pick-team-red");
const pickTeamBlueBtn = document.getElementById("pick-team-blue");

const respawnOverlayEl = document.getElementById("respawn-overlay");
const respawnCountdownEl = document.getElementById("respawn-countdown");
const gameoverBadgeEl = document.getElementById("gameover-badge");
const gameoverTitleEl = document.getElementById("gameover-title");
const killFeedEl = document.getElementById("kill-feed");
const medkitCountEl = document.getElementById("medkit-count");
const medkitKeyHintEl = document.getElementById("medkit-key-hint");
const grenadeCountEl = document.getElementById("grenade-count");
const grenadeKeyHintEl = document.getElementById("grenade-key-hint");
const glooCountEl = document.getElementById("gloo-count");
const glooKeyHintEl = document.getElementById("gloo-key-hint");

const MAX_MEDKITS = 2;
const MEDKIT_HEAL = 50;
let medkits = MAX_MEDKITS;

const MAX_GRENADES = 2;
const GRENADE_BLAST_RADIUS = 9.0;
const GRENADE_MAX_DAMAGE = 130;
let grenadesCount = MAX_GRENADES;
let holdingGrenade = false;
const activeGrenades = []; // { mesh, led, vel, fuse, isLocal, ownerTeam, ownerName, ownerId }

const MAX_GLOO_WALLS = 3;
let glooWallsCount = MAX_GLOO_WALLS;
let holdingGlooWall = false;
const activeGlooWalls = []; // { mesh, collider, life }

function addKillFeed(killer, victim, isHeadshot) {
  if (!killFeedEl) return;
  const el = document.createElement("div");
  el.className = "kf-entry" + (isHeadshot ? " hs" : "");
  const kSpan = document.createElement("span");
  kSpan.textContent = killer;
  const badge = document.createElement("span");
  badge.className = "kf-badge";
  badge.textContent = isHeadshot ? "⌖ HEADSHOT" : "BODYSHOT";
  const vSpan = document.createElement("span");
  vSpan.className = "kf-victim";
  vSpan.textContent = victim;
  el.appendChild(kSpan);
  el.appendChild(badge);
  el.appendChild(vSpan);
  killFeedEl.prepend(el);
  while (killFeedEl.children.length > 5) {
    killFeedEl.removeChild(killFeedEl.lastChild);
  }
  setTimeout(() => {
    el.remove();
  }, 5000);
}

// Weapon loadout DOM refs
const slot1Select = document.getElementById("slot1-select");
const slot2Select = document.getElementById("slot2-select");
const slot1PreviewEl = document.getElementById("slot1-preview");
const slot2PreviewEl = document.getElementById("slot2-preview");
const mapSelect = document.getElementById("map-select");
const roomMapSelect = document.getElementById("room-map-select");

function normalizeMapName(val) {
  return val === "building" || val === "warehouse" ? val : "forest";
}
let currentMap = normalizeMapName(localStorage.getItem("wildwood_selected_map"));
if (mapSelect) {
  mapSelect.value = currentMap;
  mapSelect.addEventListener("change", () => {
    currentMap = normalizeMapName(mapSelect.value);
    localStorage.setItem("wildwood_selected_map", currentMap);
    if (roomMapSelect) roomMapSelect.value = currentMap;
  });
}
if (roomMapSelect) {
  roomMapSelect.value = currentMap;
  roomMapSelect.addEventListener("change", () => {
    currentMap = normalizeMapName(roomMapSelect.value);
    localStorage.setItem("wildwood_selected_map", currentMap);
    if (mapSelect) mapSelect.value = currentMap;
  });
}
const minimapCanvas = document.getElementById("minimap");
const minimapCtx = minimapCanvas ? minimapCanvas.getContext("2d") : null;
const scoreboardEl = document.getElementById("scoreboard");
const sbBodyEl = document.getElementById("sb-body");
let tabHeld = false;
const charBoyBtn = document.getElementById("char-boy-btn");
const charGirlBtn = document.getElementById("char-girl-btn");
const charPrevBtn = document.getElementById("char-prev-btn");
const charNextBtn = document.getElementById("char-next-btn");
const charNavLabelEl = document.getElementById("char-nav-label");

let myGender = localStorage.getItem("wildwood_character_gender") === "girl" ? "girl" : "boy";

// Crisp vector weapon preview illustrations (zero external image loading!)
const WEAPON_SVGS = {
  smg: `<svg viewBox="0 0 120 46" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Collapsible MP5 wire stock -->
    <rect x="4" y="16" width="5" height="14" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="1"/>
    <rect x="9" y="16.5" width="20" height="3.2" rx="1" fill="#334155"/>
    <!-- Upper receiver & drum rear sight -->
    <rect x="27" y="12" width="44" height="11" rx="2" fill="#111827" stroke="#64748b" stroke-width="1"/>
    <rect x="33" y="8.5" width="6" height="4" rx="1" fill="#475569"/>
    <!-- Lower grip & trigger guard -->
    <path d="M31 23 L26 39 L36 39 L40 23 Z" fill="#111827" stroke="#475569" stroke-width="1"/>
    <path d="M40 23 L40 30 L50 30 L50 23" stroke="#475569" stroke-width="1.6" fill="none"/>
    <!-- Iconic curved MP5 banana magazine -->
    <path d="M53 23 L60 23 L70 40 L63 42 Z" fill="#1f2937" stroke="#64748b" stroke-width="1"/>
    <!-- Quad-rail handguard -->
    <rect x="64" y="13.5" width="32" height="9" rx="1.5" fill="#111827" stroke="#64748b" stroke-width="1"/>
    <line x1="66" y1="18" x2="94" y2="18" stroke="#475569" stroke-width="1.2" stroke-dasharray="2.5 2"/>
    <line x1="66" y1="22.8" x2="94" y2="22.8" stroke="#64748b" stroke-width="1.4" stroke-dasharray="2.2 1.8"/>
    <!-- Hooded ring front sight & short compact barrel -->
    <rect x="96" y="15.5" width="16" height="4.5" rx="1" fill="#1f2937" stroke="#94a3b8" stroke-width="0.9"/>
    <circle cx="96" cy="11.5" r="3.2" fill="none" stroke="#94a3b8" stroke-width="1.4"/>
    <rect x="94.5" y="14" width="3" height="2" fill="#64748b"/>
  </svg>`,
  shotgun: `<svg viewBox="0 0 120 46" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Classic dark walnut angled wooden stock -->
    <path d="M5 24 L31 19 L38 25 L26 28 L8 35 Z" fill="#5c4030" stroke="#8b6b56" stroke-width="0.9"/>
    <rect x="3" y="23.5" width="4" height="12" rx="1" transform="rotate(-11 5 29)" fill="#2c1e16"/>
    <!-- Brushed steel boxy flat receiver & trigger guard -->
    <rect x="32" y="14.5" width="31" height="11" rx="1.2" fill="#52585e" stroke="#94a3b8" stroke-width="1"/>
    <path d="M36 25.5 L35 30 L43 30 L45 25.5" stroke="#94a3b8" stroke-width="1.5" fill="none"/>
    <!-- Twin stacked upper barrel + lower magazine tube + front clamp -->
    <rect x="63" y="14.5" width="51" height="4.8" rx="0.8" fill="#64748b" stroke="#cbd5e1" stroke-width="0.8"/>
    <rect x="63" y="20.2" width="46" height="4.2" rx="0.8" fill="#475569"/>
    <rect x="106" y="14.5" width="3.5" height="9.8" rx="0.6" fill="#334155"/>
    <!-- Front bead sight -->
    <circle cx="111.5" cy="13.5" r="1.4" fill="#e2e8f0"/>
    <!-- Ribbed dark wood pump-action forend -->
    <rect x="66" y="19.5" width="25" height="7.8" rx="1.8" fill="#4a3123" stroke="#7c5a44" stroke-width="0.9"/>
    <line x1="70" y1="19.8" x2="70" y2="27" stroke="#2c1d14" stroke-width="1.2"/>
    <line x1="74" y1="19.8" x2="74" y2="27" stroke="#2c1d14" stroke-width="1.2"/>
    <line x1="78" y1="19.8" x2="78" y2="27" stroke="#2c1d14" stroke-width="1.2"/>
    <line x1="82" y1="19.8" x2="82" y2="27" stroke="#2c1d14" stroke-width="1.2"/>
    <line x1="86" y1="19.8" x2="86" y2="27" stroke="#2c1d14" stroke-width="1.2"/>
  </svg>`,
  sniper: `<svg viewBox="0 0 120 46" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Extra-long heavy barrel & silver-accented muzzle brake -->
    <rect x="2" y="18.2" width="6" height="4.2" rx="0.8" fill="#1e293b" stroke="#cbd5e1" stroke-width="0.9"/>
    <rect x="5" y="18.5" width="2" height="3.6" fill="#e2e8f0"/>
    <rect x="8" y="19" width="44" height="2.6" rx="0.6" fill="#334155"/>
    <!-- Folded front bipod -->
    <rect x="33" y="22.8" width="18" height="2.2" rx="0.8" fill="#475569"/>
    <circle cx="33.5" cy="24" r="1.4" fill="#64748b"/>
    <circle cx="51" cy="24" r="1.4" fill="#64748b"/>
    <!-- Massive high-mag tactical scope with flared front bell & turrets -->
    <path d="M40 8 L52 11 L52 15.5 L40 17.5 Z" fill="#111827" stroke="#64748b" stroke-width="0.9"/>
    <rect x="52" y="11" width="26" height="4.5" rx="0.8" fill="#1f2937" stroke="#64748b" stroke-width="0.9"/>
    <rect x="61.5" y="7.8" width="4.5" height="3.4" rx="0.8" fill="#475569"/>
    <rect x="77" y="11.2" width="3" height="4.1" fill="#ef4444" opacity="0.65"/>
    <!-- Twin scope mount rings -->
    <rect x="54" y="15.4" width="3" height="3" fill="#475569"/>
    <rect x="68" y="15.4" width="3" height="3" fill="#475569"/>
    <!-- All-black AWM thumbhole chassis, straight mag, cheek riser & buttpad -->
    <path d="M35 19.5 L86 18 L86 24 L95 23 L114 21 L114 31 L106 31 L104 29 L93 30 L85 33 L78 33 L80 25 L71 25 L70 29 L62 29 L55 24 L35 22.5 Z" fill="#111827" stroke="#64748b" stroke-width="1"/>
    <!-- Iconic thumbhole cutout -->
    <ellipse cx="89.5" cy="27.2" rx="4.2" ry="3.1" fill="#0b1220" stroke="#475569" stroke-width="0.8"/>
    <!-- Raised cheek riser & rubber buttpad -->
    <rect x="97" y="19" width="12" height="2.4" rx="0.8" fill="#334155"/>
    <rect x="112" y="19.5" width="4.5" height="12.5" rx="1" fill="#1f2937" stroke="#475569" stroke-width="0.8"/>
    <!-- Rear monopod -->
    <line x1="108" y1="31" x2="108" y2="35" stroke="#64748b" stroke-width="1.6"/>
    <rect x="105.5" y="34.5" width="5" height="1.8" rx="0.5" fill="#94a3b8"/>
    <!-- Straight detachable magazine -->
    <rect x="57" y="24" width="10" height="8.5" rx="0.8" fill="#1f2937" stroke="#64748b" stroke-width="0.9"/>
  </svg>`,
  pistol: `<svg viewBox="0 0 120 46" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="12" width="52" height="12" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="1.2"/>
    <rect x="36" y="23" width="44" height="5" rx="1" fill="#334155"/>
    <path d="M36 27 L31 41 L44 41 L48 27 Z" fill="#8b5a2b" stroke="#c08457" stroke-width="1"/>
    <path d="M48 28 Q54 35 60 28" stroke="#94a3b8" stroke-width="1.8" fill="none"/>
    <rect x="86" y="14" width="6" height="5" rx="1" fill="#94a3b8"/>
    <rect x="37" y="9" width="6" height="3" rx="0.5" fill="#fde047"/>
  </svg>`,
};

function updateWeaponPreviews() {
  if (slot1PreviewEl && slot1Select) {
    slot1PreviewEl.innerHTML = WEAPON_SVGS[slot1Select.value] || WEAPON_SVGS.smg;
  }
  if (slot2PreviewEl && slot2Select) {
    slot2PreviewEl.innerHTML = WEAPON_SVGS[slot2Select.value] || WEAPON_SVGS.sniper;
  }
}

if (slot1Select) {
  slot1Select.addEventListener("change", () => {
    updateWeaponPreviews();
    if (typeof syncLoadoutFromUI === "function" && state === "menu") syncLoadoutFromUI();
  });
}
if (slot2Select) slot2Select.addEventListener("change", updateWeaponPreviews);
updateWeaponPreviews();
const hudSlot1El = document.getElementById("hud-slot-1");
const hudSlot2El = document.getElementById("hud-slot-2");
const weaponNameEl = document.getElementById("weapon-name");

// Settings DOM refs
const pauseMainPanelEl = document.getElementById("pause-main-panel");
const openSettingsBtn = document.getElementById("open-settings-btn");
const settingsPanelEl = document.getElementById("settings-panel");
const soundToggleBtn = document.getElementById("sound-toggle-btn");
const fullscreenToggleBtn = document.getElementById("fullscreen-toggle-btn");
const menuFullscreenBtn = document.getElementById("menu-fullscreen-btn");
const volumeSlider = document.getElementById("volume-slider");
const volumeValueEl = document.getElementById("volume-value");
const camTpsBtn = document.getElementById("cam-tps-btn");
const camFpsBtn = document.getElementById("cam-fps-btn");
const keybindsGridEl = document.getElementById("keybinds-grid");
const settingsResetBtn = document.getElementById("settings-reset-btn");
const settingsBackBtn = document.getElementById("settings-back-btn");

// =============================================================================
// SETTINGS (Sound, Camera Mode, Keybinds) — Saved to localStorage
// =============================================================================
const SETTINGS_KEY = "wildwood_settings_v1";
const DEFAULT_KEYBINDS = {
  forward: "KeyW",
  backward: "KeyS",
  left: "KeyA",
  right: "KeyD",
  jump: "Space",
  sprint: "ShiftLeft",
  crouch: "KeyC",
  prone: "KeyZ",
  heal: "KeyH",
  grenade: "KeyG",
  gloo: "KeyQ",
  pickup: "KeyF",
  reload: "KeyR",
  slot1: "Digit1",
  slot2: "Digit2",
};
const KEYBIND_LABELS = {
  forward: "Move Forward",
  backward: "Move Backward",
  left: "Move Left",
  right: "Move Right",
  jump: "Jump",
  sprint: "Sprint",
  crouch: "Crouch",
  prone: "Prone",
  heal: "Medkit (Heal)",
  grenade: "Grenade",
  gloo: "Gloo Wall",
  pickup: "Pickup Gun",
  reload: "Reload",
  slot1: "Weapon Slot 1",
  slot2: "Weapon Slot 2",
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) throw new Error("none");
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: parsed.soundEnabled !== false,
      volume: typeof parsed.volume === "number" ? Math.max(0, Math.min(1, parsed.volume)) : 0.8,
      cameraMode: "fps",
      keybinds: { ...DEFAULT_KEYBINDS, ...(parsed.keybinds || {}) },
    };
  } catch {
    return {
      soundEnabled: true,
      volume: 0.8,
      cameraMode: "fps",
      keybinds: { ...DEFAULT_KEYBINDS },
    };
  }
}

let settings = loadSettings();
let listeningAction = null;

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function formatKeyCode(code) {
  if (!code) return "?";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code === "Space") return "SPACE";
  if (code === "ShiftLeft" || code === "ShiftRight") return "SHIFT";
  if (code === "ControlLeft" || code === "ControlRight") return "CTRL";
  if (code === "AltLeft" || code === "AltRight") return "ALT";
  return code.toUpperCase();
}

function renderKeybindsUI() {
  if (!keybindsGridEl) return;
  keybindsGridEl.innerHTML = "";
  for (const action of Object.keys(DEFAULT_KEYBINDS)) {
    const row = document.createElement("div");
    row.className = "kb-row";
    const name = document.createElement("span");
    name.className = "kb-name";
    name.textContent = KEYBIND_LABELS[action];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kb-btn" + (listeningAction === action ? " listening" : "");
    btn.textContent = listeningAction === action ? "PRESS KEY…" : formatKeyCode(settings.keybinds[action]);
    btn.addEventListener("click", () => {
      listeningAction = listeningAction === action ? null : action;
      renderKeybindsUI();
    });
    row.appendChild(name);
    row.appendChild(btn);
    keybindsGridEl.appendChild(row);
  }
}

function syncSettingsUI() {
  soundToggleBtn.textContent = settings.soundEnabled ? "ON" : "OFF";
  volumeSlider.value = String(Math.round(settings.volume * 100));
  volumeValueEl.textContent = `${Math.round(settings.volume * 100)}%`;
  if (camTpsBtn) camTpsBtn.classList.toggle("active", false);
  if (camFpsBtn) camFpsBtn.classList.toggle("active", true);
  if (medkitKeyHintEl) medkitKeyHintEl.textContent = formatKeyCode(settings.keybinds.heal);
  if (grenadeKeyHintEl) grenadeKeyHintEl.textContent = formatKeyCode(settings.keybinds.grenade);
  if (glooKeyHintEl) glooKeyHintEl.textContent = formatKeyCode(settings.keybinds.gloo);
  renderKeybindsUI();
}

syncSettingsUI();

// =============================================================================
// WEAPON DEFINITIONS (SMG, Shotgun, Sniper, Pistol)
// =============================================================================
const WEAPONS = {
  smg: {
    id: "smg",
    name: "SMG",
    maxAmmo: 30,
    fireRate: 0.095,
    reloadTime: 1.2,
    damage: 24,
    headDamage: 46,
    pellets: 1,
    spread: 0.02,
    speed: 96,
    recoil: 0.55,
    zoomFov: 58,
    scale: [1.0, 1.0, 0.78],
    showScope: false,
  },
  shotgun: {
    id: "shotgun",
    name: "SHOTGUN",
    maxAmmo: 6,
    fireRate: 0.68,
    reloadTime: 1.45,
    damage: 20,
    headDamage: 34,
    pellets: 6,
    spread: 0.075,
    speed: 78,
    recoil: 1.5,
    zoomFov: 60,
    scale: [1.35, 1.25, 1.02],
    showScope: false,
  },
  sniper: {
    id: "sniper",
    name: "SNIPER",
    maxAmmo: 5,
    fireRate: 0.92,
    reloadTime: 1.55,
    damage: 115,
    headDamage: 220,
    pellets: 1,
    spread: 0.002,
    speed: 145,
    recoil: 1.7,
    zoomFov: 30,
    scale: [1.0, 1.05, 1.42],
    showScope: true,
  },
  pistol: {
    id: "pistol",
    name: "PISTOL",
    maxAmmo: 15,
    fireRate: 0.19,
    reloadTime: 0.85,
    damage: 34,
    headDamage: 68,
    pellets: 1,
    spread: 0.014,
    speed: 90,
    recoil: 0.65,
    zoomFov: 56,
    scale: [0.85, 0.9, 0.5],
    showScope: false,
  },
};

let loadout = ["smg", "sniper"];
let activeSlot = 0; // 0 or 1
let slotAmmo = [WEAPONS.smg.maxAmmo, WEAPONS.sniper.maxAmmo];
let isAiming = false;

function getActiveWeapon() {
  return WEAPONS[loadout[activeSlot]] || WEAPONS.smg;
}

var fpsViewReady = false; // var avoids ES-module TDZ before viewmodel setup!
function applyWeaponVisual() {
  const w = getActiveWeapon();
  weaponGroup.scale.set(1.12 * w.scale[0], 1.12 * w.scale[1], 1.12 * w.scale[2]);
  scope.visible = w.showScope;
  ammo = slotAmmo[activeSlot];
  weaponNameEl.textContent = w.name;
  ammoMaxEl.textContent = String(w.maxAmmo);
  hudSlot1El.textContent = `1 · ${WEAPONS[loadout[0]].name}`;
  hudSlot2El.textContent = `2 · ${WEAPONS[loadout[1]].name}`;
  hudSlot1El.classList.toggle("active", activeSlot === 0);
  hudSlot2El.classList.toggle("active", activeSlot === 1);
  if (fpsViewReady) syncFpsWeaponModel(w.id);
}

function updateScopeState() {
  const scoped = state === "playing" && isAiming && getActiveWeapon().id === "sniper";
  sniperScopeEl.classList.toggle("hidden", !scoped);
  crosshairEl.classList.toggle("hidden", scoped);
  playerRig.visible = false;
  if (fpsViewReady) {
    fpsViewGroup.visible = state === "playing" && !scoped && !isDead;
  }
  return scoped;
}

// Ghost preview mesh for placing Free Fire-style Ice Gloo Walls ([Q] -> [LMB])
const glooWallGeo = new THREE.BoxGeometry(4.4, 2.5, 0.48);
const glooGhostMat = new THREE.MeshBasicMaterial({
  color: 0x38bdf8,
  transparent: true,
  opacity: 0.42,
  depthWrite: false,
});
const glooSolidMat = new THREE.MeshStandardMaterial({
  color: 0x7dd3fc,
  emissive: 0x0284c7,
  emissiveIntensity: 0.18,
  roughness: 0.18,
  metalness: 0.25,
  transparent: true,
  opacity: 0.9,
});
let glooGhostMesh = null;

function ensureGlooGhostMesh() {
  if (!glooGhostMesh) {
    glooGhostMesh = new THREE.Mesh(glooWallGeo, glooGhostMat);
    glooGhostMesh.visible = false;
    scene.add(glooGhostMesh);
  }
  return glooGhostMesh;
}

function setHoldingGlooWall(on) {
  holdingGlooWall = !!on;
  const ghost = ensureGlooGhostMesh();
  if (holdingGlooWall) {
    holdingGrenade = false;
    if (typeof heldGrenadeMesh !== "undefined") heldGrenadeMesh.visible = false;
    isAiming = false;
    isReloading = false;
    updateScopeState();
  }
  weaponGroup.visible = !holdingGrenade && !holdingGlooWall;
  ghost.visible = holdingGlooWall;
}

function toggleHoldGlooWall() {
  if (state !== "playing" || isDead) return;
  if (holdingGlooWall) {
    setHoldingGlooWall(false);
    return;
  }
  if (glooWallsCount <= 0) {
    showToast("NO GLOO WALLS LEFT", false, 0.9);
    return;
  }
  setHoldingGlooWall(true);
  showToast("GLOO WALL READY — [LMB] PLACE", false, 1.1);
}

function spawnGlooWall(x, y, z, rotY, sendNet = false) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(glooWallGeo, glooSolidMat);
  wall.position.y = 1.25;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Crisp glowing top frost rim
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(4.46, 0.14, 0.54),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  rim.position.y = 2.5;
  g.add(rim);

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  scene.add(g);

  // Axis-aligned cover collider approximating rotated ice wall
  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  const bw = 4.4 * cos + 0.55 * sin;
  const bd = 4.4 * sin + 0.55 * cos;
  const collider = {
    minX: x - bw / 2,
    maxX: x + bw / 2,
    minY: y,
    maxY: y + 2.6,
    minZ: z - bd / 2,
    maxZ: z + bd / 2,
  };
  obstacles.push(collider);
  activeGlooWalls.push({ mesh: g, collider, life: 18.0 });

  spawnBurst(new THREE.Vector3(x, y + 1.1, z), 0xbae6fd, 10, 4.5, 6);
  sound._tone("triangle", 320, 640, 0.12, 0.12);

  if (sendNet && netMode !== "solo") {
    broadcast({ type: "glooPlace", x, y, z, rotY });
  }
}

function placeGlooWall() {
  if (state !== "playing" || isDead) return;
  if (glooWallsCount <= 0) return;
  glooWallsCount -= 1;
  const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const wx = playerPos.x + f.x * 3.4;
  const wz = playerPos.z + f.z * 3.4;
  const wy = Math.max(0, getHillHeightAt(wx, wz));
  spawnGlooWall(wx, wy, wz, yaw, true);
  setHoldingGlooWall(false);
  updateHUD();
}

function setHoldingGrenade(on) {
  holdingGrenade = !!on;
  if (holdingGrenade) {
    holdingGlooWall = false;
    if (glooGhostMesh) glooGhostMesh.visible = false;
  }
  weaponGroup.visible = !holdingGrenade && !holdingGlooWall;
  if (typeof heldGrenadeMesh !== "undefined") heldGrenadeMesh.visible = holdingGrenade;
  if (holdingGrenade) {
    isAiming = false;
    isReloading = false;
    updateScopeState();
  }
}

function toggleHoldGrenade() {
  if (state !== "playing" || isDead) return;
  if (holdingGrenade) {
    setHoldingGrenade(false);
    return;
  }
  if (grenadesCount <= 0) {
    showToast("NO GRENADES LEFT", false, 0.9);
    return;
  }
  setHoldingGrenade(true);
  showToast("GRENADE READY — [LMB] THROW", false, 1.1);
}

function switchWeaponSlot(slotIdx) {
  if (holdingGrenade) {
    setHoldingGrenade(false);
  }
  if (holdingGlooWall) {
    setHoldingGlooWall(false);
  }
  if (slotIdx === activeSlot && !isReloading) return;
  slotAmmo[activeSlot] = ammo;
  activeSlot = slotIdx;
  isAiming = false;
  isReloading = false;
  reloadTimer = 0;
  fireTimer = 0.12;
  applyWeaponVisual();
  updateScopeState();
  sound.reload(getActiveWeapon().id);
  updateHUD();
}

function syncLoadoutFromUI() {
  const w1 = slot1Select ? slot1Select.value : "smg";
  const w2 = slot2Select ? slot2Select.value : "sniper";
  loadout = [w1, w2];
  slotAmmo = [WEAPONS[w1].maxAmmo, WEAPONS[w2].maxAmmo];
  activeSlot = 0;
  applyWeaponVisual();
}

// =============================================================================
// REALISTIC PROCEDURAL AUDIO (Web Audio API)
// =============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        // Dynamics compressor keeps gunfire & explosions huge and punchy without clipping!
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.002;
        comp.release.value = 0.14;
        comp.connect(this.ctx.destination);
        this.master = comp;

        // Pre-generate crisp white noise buffer once for zero allocation lag
        const len = Math.floor(this.ctx.sampleRate * 1.5);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _tone(type, freqStart, freqEnd, duration, gainPeak = 0.14, delay = 0) {
    if (!this.ctx || !settings.soundEnabled || settings.volume <= 0) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak * settings.volume, t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master || this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _noise(duration, gainPeak = 0.16, filterFreq = 1800, filterType = "lowpass", delay = 0, q = 0.9, decayPow = 1.6) {
    if (!this.ctx || !settings.soundEnabled || settings.volume <= 0) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    if (this.noiseBuf && duration <= 1.45) {
      src.buffer = this.noiseBuf;
    } else {
      const len = Math.floor(this.ctx.sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decayPow);
      src.buffer = buf;
    }
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak * settings.volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master || this.ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  _shellCasing(delay = 0.18) {
    // Subtle metallic brass casing ping
    this._tone("triangle", 3400 + Math.random() * 600, 2600, 0.032, 0.022, delay);
    this._tone("sine", 4200 + Math.random() * 500, 3100, 0.028, 0.015, delay + 0.075);
  }

  shoot(weaponId = "smg") {
    if (weaponId === "sniper") {
      // MASSIVE AWM/L115A3 cannon blast + supersonic whip crack + long valley echo + bolt cycle!
      this._tone("sine", 135, 28, 0.28, 0.42);
      this._tone("triangle", 260, 52, 0.16, 0.22);
      this._noise(0.055, 0.38, 4200, "highpass", 0, 0.7);
      this._noise(0.24, 0.34, 1500, "lowpass", 0, 0.8);
      this._noise(0.68, 0.14, 720, "bandpass", 0.06, 0.6); // rolling outdoor echo tail!
      this._noise(0.45, 0.07, 480, "lowpass", 0.22, 0.7);
      // Mechanical bolt-action cycle right after shot
      this._noise(0.05, 0.09, 2800, "bandpass", 0.38, 2.2);
      this._noise(0.06, 0.11, 1900, "bandpass", 0.52, 2.0);
      this._shellCasing(0.54);
    } else if (weaponId === "shotgun") {
      // Huge chest-thumping Trench Shotgun blast + scatter boom + iconic pump rack!
      this._tone("sine", 128, 32, 0.22, 0.4);
      this._noise(0.07, 0.36, 3600, "bandpass", 0, 0.6);
      this._noise(0.26, 0.38, 1250, "lowpass", 0, 0.8);
      this._noise(0.42, 0.12, 620, "lowpass", 0.05, 0.6);
      // Iconic chk-chk pump-action rack!
      this._noise(0.055, 0.12, 2200, "bandpass", 0.26, 2.4);
      this._noise(0.065, 0.14, 1450, "bandpass", 0.39, 2.2);
      this._shellCasing(0.32);
    } else if (weaponId === "pistol") {
      // Snappy tactical handgun pop + crisp slide snap
      this._tone("sine", 195, 58, 0.085, 0.24);
      this._noise(0.032, 0.26, 3900, "highpass", 0, 0.9);
      this._noise(0.095, 0.22, 1900, "bandpass", 0, 1.0);
      this._noise(0.18, 0.06, 950, "bandpass", 0.03, 0.7);
      this._shellCasing(0.14);
    } else {
      // Crisp HK MP5 SMG: punchy tight rapid-fire crack + metallic bolt snap!
      this._tone("sine", 168 + Math.random() * 14, 48, 0.09, 0.22);
      this._noise(0.03, 0.24, 3400, "highpass", 0, 0.8);
      this._noise(0.085, 0.24, 2100, "lowpass", 0, 0.9);
      this._noise(0.19, 0.075, 980, "bandpass", 0.025, 0.7);
      this._shellCasing(0.16);
    }
  }

  hit(headshot = false) {
    if (headshot) {
      // Iconic CS/Valorant crisp metallic helmet DING + crunch!
      this._tone("triangle", 1180, 1680, 0.065, 0.18);
      this._tone("sine", 2360, 1920, 0.14, 0.11, 0.01);
      this._noise(0.045, 0.14, 2800, "bandpass", 0, 1.8);
    } else {
      // Tactile crisp hitmarker tick
      this._tone("triangle", 480, 260, 0.04, 0.09);
      this._noise(0.038, 0.11, 950, "bandpass", 0, 1.4);
    }
  }

  defeat() {
    this._tone("sawtooth", 145, 42, 0.2, 0.13);
    this._noise(0.18, 0.13, 460, "lowpass");
  }

  playerHit() {
    // Visceral low thump + crisp impact crack
    this._tone("sawtooth", 118, 36, 0.22, 0.24);
    this._tone("sine", 82, 32, 0.25, 0.22);
    this._noise(0.14, 0.18, 420, "lowpass");
  }

  reload(weaponId = "smg") {
    // Stage 1: Mag release click
    this._noise(0.042, 0.1, 2600, "bandpass", 0, 2.2);
    // Stage 2: Mag slide & lock thud
    this._noise(0.06, 0.12, 1300, "bandpass", 0.28, 1.6);
    this._tone("triangle", 180, 95, 0.05, 0.08, 0.30);
    // Stage 3: Charging handle / bolt rack!
    const rackDelay = weaponId === "sniper" ? 0.62 : 0.48;
    this._noise(0.05, 0.11, 2900, "bandpass", rackDelay, 2.4);
    this._noise(0.055, 0.13, 1950, "bandpass", rackDelay + 0.11, 2.1);
  }

  explosion() {
    // Massive grenade shockwave boom + debris rumble + ring tail
    this._tone("sine", 95, 22, 0.55, 0.48);
    this._tone("triangle", 160, 28, 0.38, 0.32);
    this._noise(0.85, 0.44, 720, "lowpass", 0, 0.6);
    this._noise(0.32, 0.28, 2200, "bandpass", 0.02, 0.8);
    this._noise(1.1, 0.14, 420, "lowpass", 0.15, 0.7);
  }

  jump() {
    this._noise(0.09, 0.075, 480, "lowpass");
  }

  waveUp() {
    this._tone("triangle", 330, 440, 0.16, 0.1);
    this._tone("triangle", 440, 554, 0.2, 0.11, 0.14);
    this._tone("triangle", 554, 659, 0.24, 0.1, 0.28);
  }
}

const sound = new SoundEngine();

// =============================================================================
// THREE.JS RENDERER & GENTLE CINEMATIC POST-PROCESSING
// =============================================================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaecbe0);
scene.fog = new THREE.FogExp2(0xc4d8d8, 0.0034);

const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.08,
  720
);
camera.rotation.order = "YXZ";
scene.add(camera);

// Multisampled HDR render target so anti-aliasing works through EffectComposer (eliminates jagged/pixelated edges!)
const pixelRatio = Math.min(window.devicePixelRatio, 2);
const composerTarget = new THREE.WebGLRenderTarget(
  window.innerWidth * pixelRatio,
  window.innerHeight * pixelRatio,
  {
    type: THREE.HalfFloatType,
    samples: 4,
  }
);
const composer = new EffectComposer(renderer, composerTarget);
composer.setPixelRatio(pixelRatio);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(
  new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.09,
    0.35,
    0.96
  )
);
composer.addPass(new OutputPass());

// =============================================================================
// PROCEDURAL NATURAL PBR TEXTURES
// =============================================================================
function configureTex(tex, repeatX, repeatY, isColor = true) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassPBR() {
  const size = 512;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  col.width = bmp.width = size;
  col.height = bmp.height = size;
  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");

  // Natural olive-meadow base
  cCtx.fillStyle = "#56703c";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Soft mossy/soil patches
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 18 + Math.random() * 52;
    const g = cCtx.createRadialGradient(x, y, 2, x, y, r);
    if (Math.random() < 0.32) {
      g.addColorStop(0, "rgba(104, 84, 56, 0.34)");
      g.addColorStop(1, "rgba(104, 84, 56, 0)");
    } else if (Math.random() < 0.5) {
      g.addColorStop(0, "rgba(74, 104, 48, 0.36)");
      g.addColorStop(1, "rgba(74, 104, 48, 0)");
    } else {
      g.addColorStop(0, "rgba(116, 138, 66, 0.28)");
      g.addColorStop(1, "rgba(116, 138, 66, 0)");
    }
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Fine grass blade strokes
  for (let i = 0; i < 5500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const h = 3 + Math.random() * 7;
    const lean = (Math.random() - 0.5) * 4;
    const shade = 70 + Math.floor(Math.random() * 55);
    cCtx.strokeStyle = `rgba(${shade - 8}, ${shade + 22}, ${Math.max(24, shade - 36)}, 0.45)`;
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + lean, y - h);
    cCtx.stroke();

    const bv = 100 + Math.floor(Math.random() * 120);
    bCtx.strokeStyle = `rgba(${bv},${bv},${bv},0.45)`;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + lean, y - h);
    bCtx.stroke();
  }

  return {
    map: configureTex(new THREE.CanvasTexture(col), 14, 14, true),
    bumpMap: configureTex(new THREE.CanvasTexture(bmp), 14, 14, false),
  };
}

function makeBarkPBR() {
  const size = 256;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  col.width = bmp.width = size;
  col.height = bmp.height = size;
  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");

  cCtx.fillStyle = "#4b382a";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#707070";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    const w = 2 + Math.random() * 7;
    const v = 50 + Math.floor(Math.random() * 38);
    cCtx.fillStyle = `rgba(${v + 18}, ${v + 4}, ${Math.max(15, v - 10)}, 0.55)`;
    cCtx.fillRect(x, 0, w, size);

    const bv = 50 + Math.floor(Math.random() * 160);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.55)`;
    bCtx.fillRect(x, 0, w, size);
  }

  return {
    map: configureTex(new THREE.CanvasTexture(col), 2, 2, true),
    bumpMap: configureTex(new THREE.CanvasTexture(bmp), 2, 2, false),
  };
}

function makeRockPBR() {
  const size = 256;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  col.width = bmp.width = size;
  col.height = bmp.height = size;
  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");

  cCtx.fillStyle = "#6e6d68";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 2 + Math.random() * 9;
    const v = 78 + Math.floor(Math.random() * 68);
    cCtx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 6}, 0.28)`;
    cCtx.fillRect(x, y, s, s);

    const bv = 60 + Math.floor(Math.random() * 160);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
    bCtx.fillRect(x, y, s, s);
  }

  // Subtle moss patches on rock
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 10 + Math.random() * 24;
    const g = cCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, "rgba(82, 108, 54, 0.35)");
    g.addColorStop(1, "rgba(82, 108, 54, 0)");
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  return {
    map: configureTex(new THREE.CanvasTexture(col), 2, 2, true),
    bumpMap: configureTex(new THREE.CanvasTexture(bmp), 2, 2, false),
  };
}

function makeWoodPBR() {
  const size = 256;
  const col = document.createElement("canvas");
  col.width = col.height = size;
  const ctx = col.getContext("2d");

  ctx.fillStyle = "#7a5838";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 280; i++) {
    const y = Math.random() * size;
    const v = Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgba(${98 + v}, ${68 + v}, ${42 + v}, 0.45)`;
    ctx.fillRect(0, y, size, 1.5 + Math.random() * 2.5);
  }

  ctx.strokeStyle = "rgba(44, 28, 16, 0.45)";
  ctx.lineWidth = 3;
  for (let y = 0; y <= size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  return configureTex(new THREE.CanvasTexture(col), 1, 1, true);
}

// =============================================================================
// GOLDEN AFTERNOON SKY DOME & LIGHTING
// =============================================================================
const sunDirection = new THREE.Vector3(34, 38, 24).normalize();

const skyGeo = new THREE.SphereGeometry(900, 32, 20);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    topColor: { value: new THREE.Color(0x2d4a6e) },
    midColor: { value: new THREE.Color(0x7c9cb8) },
    horizonColor: { value: new THREE.Color(0xe6eff7) },
    sunColor: { value: new THREE.Color(0xfff4e0) },
    sunDir: { value: sunDirection },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 midColor;
    uniform vec3 horizonColor;
    uniform vec3 sunColor;
    uniform vec3 sunDir;
    varying vec3 vWorldPos;
    void main() {
      vec3 dir = normalize(vWorldPos);
      float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.3, h));
      col = mix(col, topColor, smoothstep(0.24, 0.92, h));
      float sunAmt = max(dot(dir, normalize(sunDir)), 0.0);
      col += sunColor * pow(sunAmt, 12.0) * 0.32;
      col += vec3(1.15, 1.08, 0.92) * pow(sunAmt, 380.0) * 0.95;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(skyGeo, skyMat));

// Crisp winter daylight rig
const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x7c93a8, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7ea, 1.45);
sunLight.position.copy(sunDirection).multiplyScalar(62);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 135;
const shadowBound = 68;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.025;
sunLight.shadow.radius = 2.6;
scene.add(sunLight);

const bounceLight = new THREE.DirectionalLight(0xb2d8b4, 0.38);
bounceLight.position.set(-28, 12, -26);
scene.add(bounceLight);

function applyTimeOfDay(hour = new Date().getHours()) {
  const h = Number(hour);
  const skyU = skyMat.uniforms;
  if (h >= 6 && h < 17) {
    // Crisp Winter Morning / Daytime
    skyU.topColor.value.setHex(0x2d4a6e);
    skyU.midColor.value.setHex(0x7c9cb8);
    skyU.horizonColor.value.setHex(0xe6eff7);
    skyU.sunColor.value.setHex(0xfff4e0);
    scene.background = new THREE.Color(0xaecbe0);
    scene.fog.color.setHex(0xc4d8d8);
    hemiLight.color.setHex(0xeef6ff);
    hemiLight.groundColor.setHex(0x7c93a8);
    hemiLight.intensity = 1.05;
    sunLight.color.setHex(0xfff7ea);
    sunLight.intensity = 1.45;
    renderer.toneMappingExposure = 1.04;
  } else if (h >= 17 && h < 19) {
    // Golden Winter Sunset / Dusk
    skyU.topColor.value.setHex(0x283254);
    skyU.midColor.value.setHex(0x7c5a78);
    skyU.horizonColor.value.setHex(0xf5b895);
    skyU.sunColor.value.setHex(0xffb870);
    scene.background = new THREE.Color(0x6e556e);
    scene.fog.color.setHex(0x9c8288);
    hemiLight.color.setHex(0xffdfc8);
    hemiLight.groundColor.setHex(0x4a455a);
    hemiLight.intensity = 0.72;
    sunLight.color.setHex(0xffa96b);
    sunLight.intensity = 0.95;
    renderer.toneMappingExposure = 0.96;
  } else {
    // Cozy Christmas Winter Night (moonlight + glowing cabins, campfire & Christmas tree!)
    skyU.topColor.value.setHex(0x050a14);
    skyU.midColor.value.setHex(0x0f1b2e);
    skyU.horizonColor.value.setHex(0x1e2e45);
    skyU.sunColor.value.setHex(0xc8ddff);
    scene.background = new THREE.Color(0x0b1422);
    scene.fog.color.setHex(0x132033);
    hemiLight.color.setHex(0x52739e);
    hemiLight.groundColor.setHex(0x182436);
    hemiLight.intensity = 0.48;
    sunLight.color.setHex(0xaec8ff);
    sunLight.intensity = 0.42;
    renderer.toneMappingExposure = 0.88;
  }
}

// Apply player's own local time right on load!
applyTimeOfDay(new Date().getHours());

// =============================================================================
// FALLING CHRISTMAS SNOW
const moteCount = 950;
const motePositions = new Float32Array(moteCount * 3);
const snowSpeeds = new Float32Array(moteCount);
for (let i = 0; i < moteCount; i++) {
  motePositions[i * 3] = (Math.random() - 0.5) * 200;
  motePositions[i * 3 + 1] = Math.random() * 28;
  motePositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
  snowSpeeds[i] = 2.0 + Math.random() * 2.8;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
const dustMotes = new THREE.Points(
  moteGeo,
  new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85, depthWrite: false })
);
scene.add(dustMotes);

// =============================================================================
// FOREST ENVIRONMENT, TREES & NATURAL OBSTACLES
// =============================================================================
const obstacles = []; // { minX, maxX, minY, maxY, minZ, maxZ }

const grassPBR = makeGrassPBR();
const barkPBR = makeBarkPBR();
const rockPBR = makeRockPBR();
const woodTex = makeWoodPBR();

const groundMat = new THREE.MeshStandardMaterial({
  color: 0xeaf2f8,
  bumpMap: grassPBR.bumpMap,
  bumpScale: 0.04,
  roughness: 0.92,
  metalness: 0.04,
});
const barkMat = new THREE.MeshStandardMaterial({
  map: barkPBR.map,
  bumpMap: barkPBR.bumpMap,
  bumpScale: 0.08,
  roughness: 0.94,
  metalness: 0.02,
});
const rockMat = new THREE.MeshStandardMaterial({
  map: rockPBR.map,
  bumpMap: rockPBR.bumpMap,
  bumpScale: 0.12,
  roughness: 0.9,
  metalness: 0.05,
});
const woodMat = new THREE.MeshStandardMaterial({
  map: woodTex,
  roughness: 0.86,
  metalness: 0.04,
});
const leafMats = [
  new THREE.MeshStandardMaterial({ color: 0x1f4528, roughness: 0.9, metalness: 0.02 }),
  new THREE.MeshStandardMaterial({ color: 0x265232, roughness: 0.9, metalness: 0.02 }),
  new THREE.MeshStandardMaterial({ color: 0xdeebf5, roughness: 0.88, metalness: 0.04 }), // snow-frosted layer!
  new THREE.MeshStandardMaterial({ color: 0x1a3b22, roughness: 0.9, metalness: 0.02 }),
];

function registerBoxCollider(x, z, w, h, d, baseY = 0) {
  obstacles.push({
    minX: x - w / 2,
    maxX: x + w / 2,
    minY: baseY,
    maxY: baseY + h,
    minZ: z - d / 2,
    maxZ: z + d / 2,
  });
}

function addPineTree(x, z, scale = 1.0, addCollider = true) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.rotation.y = Math.random() * Math.PI * 2;

  const trunkH = 5.4 * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.44 * scale, trunkH, 9),
    barkMat
  );
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const layers = [
    { y: 3.1, r: 2.35, h: 3.2 },
    { y: 4.8, r: 1.9, h: 2.9 },
    { y: 6.3, r: 1.4, h: 2.5 },
    { y: 7.55, r: 0.88, h: 2.0 },
  ];
  for (let i = 0; i < layers.length; i++) {
    const l = layers[i];
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(l.r * scale, l.h * scale, 16),
      leafMats[(i + Math.floor(Math.random() * 2)) % leafMats.length]
    );
    cone.position.y = l.y * scale;
    cone.rotation.y = Math.random() * 0.6;
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);
  }

  scene.add(tree);
  if (addCollider) {
    const cw = 0.88 * scale;
    registerBoxCollider(x, z, cw, trunkH, cw);
  }
}

function addOakTree(x, z, scale = 1.0, addCollider = true) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.rotation.y = Math.random() * Math.PI * 2;

  const trunkH = 3.8 * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.5 * scale, trunkH, 9),
    barkMat
  );
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Clustered irregular leafy canopy
  const puffs = [
    { x: 0, y: 4.6, z: 0, r: 2.1 },
    { x: 1.25, y: 4.1, z: 0.6, r: 1.45 },
    { x: -1.15, y: 4.0, z: -0.7, r: 1.5 },
    { x: 0.4, y: 4.2, z: -1.25, r: 1.35 },
    { x: -0.6, y: 5.5, z: 0.5, r: 1.3 },
  ];
  for (let i = 0; i < puffs.length; i++) {
    const p = puffs[i];
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(p.r * scale, 1),
      leafMats[(i + Math.floor(Math.random() * leafMats.length)) % leafMats.length]
    );
    puff.position.set(p.x * scale, p.y * scale, p.z * scale);
    puff.scale.y = 0.78;
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  }

  scene.add(tree);
  if (addCollider) {
    const cw = 0.96 * scale;
    registerBoxCollider(x, z, cw, trunkH, cw);
  }
}

function addBoulder(x, z, w, h, d) {
  const geo = new THREE.DodecahedronGeometry(1, 1);
  const mesh = new THREE.Mesh(geo, rockMat);
  mesh.scale.set(w * 0.58, h * 0.58, d * 0.58);
  mesh.position.set(x, h * 0.36, z);
  mesh.rotation.set(Math.random() * 0.5, Math.random() * Math.PI, Math.random() * 0.4);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  registerBoxCollider(x, z, w * 0.85, h * 0.78, d * 0.85);
}

function addFallenLog(x, z, length, rotY) {
  const log = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, length, 10),
    barkMat
  );
  log.rotation.z = Math.PI / 2;
  log.rotation.y = rotY;
  log.position.set(x, 0.42, z);
  log.castShadow = true;
  log.receiveShadow = true;
  scene.add(log);

  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  const bw = length * cos + 1.0 * sin;
  const bd = length * sin + 1.0 * cos;
  registerBoxCollider(x, z, bw * 0.9, 0.95, bd * 0.9);
}

function addWoodCrate(x, z, w, h, d) {
  const crate = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
  crate.position.set(x, h / 2, z);
  crate.castShadow = true;
  crate.receiveShadow = true;
  scene.add(crate);
  registerBoxCollider(x, z, w, h, d);
}

function addBush(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry((0.45 + Math.random() * 0.28) * scale, 1),
      leafMats[i % leafMats.length]
    );
    m.position.set((Math.random() - 0.5) * 0.7 * scale, 0.34 * scale, (Math.random() - 0.5) * 0.7 * scale);
    m.scale.y = 0.72;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  scene.add(g);
}

const roofMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88, metalness: 0.04 }); // snow-covered roofs!
const stoneWallMat = new THREE.MeshStandardMaterial({ color: 0x7c7970, roughness: 0.92, metalness: 0.04 });
const cabinWallMat = new THREE.MeshStandardMaterial({ color: 0x754f30, roughness: 0.86, metalness: 0.03 });
const doorMat = new THREE.MeshStandardMaterial({ color: 0x3f2818, roughness: 0.82, metalness: 0.05 });
const windowGlowMat = new THREE.MeshStandardMaterial({
  color: 0xffd27d,
  emissive: 0xffa838,
  emissiveIntensity: 0.62,
  roughness: 0.3,
});
const sandMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95, metalness: 0.03 }); // frosty bank
const trailMat = new THREE.MeshStandardMaterial({ color: 0x8f877b, roughness: 0.98, metalness: 0.0 });

// Animated river water texture
function makeWaterTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1f6f85";
  ctx.fillRect(0, 0, size, size);

  // Flowing longitudinal stream bands
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 4 + Math.random() * 14;
    const h = 42 + Math.random() * 90;
    ctx.fillStyle = i % 3 === 0 ? "rgba(120, 205, 224, 0.24)" : "rgba(15, 68, 86, 0.28)";
    ctx.fillRect(x, y, w, h);
    if (y + h > size) ctx.fillRect(x, y - size, w, h);
  }

  // Crisp white/aqua sparkling current streaks
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1.5 + Math.random() * 3.5;
    const h = 24 + Math.random() * 58;
    ctx.fillStyle = i % 4 === 0 ? "rgba(235, 250, 255, 0.42)" : "rgba(170, 232, 245, 0.25)";
    ctx.fillRect(x, y, w, h);
    if (y + h > size) ctx.fillRect(x, y - size, w, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 2.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWaterFoamTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 2 + Math.random() * 4;
    const h = 30 + Math.random() * 75;
    ctx.fillStyle = "rgba(240, 252, 255, 0.34)";
    ctx.fillRect(x, y, w, h);
    if (y + h > size) ctx.fillRect(x, y - size, w, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 3.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const waterTex = makeWaterTexture();
const waterFoamTex = makeWaterFoamTexture();
const waterMat = new THREE.MeshStandardMaterial({
  map: waterTex,
  color: 0x3a9eb5,
  roughness: 0.16,
  metalness: 0.22,
  transparent: true,
  opacity: 0.88,
});
const waterFoamMat = new THREE.MeshBasicMaterial({
  map: waterFoamTex,
  transparent: true,
  opacity: 0.62,
  depthWrite: false,
});

function getRiverCenterX(z) {
  return -14 + Math.sin(z * 0.045) * 9.5;
}

const campfireFlames = [];
let campfireLight = null;

function addCabin(x, z, w = 8, d = 6.5, h = 4.2, isLodge = false) {
  const cabin = new THREE.Group();
  cabin.position.set(x, 0, z);

  const wallT = 0.34;
  const floorY = 0.08;
  const doorW = isLodge ? 2.8 : 2.4;
  const doorH = 2.85;

  // Interior wooden floor (smooth walk-in threshold)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, floorY, d + 0.4), woodMat);
  floor.position.y = floorY / 2;
  floor.receiveShadow = true;
  cabin.add(floor);

  const addWall = (wx, wz, ww, wh, wd, wy = floorY) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), cabinWallMat);
    mesh.position.set(wx, wy + wh / 2, wz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cabin.add(mesh);
    registerBoxCollider(x + wx, z + wz, ww, wh, wd, wy);
  };

  // Back wall (solid)
  addWall(0, -d / 2 + wallT / 2, w, h, wallT);
  // Left & Right side walls (solid)
  addWall(-w / 2 + wallT / 2, 0, wallT, h, d - wallT * 2);
  addWall(w / 2 - wallT / 2, 0, wallT, h, d - wallT * 2);

  // Front wall split around wide open doorway
  const sideSegW = (w - doorW) / 2;
  addWall(-doorW / 2 - sideSegW / 2, d / 2 - wallT / 2, sideSegW, h, wallT);
  addWall(doorW / 2 + sideSegW / 2, d / 2 - wallT / 2, sideSegW, h, wallT);
  // Lintel beam above doorway
  addWall(0, d / 2 - wallT / 2, doorW, h - doorH, wallT, floorY + doorH);

  // Door frame & open hinged wooden door
  const frameMat = doorMat;
  for (const sx of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH, 0.44), frameMat);
    jamb.position.set(sx * (doorW / 2), floorY + doorH / 2, d / 2 - wallT / 2);
    cabin.add(jamb);
  }
  const openDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.46, doorH - 0.1, 0.12), doorMat);
  openDoor.position.set(-doorW / 2 + 0.12, floorY + (doorH - 0.1) / 2, d / 2 - 0.65);
  openDoor.rotation.y = Math.PI / 2 - 0.35;
  openDoor.castShadow = true;
  cabin.add(openDoor);

  // Pitched gable roof (2 angled planes)
  const overhang = 0.72;
  const roofSlopeW = w + overhang * 2;
  const roofHalfD = d / 2 + overhang;
  const roofH = isLodge ? 2.6 : 2.15;
  const slopeLen = Math.hypot(roofHalfD, roofH);
  const angle = Math.atan2(roofH, roofHalfD);

  const roofGeo = new THREE.BoxGeometry(roofSlopeW, 0.24, slopeLen);
  const roofFront = new THREE.Mesh(roofGeo, roofMat);
  roofFront.position.set(0, floorY + h + roofH / 2 - 0.1, roofHalfD / 2);
  roofFront.rotation.x = angle;
  roofFront.castShadow = true;
  roofFront.receiveShadow = true;
  cabin.add(roofFront);

  const roofBack = new THREE.Mesh(roofGeo, roofMat);
  roofBack.position.set(0, floorY + h + roofH / 2 - 0.1, -roofHalfD / 2);
  roofBack.rotation.x = -angle;
  roofBack.castShadow = true;
  roofBack.receiveShadow = true;
  cabin.add(roofBack);

  // Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.8, 0.95), stoneWallMat);
  chimney.position.set(w * 0.32, floorY + h + 1.5, -d * 0.18);
  chimney.castShadow = true;
  cabin.add(chimney);

  // Warm lit exterior/interior window accents
  const winGeo = new THREE.BoxGeometry(1.15, 1.0, 0.42);
  const winSideGeo = new THREE.BoxGeometry(0.42, 1.0, 1.15);
  for (const sx of [-1, 1]) {
    const wf = new THREE.Mesh(winGeo, windowGlowMat);
    wf.position.set(sx * (w * 0.32), floorY + h * 0.56, d / 2 - wallT / 2);
    cabin.add(wf);
    const wb = wf.clone();
    wb.position.z = -d / 2 + wallT / 2;
    cabin.add(wb);
  }
  for (const sz of [-1, 1]) {
    const ws = new THREE.Mesh(winSideGeo, windowGlowMat);
    ws.position.set(sz * (w / 2 - wallT / 2), floorY + h * 0.56, 0);
    cabin.add(ws);
  }

  // Front wooden porch (no blocking posts directly in front of doorway!)
  const porch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, floorY, 2.2), woodMat);
  porch.position.set(0, floorY / 2, d / 2 + 1.1);
  porch.receiveShadow = true;
  cabin.add(porch);
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.0, 0.2), barkMat);
    post.position.set(sx * (w * 0.36), 1.5, d / 2 + 2.0);
    post.castShadow = true;
    cabin.add(post);
  }

  // Cozy interior props: rustic wooden table, corner crate & warm hanging lantern
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.1), woodMat);
  tableTop.position.set(-w * 0.24, floorY + 0.88, -d * 0.2);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  cabin.add(tableTop);
  for (const lx of [-0.85, 0.85]) {
    for (const lz of [-0.4, 0.4]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.12), barkMat);
      leg.position.set(-w * 0.24 + lx, floorY + 0.44, -d * 0.2 + lz);
      cabin.add(leg);
    }
  }
  registerBoxCollider(x - w * 0.24, z - d * 0.2, 2.1, 0.95, 1.1, floorY);

  const inCrate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 1.05), woodMat);
  inCrate.position.set(w * 0.32, floorY + 0.475, -d * 0.26);
  inCrate.castShadow = true;
  inCrate.receiveShadow = true;
  cabin.add(inCrate);
  registerBoxCollider(x + w * 0.32, z - d * 0.26, 1.05, 0.95, 1.05, floorY);

  // Warm indoor ceiling lantern
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.32), windowGlowMat);
  lantern.position.set(0, floorY + h - 0.55, 0);
  cabin.add(lantern);
  const indoorLight = new THREE.PointLight(0xffb35c, 4.5, 13, 1.8);
  indoorLight.position.set(0, floorY + h - 0.85, 0);
  cabin.add(indoorLight);

  scene.add(cabin);
}

function addWatchtower(x, z) {
  const tower = new THREE.Group();
  tower.position.set(x, 0, z);

  // 4 tall support legs
  const legGeo = new THREE.BoxGeometry(0.38, 8.2, 0.38);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, barkMat);
      leg.position.set(sx * 1.9, 4.1, sz * 1.9);
      leg.castShadow = true;
      tower.add(leg);
    }
  }

  // Upper deck + railings
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.35, 4.6), woodMat);
  deck.position.y = 7.2;
  deck.castShadow = true;
  deck.receiveShadow = true;
  tower.add(deck);

  const railGeo = new THREE.BoxGeometry(4.6, 0.22, 0.2);
  for (const sz of [-1, 1]) {
    const r = new THREE.Mesh(railGeo, woodMat);
    r.position.set(0, 8.2, sz * 2.2);
    tower.add(r);
  }
  const railGeoZ = new THREE.BoxGeometry(0.2, 0.22, 4.6);
  for (const sx of [-1, 1]) {
    const r = new THREE.Mesh(railGeoZ, woodMat);
    r.position.set(sx * 2.2, 8.2, 0);
    tower.add(r);
  }

  // Roof canopy
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.2, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 10.6;
  roof.castShadow = true;
  tower.add(roof);

  // Warm lantern glow
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.42), windowGlowMat);
  lantern.position.set(0, 8.6, 0);
  tower.add(lantern);

  scene.add(tower);
  registerBoxCollider(x, z, 4.3, 8.2, 4.3);
}

function addCampfire(x, z) {
  const cf = new THREE.Group();
  cf.position.set(x, 0, z);

  // Stone ring
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneWallMat);
    stone.position.set(Math.cos(a) * 1.15, 0.16, Math.sin(a) * 1.15);
    stone.scale.y = 0.72;
    stone.castShadow = true;
    cf.add(stone);
  }

  // Crossed logs
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.5, 7), barkMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i / 4) * Math.PI;
    log.position.y = 0.18;
    cf.add(log);
  }

  // Layered flickering flame cones
  const flameColors = [0xff6b00, 0xffaa00, 0xffe066];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.42 - i * 0.1, 1.15 - i * 0.25, 7),
      new THREE.MeshBasicMaterial({ color: flameColors[i], transparent: true, opacity: 0.9 })
    );
    f.position.y = 0.55 + i * 0.12;
    cf.add(f);
    campfireFlames.push(f);
  }

  campfireLight = new THREE.PointLight(0xff8c2b, 6.5, 18, 1.8);
  campfireLight.position.set(0, 1.6, 0);
  cf.add(campfireLight);

  // Seating logs around campfire
  for (const angle of [0.4, 2.2, 4.1]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.2, 8), barkMat);
    seat.rotation.z = Math.PI / 2;
    seat.rotation.y = angle + Math.PI / 2;
    seat.position.set(Math.cos(angle) * 2.8, 0.24, Math.sin(angle) * 2.8);
    seat.castShadow = true;
    seat.receiveShadow = true;
    cf.add(seat);
  }

  scene.add(cf);
  registerBoxCollider(x, z, 1.8, 0.9, 1.8);
}

const ladders = []; // { x, z, minY, maxY, radius }

function addFortTower(x, z, w = 5.4, h = 5.2) {
  const fort = new THREE.Group();
  fort.position.set(x, 0, z);

  // Main square tower body (solid box collider)
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), cabinWallMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  fort.add(body);
  registerBoxCollider(x, z, w, h, w, 0);

  // 4 Reinforced corner pillars (kulunu)
  const pillarGeo = new THREE.BoxGeometry(0.55, h + 1.35, 0.55);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * (w / 2 - 0.1);
      const pz = sz * (w / 2 - 0.1);
      const p = new THREE.Mesh(pillarGeo, stoneWallMat);
      p.position.set(px, (h + 1.35) / 2, pz);
      p.castShadow = true;
      p.receiveShadow = true;
      fort.add(p);
      registerBoxCollider(x + px, z + pz, 0.62, h + 1.4, 0.62, 0);
    }
  }

  // Flat snowy roof deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.28, w + 0.5), roofMat);
  deck.position.y = h + 0.14;
  deck.receiveShadow = true;
  deck.castShadow = true;
  fort.add(deck);

  // Low chest-high rooftop parapet walls with SOLID COLLIDERS (leave front open for ladder!)
  const paraH = 1.05;
  const backPara = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, paraH, 0.28), stoneWallMat);
  backPara.position.set(0, h + paraH / 2 + 0.1, -w / 2 + 0.14);
  backPara.castShadow = true;
  fort.add(backPara);
  registerBoxCollider(x, z - w / 2 + 0.14, w + 0.2, paraH, 0.34, h + 0.1);
  for (const sx of [-1, 1]) {
    const sidePara = new THREE.Mesh(new THREE.BoxGeometry(0.28, paraH, w), stoneWallMat);
    sidePara.position.set(sx * (w / 2 - 0.14), h + paraH / 2 + 0.1, 0);
    sidePara.castShadow = true;
    fort.add(sidePara);
    registerBoxCollider(x + sx * (w / 2 - 0.14), z, 0.34, paraH, w, h + 0.1);
  }

  // Front wooden ladder (inimaga) reaching from ground to rooftop!
  const ladderZ = w / 2 + 0.24;
  const railGeo = new THREE.BoxGeometry(0.11, h + 0.9, 0.11);
  for (const lx of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(railGeo, woodMat);
    rail.position.set(lx, (h + 0.9) / 2, ladderZ);
    rail.castShadow = true;
    fort.add(rail);
  }
  const rungGeo = new THREE.BoxGeometry(0.95, 0.08, 0.09);
  for (let ry = 0.45; ry <= h + 0.35; ry += 0.52) {
    const rung = new THREE.Mesh(rungGeo, barkMat);
    rung.position.set(0, ry, ladderZ);
    fort.add(rung);
  }

  scene.add(fort);
  ladders.push({ x, z: z + ladderZ + 0.35, minY: 0, maxY: h + 0.32, radius: 1.45 });
}

function addStonePillar(x, z, r = 0.95, h = 7.4) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(r * 2.4, 0.65, r * 2.4), stoneWallMat);
  base.position.y = 0.325;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 20), stoneWallMat);
  shaft.position.y = 0.65 + h / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(r * 2.3, 0.55, r * 2.3), roofMat);
  cap.position.y = 0.65 + h + 0.27;
  cap.castShadow = true;
  g.add(cap);

  scene.add(g);
  registerBoxCollider(x, z, r * 2.1, h + 1.0, r * 2.1, 0);
}

function addWoodenBridge(z) {
  const cx = getRiverCenterX(z);
  const bridge = new THREE.Group();
  bridge.position.set(cx, 0.3, z);

  const length = 15.2;
  const width = 5.4;

  // Support pilings plunging into river bed
  const pileGeo = new THREE.CylinderGeometry(0.24, 0.28, 1.4, 8);
  for (const px of [-4.2, 0, 4.2]) {
    for (const pz of [-width / 2 + 0.45, width / 2 - 0.45]) {
      const pile = new THREE.Mesh(pileGeo, barkMat);
      pile.position.set(px, -0.55, pz);
      bridge.add(pile);
    }
  }

  // Individual wooden deck planks
  const plankGeo = new THREE.BoxGeometry(0.75, 0.18, width);
  for (let x = -length / 2; x <= length / 2; x += 0.85) {
    const p = new THREE.Mesh(plankGeo, woodMat);
    p.position.x = x;
    p.receiveShadow = true;
    p.castShadow = true;
    bridge.add(p);
  }

  // Side railing beams, posts & warm corner bridgehead lanterns
  const railGeo = new THREE.BoxGeometry(length, 0.18, 0.18);
  for (const sz of [-1, 1]) {
    const rail = new THREE.Mesh(railGeo, barkMat);
    rail.position.set(0, 1.08, sz * (width / 2 - 0.15));
    rail.castShadow = true;
    bridge.add(rail);

    for (let x = -length / 2 + 0.5; x <= length / 2 - 0.5; x += 3.3) {
      const isEnd = Math.abs(x) > length / 2 - 1.2;
      const postH = isEnd ? 2.15 : 1.4;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, postH, 0.26), barkMat);
      post.position.set(x, postH / 2 - 0.1, sz * (width / 2 - 0.15));
      post.castShadow = true;
      bridge.add(post);

      if (isEnd) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), windowGlowMat);
        lamp.position.set(x, 2.2, sz * (width / 2 - 0.15));
        bridge.add(lamp);
      }
    }
  }

  scene.add(bridge);
}

// Climbable grassy/snowy hills across the expanded 320x320 valley
const valleyHills = [
  { x: -64, z: -56, r: 24, h: 6.2 },
  { x: 68, z: -58, r: 26, h: 6.8 },
  { x: -68, z: 62, r: 23, h: 5.8 },
  { x: 66, z: 64, r: 25, h: 6.5 },
  { x: -112, z: -98, r: 30, h: 9.2 },
  { x: 112, z: -96, r: 32, h: 9.8 },
  { x: -110, z: 102, r: 29, h: 8.8 },
  { x: 114, z: 104, r: 30, h: 9.4 },
];

const BRIDGE_ZS = [-108, -68, -24, 24, 68, 108];
const RIVER_HALF_W = 4.2;
const RIVER_FLOW_SPEED = 5.4;

function isOnBridge(x, z) {
  for (const bz of BRIDGE_ZS) {
    if (Math.abs(z - bz) <= 2.75 && Math.abs(x - getRiverCenterX(bz)) <= 7.6) {
      return true;
    }
  }
  return false;
}

function isInRiver(x, z) {
  return !isOnBridge(x, z) && Math.abs(x - getRiverCenterX(z)) < RIVER_HALF_W;
}

let wasInRiver = false;
let waterSplashTimer = 0;

const PLAYABLE_LIMIT = ARENA_HALF + 105; // Lets you explore & climb right up the outer mountains!
const climbableMountains = []; // { x, z, r, h }

function getHillHeightAt(x, z) {
  let maxY = 0;
  for (const hill of valleyHills) {
    const d = Math.hypot(x - hill.x, z - hill.z);
    if (d < hill.r) {
      const t = 1 - d / hill.r;
      const y = hill.h * (t * t * (3 - 2 * t)); // smooth cosine mound
      if (y > maxY) maxY = y;
    }
  }
  for (const m of climbableMountains) {
    const d = Math.hypot(x - m.x, z - m.z);
    if (d < m.r) {
      const y = (1 - d / m.r) * m.h;
      if (y > maxY) maxY = y;
    }
  }
  return maxY;
}

function buildValleyHills() {
  const hillMat = new THREE.MeshStandardMaterial({ color: 0xe8f1f8, roughness: 0.94, metalness: 0.04 }); // snow-blanketed hills!
  for (const hill of valleyHills) {
    const geo = new THREE.SphereGeometry(hill.r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    geo.scale(1, hill.h / hill.r, 1);
    const mesh = new THREE.Mesh(geo, hillMat);
    mesh.position.set(hill.x, -0.15, hill.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);
  }
}

function buildMountainRange() {
  const mtnRockMat = new THREE.MeshStandardMaterial({ color: 0x5c6368, roughness: 0.95, metalness: 0.04 });
  const mtnForestMat = new THREE.MeshStandardMaterial({ color: 0x364f33, roughness: 0.96, metalness: 0.02 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.05 });

  const count = 34;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
    const dist = ARENA_HALF + 52 + Math.random() * 58;
    const mx = Math.cos(angle) * dist;
    const mz = Math.sin(angle) * dist;
    const r = 28 + Math.random() * 34;
    const h = 42 + Math.random() * 58;

    const mtn = new THREE.Group();
    mtn.position.set(mx, 0, mz);
    mtn.rotation.y = Math.random() * Math.PI * 2;

    // Lower forested slope
    const base = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.72, 16), i % 2 === 0 ? mtnRockMat : mtnForestMat);
    base.position.y = h * 0.36;
    mtn.add(base);

    // Upper rocky peak
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62, h * 0.62, 14), mtnRockMat);
    peak.position.y = h * 0.68;
    mtn.add(peak);

    // Crisp snow cap on taller mountains
    if (h > 62) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.27, h * 0.28, 14), snowMat);
      cap.position.y = h * 0.87;
      mtn.add(cap);
    }

    // Register mountain so players can walk right up to the peak!
    climbableMountains.push({ x: mx, z: mz, r: r * 0.96, h: h * 0.96 });

    scene.add(mtn);
  }
}

function buildRiver() {
  const segments = 68;
  const zMin = -ARENA_HALF - 40;
  const zMax = ARENA_HALF + 40;
  const stepZ = (zMax - zMin) / segments;
  const riverWidth = 8.4;
  const bankWidth = 13.6;

  // Build smooth ribbon geometry for river water & sandy bank
  const waterPos = [];
  const waterUV = [];
  const waterIdx = [];
  const bankPos = [];
  const bankIdx = [];

  for (let i = 0; i <= segments; i++) {
    const z = zMin + i * stepZ;
    const cx = getRiverCenterX(z);
    const v = i / segments;

    waterPos.push(cx - riverWidth / 2, 0.08, z, cx + riverWidth / 2, 0.08, z);
    waterUV.push(0, v * 12, 1, v * 12);

    bankPos.push(cx - bankWidth / 2, 0.03, z, cx + bankWidth / 2, 0.03, z);

    if (i < segments) {
      const base = i * 2;
      waterIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      bankIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  }

  const bankGeo = new THREE.BufferGeometry();
  bankGeo.setAttribute("position", new THREE.Float32BufferAttribute(bankPos, 3));
  bankGeo.setIndex(bankIdx);
  bankGeo.computeVertexNormals();
  const bankMesh = new THREE.Mesh(bankGeo, sandMat);
  bankMesh.receiveShadow = true;
  scene.add(bankMesh);

  const wGeo = new THREE.BufferGeometry();
  wGeo.setAttribute("position", new THREE.Float32BufferAttribute(waterPos, 3));
  wGeo.setAttribute("uv", new THREE.Float32BufferAttribute(waterUV, 2));
  wGeo.setIndex(waterIdx);
  wGeo.computeVertexNormals();
  const waterMesh = new THREE.Mesh(wGeo, waterMat);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Second scrolling white-foam layer slightly above surface for realistic parallax flow
  const foamMesh = new THREE.Mesh(wGeo, waterFoamMat);
  foamMesh.position.y = 0.025;
  scene.add(foamMesh);

  // Smooth river stones along the shoreline
  for (let i = 0; i < 42; i++) {
    const z = -ARENA_HALF + Math.random() * ARENA_SIZE;
    const side = Math.random() < 0.5 ? -1 : 1;
    const cx = getRiverCenterX(z) + side * (riverWidth * 0.52 + Math.random() * 1.4);
    const r = 0.4 + Math.random() * 0.65;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.position.set(cx, r * 0.25, z);
    rock.scale.y = 0.52;
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }

  // Six sturdy wooden bridges crossing the extended winding river!
  for (const bz of BRIDGE_ZS) {
    addWoodenBridge(bz);
  }
}

function addDirtTrail(x1, z1, x2, z2, width = 3.2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, len), trailMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = -Math.atan2(dx, dz);
  mesh.position.set((x1 + x2) / 2, 0.025, (z1 + z2) / 2);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function addGrassTufts() {
  const bladeGeo = new THREE.ConeGeometry(0.08, 0.48, 4);
  bladeGeo.translate(0, 0.24, 0);
  const tuftMat = new THREE.MeshStandardMaterial({
    color: 0x5d7d36,
    roughness: 0.92,
    metalness: 0.0,
  });
  const count = 880;
  const inst = new THREE.InstancedMesh(bladeGeo, tuftMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * (ARENA_SIZE - 6);
    const z = (Math.random() - 0.5) * (ARENA_SIZE - 6);
    // Skip tufts inside the river channel
    if (Math.abs(x - getRiverCenterX(z)) < 5.0) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.25);
    const s = 0.78 + Math.random() * 0.95;
    dummy.scale.set(s, s * (0.8 + Math.random() * 0.7), s);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.receiveShadow = true;
  scene.add(inst);
}

function buildWoodFence() {
  const postGeo = new THREE.BoxGeometry(0.32, 1.6, 0.32);
  const railGeo = new THREE.BoxGeometry(8.0, 0.14, 0.14);
  const sides = [
    { x: 0, z: -ARENA_HALF, rot: 0 },
    { x: 0, z: ARENA_HALF, rot: 0 },
    { x: -ARENA_HALF, z: 0, rot: Math.PI / 2 },
    { x: ARENA_HALF, z: 0, rot: Math.PI / 2 },
  ];
  for (const s of sides) {
    const segCount = Math.floor(ARENA_SIZE / 8);
    for (let i = 0; i <= segCount; i++) {
      const offset = -ARENA_HALF + i * 8;
      const px = s.rot === 0 ? offset : s.x;
      const pz = s.rot === 0 ? s.z : offset;
      // Leave open visual gap where river passes under perimeter
      if (s.rot === 0 && Math.abs(px - getRiverCenterX(pz)) < 6.0) continue;

      const post = new THREE.Mesh(postGeo, barkMat);
      post.position.set(px, 0.8, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      scene.add(post);

      if (i < segCount) {
        const mx = s.rot === 0 ? offset + 4 : s.x;
        const mz = s.rot === 0 ? s.z : offset + 4;
        if (s.rot === 0 && Math.abs(mx - getRiverCenterX(mz)) < 6.5) continue;
        for (const ry of [0.58, 1.15]) {
          const rail = new THREE.Mesh(railGeo, woodMat);
          rail.position.set(mx, ry, mz);
          rail.rotation.y = s.rot;
          rail.castShadow = true;
          scene.add(rail);
        }
      }
    }
  }
}

function buildForestWorld() {
  // Massive mountain valley ground plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(680, 680), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Climbable grassy hills & 360° mountain range!
  buildValleyHills();
  buildMountainRange();

  // Winding river + sandy banks + 4 wooden bridges
  buildRiver();

  // Dirt paths connecting lodge, campfire, cabins, and both bridges
  const nBridgeX = getRiverCenterX(-24);
  const sBridgeX = getRiverCenterX(24);
  addDirtTrail(nBridgeX - 6, -24, 14, -10, 3.2);
  addDirtTrail(sBridgeX - 6, 24, 6, 6, 3.2);
  addDirtTrail(14, -4, 6, 6, 3.6);
  addDirtTrail(14, -4, 42, 16, 3.0);
  addDirtTrail(14, -4, 34, -40, 3.0);
  addDirtTrail(nBridgeX - 6, -24, -40, -16, 3.0);
  addDirtTrail(sBridgeX - 6, 24, -36, 28, 3.0);

  // Central village campfire & big Christmas decorations!
  addCampfire(6, 6);

  // Giant Decorated Christmas Tree with star, glowing ornaments & gifts
  const addChristmasTree = (tx, tz) => {
    const xmas = new THREE.Group();
    xmas.position.set(tx, 0, tz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.2, 8), barkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    xmas.add(trunk);

    const greenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 });
    const tiers = [
      { y: 2.8, r: 3.4, h: 3.2 },
      { y: 5.0, r: 2.65, h: 2.8 },
      { y: 6.9, r: 1.9, h: 2.5 },
      { y: 8.5, r: 1.15, h: 2.0 },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 10), greenMat);
      cone.position.y = t.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      xmas.add(cone);
    }

    // Bright glowing Golden Star on top
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    star.position.y = 9.95;
    xmas.add(star);

    const treeLight = new THREE.PointLight(0xffd27d, 5.5, 16, 1.8);
    treeLight.position.set(0, 6.2, 0);
    xmas.add(treeLight);

    // Colorful glowing ornaments spiraled around tree
    const ornColors = [0xef4444, 0xfbbf24, 0x3b82f6, 0x22c55e, 0xf43f5e];
    const ornGeo = new THREE.SphereGeometry(0.18, 8, 8);
    for (let i = 0; i < 36; i++) {
      const tier = tiers[i % tiers.length];
      const ang = i * 1.45;
      const rad = tier.r * 0.78;
      const oy = tier.y - tier.h * 0.25 + (Math.random() * 0.6);
      const mat = new THREE.MeshBasicMaterial({ color: ornColors[i % ornColors.length] });
      const orb = new THREE.Mesh(ornGeo, mat);
      orb.position.set(Math.cos(ang) * rad, oy, Math.sin(ang) * rad);
      xmas.add(orb);
    }

    // Festive wrapped gift boxes underneath
    const giftColors = [0xdc2626, 0x16a34a, 0x2563eb, 0xeab308];
    for (let g = 0; g < 6; g++) {
      const ga = (g / 6) * Math.PI * 2;
      const gift = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.75, 0.95),
        new THREE.MeshStandardMaterial({ color: giftColors[g % giftColors.length], roughness: 0.55 })
      );
      gift.position.set(Math.cos(ga) * 2.1, 0.375, Math.sin(ga) * 2.1);
      gift.rotation.y = ga;
      gift.castShadow = true;
      xmas.add(gift);
    }

    scene.add(xmas);
    registerBoxCollider(tx, tz, 1.5, 4.5, 1.5);
  };

  // Cute Snowmen
  const addSnowman = (sx, sz, rotY = 0) => {
    const sm = new THREE.Group();
    sm.position.set(sx, 0, sz);
    sm.rotation.y = rotY;
    const sMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), sMat);
    b1.position.y = 0.62;
    b1.castShadow = true;
    sm.add(b1);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), sMat);
    b2.position.y = 1.52;
    b2.castShadow = true;
    sm.add(b2);
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), sMat);
    b3.position.y = 2.2;
    b3.castShadow = true;
    sm.add(b3);
    // Red scarf
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.33, 0.08, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.9;
    sm.add(scarf);
    // Carrot nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.3, 6),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 })
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 2.2, 0.36);
    sm.add(nose);
    scene.add(sm);
    registerBoxCollider(sx, sz, 1.2, 2.4, 1.2);
  };

  addChristmasTree(11, -1);
  addSnowman(2.5, 4.5, 0.8);
  addSnowman(15, 2, -0.5);
  addSnowman(sBridgeX + 8.5, 19, -1.2);
  addWoodCrate(10.5, 4.2, 2.2, 1.8, 2.2);
  addWoodCrate(8.4, 4.8, 1.5, 1.2, 1.5);

  const addBigCrate = (x, z, w, h, d, stacked = false) => {
    addWoodCrate(x, z, w, h, d);
    if (stacked) {
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.68, h * 0.65, d * 0.68),
        woodMat
      );
      top.position.set(x + (w * 0.08), h + (h * 0.65) / 2, z - (d * 0.06));
      top.rotation.y = 0.25;
      top.castShadow = true;
      top.receiveShadow = true;
      scene.add(top);
      registerBoxCollider(x + (w * 0.08), z - (d * 0.06), w * 0.68, h * 0.65, d * 0.68, h);
    }
  };

  // Large hide/cover boxes across the central village & campfire
  addBigCrate(1, 2, 2.8, 2.1, 2.0, true);
  addBigCrate(13, 10, 3.0, 2.2, 2.2, true);
  addBigCrate(18, 2, 2.4, 1.6, 2.4, false);
  addBigCrate(2, 16, 2.8, 1.8, 1.8, false);

  // Tactical bridgehead cover boxes (North & South bridges)
  addBigCrate(nBridgeX + 9.5, -20.5, 2.8, 2.1, 2.0, true);
  addBigCrate(nBridgeX - 9.5, -27.5, 2.6, 1.9, 2.2, false);
  addBigCrate(sBridgeX + 9.5, 20.5, 2.8, 2.1, 2.0, true);
  addBigCrate(sBridgeX - 9.5, 27.5, 2.8, 1.9, 2.2, true);

  // Cabin yard cover boxes (West, Cottage, East, North Ridge)
  addBigCrate(-40, -10, 2.6, 2.0, 2.2, true);
  addBigCrate(-34, -20, 3.0, 2.2, 2.0, false);
  addBigCrate(-35, 24, 2.8, 2.0, 2.0, true);
  addBigCrate(-48, 34, 2.6, 1.9, 2.4, false);
  addBigCrate(39, 13, 2.8, 2.2, 2.2, true);
  addBigCrate(50, 26, 3.0, 2.1, 2.2, false);
  addBigCrate(30, -36, 2.8, 2.1, 2.0, true);
  addBigCrate(42, -40, 2.6, 1.8, 2.4, false);

  // Open-field cover stacks across the big valley
  addBigCrate(28, 14, 3.2, 2.3, 2.2, true);
  addBigCrate(34, -18, 3.0, 2.1, 2.4, true);
  addBigCrate(8, -28, 2.8, 1.9, 2.2, false);
  addBigCrate(-26, 8, 3.0, 2.2, 2.2, true);
  addBigCrate(-46, 8, 2.8, 2.0, 2.2, false);
  addBigCrate(-30, -36, 3.0, 2.2, 2.2, true);
  addBigCrate(18, 42, 3.0, 2.2, 2.0, true);
  addBigCrate(46, -6, 3.0, 2.1, 2.4, true);

  // Village Cabins / Houses (gewal) — all fully ENTERABLE!
  addCabin(18, -8, 11.2, 8.2, 4.4, true);   // Central Ranger Lodge
  addCabin(-44, -16, 8.8, 7.0, 4.1, false); // West Bank Cabin
  addCabin(-40, 30, 8.4, 6.8, 4.0, false);  // Riverside Cottage
  addCabin(46, 18, 9.0, 7.2, 4.2, false);   // East Woods Cabin
  addCabin(36, -44, 8.6, 6.8, 4.1, false);  // North Ridge Cabin
  addWatchtower(24, 34);                    // Tall Lookout Tower

  // Square Fort Towers (kotu gewal) with climbable ladders (inimaga)!
  addFortTower(-2, -16, 5.4, 5.2);   // Central North Fort
  addFortTower(32, 2, 5.6, 5.8);     // East Sniper Fort
  addFortTower(-36, -4, 5.4, 5.2);   // West River Fort
  addFortTower(8, 36, 5.4, 5.0);     // South Bridge Fort
  addFortTower(-16, -92, 5.8, 6.2);  // Far North Watch Fort
  addFortTower(16, 92, 5.8, 6.0);    // Far South Watch Fort

  // Outer Village Cabins & Tactical Camps across the expanded 320x320 valley!
  addCabin(-76, -82, 8.8, 7.0, 4.1, false); // North-West Village Cabin
  addCabin(76, -84, 9.2, 7.2, 4.2, false);  // North-East Village Cabin
  addCabin(82, 78, 8.8, 7.0, 4.1, false);   // South-East Outpost Cabin
  addCabin(-82, 82, 8.6, 6.8, 4.0, false);  // South-West Outpost Cabin
  addCampfire(0, -82);                      // North Campfire
  addCampfire(6, 84);                       // South Campfire

  // Abandoned Stone Bunker Outpost (dual open entryways + interior lantern!)
  const addBunker = (bx, bz) => {
    const bw = 11.5;
    const bd = 9.0;
    const bh = 3.2;
    const wt = 0.6;
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);
    const put = (wx, wz, ww, wh, wd, wy = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), stoneWallMat);
      m.position.set(wx, wy + wh / 2, wz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      registerBoxCollider(bx + wx, bz + wz, ww, wh, wd, wy);
    };
    put(0, -bd / 2, bw, bh, wt); // back
    put(-bw / 2, 0, wt, bh, bd); // left
    put(bw / 2, 0, wt, bh, bd);  // right
    put(-3.4, bd / 2, 4.6, bh, wt); // front-left
    put(3.4, bd / 2, 4.6, bh, wt);  // front-right
    const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, 0.35, bd + 0.6), roofMat);
    roof.position.y = bh + 0.175;
    roof.castShadow = true;
    roof.receiveShadow = true;
    g.add(roof);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), windowGlowMat);
    lamp.position.y = bh - 0.3;
    g.add(lamp);
    const light = new THREE.PointLight(0xffb35c, 4.8, 16, 1.8);
    light.position.y = bh - 0.6;
    g.add(light);
    scene.add(g);
  };
  addBunker(-86, -16);
  addBunker(88, -12);

  // Additional outer forest trees & boulders across the expanded valley
  const outerValleyTrees = [
    [-98, -42, "pine", 1.35], [-104, 18, "oak", 1.25], [-96, 56, "pine", 1.3],
    [98, -44, "pine", 1.35], [106, 22, "oak", 1.25], [98, 54, "pine", 1.3],
    [-46, -108, "pine", 1.4], [48, -106, "oak", 1.3], [-48, 110, "pine", 1.35],
    [52, 108, "oak", 1.28], [-126, -24, "pine", 1.4], [126, -18, "pine", 1.38],
    [-124, 42, "oak", 1.3], [124, 46, "oak", 1.3], [-76, -122, "pine", 1.35],
    [76, -122, "pine", 1.35], [-74, 122, "pine", 1.35], [78, 120, "pine", 1.35],
  ];
  for (const [tx, tz, type, s] of outerValleyTrees) {
    if (Math.abs(tx - getRiverCenterX(tz)) < 8.0) continue;
    if (type === "oak") addOakTree(tx, tz, s, true);
    else addPineTree(tx, tz, s, true);
  }
  addBoulder(-94, -2, 4.4, 2.8, 3.6);
  addBoulder(96, 4, 4.6, 2.9, 3.8);
  addBoulder(-54, -92, 4.2, 2.6, 3.5);
  addBoulder(56, 94, 4.2, 2.7, 3.4);

  // Tall Stone & Timber Pillars (kulunu) around the valley (kept clear of bridges!)
  addStonePillar(-4, 10, 0.95, 7.2);
  addStonePillar(16, 14, 0.9, 6.8);
  addStonePillar(-26, -38, 1.05, 8.2);
  addStonePillar(26, -28, 1.0, 7.8);
  addStonePillar(-26, 38, 1.0, 7.6);
  addStonePillar(44, -18, 1.05, 8.4);
  addStonePillar(-48, -32, 1.05, 8.0);
  addStonePillar(50, 36, 1.0, 7.8);

  // Rich playable forest clearing trees (well spaced away from river & cabins)
  const innerTrees = [
    [-2, -32, "pine", 1.2], [12, -30, "oak", 1.15], [24, -22, "pine", 1.25],
    [40, -22, "oak", 1.2], [52, -4, "pine", 1.3], [58, -32, "oak", 1.2],
    [58, 38, "pine", 1.25], [38, 44, "oak", 1.18], [10, 46, "pine", 1.22],
    [32, 8, "oak", 1.1], [2, 34, "pine", 1.15], [56, 8, "pine", 1.25],
    [-34, -40, "pine", 1.3], [-52, -38, "oak", 1.25], [-58, -10, "pine", 1.25],
    [-60, 12, "oak", 1.2], [-56, 38, "pine", 1.3], [-32, 48, "oak", 1.2],
    [-54, -2, "pine", 1.15], [-34, 4, "oak", 1.12], [-28, -46, "pine", 1.22],
    [-46, 16, "pine", 1.15], [-50, 48, "oak", 1.28], [-64, 26, "pine", 1.3],
    [-64, -28, "oak", 1.25], [20, -56, "pine", 1.3], [50, -52, "oak", 1.22],
    [64, -18, "pine", 1.3], [64, 22, "oak", 1.24], [48, 56, "pine", 1.28],
    [18, 60, "oak", 1.22], [-18, 58, "pine", 1.25], [-46, -58, "pine", 1.3],
    [4, -58, "oak", 1.2], [62, 54, "oak", 1.25], [-62, -52, "pine", 1.3],
  ];
  for (const [tx, tz, type, s] of innerTrees) {
    if (Math.abs(tx - getRiverCenterX(tz)) < 7.0) continue;
    if (type === "oak") addOakTree(tx, tz, s, true);
    else addPineTree(tx, tz, s, true);
  }

  // Mossy boulders & fallen logs across the valley
  addBoulder(2, -16, 3.6, 2.1, 3.0);
  addBoulder(30, -8, 3.8, 2.4, 3.2);
  addBoulder(-32, -8, 3.6, 2.2, 2.8);
  addBoulder(14, 24, 3.4, 2.0, 2.8);
  addBoulder(44, -2, 4.0, 2.5, 3.4);
  addBoulder(-48, 4, 3.8, 2.4, 3.2);
  addBoulder(36, 48, 3.5, 2.2, 3.0);
  addFallenLog(10, 16, 5.8, 0.35);
  addFallenLog(-28, -28, 6.2, -0.45);
  addFallenLog(28, -32, 5.6, 0.5);
  addFallenLog(-48, 40, 6.0, 0.25);

  // Forest bushes & undergrowth
  const bushes = [
    [12, -15], [25, -4], [2, 12], [-28, -14], [-34, 20], [38, 26],
    [44, -14], [18, 42], [-48, -24], [28, -50], [-22, -52], [54, -28],
    [52, 32], [-52, 28], [-6, 44], [6, -42], [32, 26], [-32, -32],
  ];
  for (const [bx, bz] of bushes) {
    if (Math.abs(bx - getRiverCenterX(bz)) < 6.0) continue;
    addBush(bx, bz, 0.95 + Math.random() * 0.55);
  }

  // Dense surrounding forest ring outside the valley fence
  const outerCount = 128;
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.06;
    const dist = ARENA_HALF + 8 + Math.random() * 44;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (Math.abs(tx - getRiverCenterX(tz)) < 7.0) continue;
    const scale = 1.15 + Math.random() * 0.8;
    if (i % 3 === 0) addOakTree(tx, tz, scale, false);
    else addPineTree(tx, tz, scale, false);
  }

  buildWoodFence();
  addGrassTufts();
}

buildForestWorld();

// =============================================================================
// MAP 2: 3-FLOOR INDOOR TACTICAL BUILDING (Rooms, Doors, Stairs, Cover & Lights!)
// Isolated cleanly at Z = 600 so zero forest props ever clip inside!
// =============================================================================
const BLD_OX = 0;
const BLD_OZ = 600;
const BLD_W = 36;
const BLD_D = 28;
const BLD_FLOOR_H = 4.6;
const buildingGroup = new THREE.Group();
buildingGroup.position.set(BLD_OX, 0, BLD_OZ);
scene.add(buildingGroup);

const bldFloorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.72, metalness: 0.08 });
const bldWallMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.85, metalness: 0.03 });
const bldTrimMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.55, metalness: 0.35 });
const bldDoorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.7, metalness: 0.06 });
const bldStairMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78, metalness: 0.15 });
const bldLightBarMat = new THREE.MeshBasicMaterial({ color: 0xfff7dc });

function addBldWall(lx, ly, lz, w, h, d, mat = bldWallMat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(lx, ly + h / 2, lz);
  m.castShadow = true;
  m.receiveShadow = true;
  buildingGroup.add(m);
  registerBoxCollider(BLD_OX + lx, BLD_OZ + lz, w, h, d, ly);
}

function addBldSlab(lx, ly, lz, w, d, thick = 0.28) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, thick, d), bldFloorMat);
  m.position.set(lx, ly - thick / 2, lz);
  m.receiveShadow = true;
  m.castShadow = true;
  buildingGroup.add(m);
}

function addBldDoorFrame(lx, ly, lz, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(lx, ly, lz);
  g.rotation.y = rotY;
  // Door leaf swung open ajar so player walks straight through cleanly!
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.5, 0.12), bldDoorMat);
  door.position.set(-0.75, 1.25, 0.55);
  door.rotation.y = Math.PI / 2 - 0.38;
  door.castShadow = true;
  g.add(door);
  buildingGroup.add(g);
}

function addBldRoomProp(lx, ly, lz) {
  // Tactical cover crate / desk inside each room
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.1), bldDoorMat);
  desk.position.set(lx, ly + 0.475, lz);
  desk.castShadow = true;
  desk.receiveShadow = true;
  buildingGroup.add(desk);
  registerBoxCollider(BLD_OX + lx, BLD_OZ + lz, 2.2, 0.95, 1.1, ly);
}

function build3FloorBuilding() {
  const hw = BLD_W / 2;
  const hd = BLD_D / 2;
  const wt = 0.38;

  for (let fl = 0; fl < 3; fl++) {
    const fy = fl * BLD_FLOOR_H;

    // Floor slab with clean stairwell cutout opening!
    if (fl === 0) {
      addBldSlab(0, fy, 0, BLD_W, BLD_D, 0.3);
    } else if (fl === 1) {
      // Leave West Stairwell open: x in [-17.5, -12.0], z in [-8.5, 6.5]
      addBldSlab(3.0, fy, 0, BLD_W - 6.0, BLD_D);
      addBldSlab(-15.0, fy, -11.2, 6.0, 5.6);
      addBldSlab(-15.0, fy, 10.2, 6.0, 7.6);
    } else {
      // Leave East Stairwell open: x in [12.0, 17.5], z in [-8.5, 6.5]
      addBldSlab(-3.0, fy, 0, BLD_W - 6.0, BLD_D);
      addBldSlab(15.0, fy, -11.2, 6.0, 5.6);
      addBldSlab(15.0, fy, 10.2, 6.0, 7.6);
    }

    // Outer perimeter walls
    addBldWall(0, fy, -hd, BLD_W, BLD_FLOOR_H, wt); // North outer
    addBldWall(0, fy, hd, BLD_W, BLD_FLOOR_H, wt);  // South outer
    addBldWall(-hw, fy, 0, wt, BLD_FLOOR_H, BLD_D); // West outer
    addBldWall(hw, fy, 0, wt, BLD_FLOOR_H, BLD_D);  // East outer

    // Interior walls dividing each floor into 4 rooms + wide central hallway (z in [-3, 3])!
    // North room divider (x = 0)
    addBldWall(0, fy, -8.5, wt, BLD_FLOOR_H, 10.6);
    // South room divider (x = 0)
    addBldWall(0, fy, 8.5, wt, BLD_FLOOR_H, 10.6);

    // North hallway walls with wide 2.8m open doors into NW & NE rooms
    addBldWall(-9.0, fy, -3.2, 6.2, BLD_FLOOR_H, wt);
    addBldWall(-1.8, fy, -3.2, 3.6, BLD_FLOOR_H, wt);
    addBldDoorFrame(-4.7, fy, -3.2, 0);

    addBldWall(9.0, fy, -3.2, 6.2, BLD_FLOOR_H, wt);
    addBldWall(1.8, fy, -3.2, 3.6, BLD_FLOOR_H, wt);
    addBldDoorFrame(4.7, fy, -3.2, 0);

    // South hallway walls with wide 2.8m open doors into SW & SE rooms
    addBldWall(-9.0, fy, 3.2, 6.2, BLD_FLOOR_H, wt);
    addBldWall(-1.8, fy, 3.2, 3.6, BLD_FLOOR_H, wt);
    addBldDoorFrame(-4.7, fy, 3.2, Math.PI);

    addBldWall(9.0, fy, 3.2, 6.2, BLD_FLOOR_H, wt);
    addBldWall(1.8, fy, 3.2, 3.6, BLD_FLOOR_H, wt);
    addBldDoorFrame(4.7, fy, 3.2, Math.PI);

    // Room tactical cover desks & crates
    addBldRoomProp(-6.5, fy, -8.5);
    addBldRoomProp(6.5, fy, -8.5);
    addBldRoomProp(-6.5, fy, 8.5);
    addBldRoomProp(6.5, fy, 8.5);

    // Center hallway cover pillar
    addBldWall(0, fy, 0, 1.3, BLD_FLOOR_H, 1.3, bldTrimMat);

    // Overhead fluorescent ceiling bars + 1 clean bright PointLight per floor (WebGL uniform safe!)
    for (const lx of [-8, 0, 8]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.42), bldLightBarMat);
      bar.position.set(lx, fy + BLD_FLOOR_H - 0.36, 0);
      buildingGroup.add(bar);
    }
    const floorLight = new THREE.PointLight(0xfff4dd, 28, 48, 1.0);
    floorLight.position.set(0, fy + BLD_FLOOR_H - 0.75, 0);
    buildingGroup.add(floorLight);
  }

  // Roof ceiling slab closing Floor 3
  addBldSlab(0, BLD_FLOOR_H * 3, 0, BLD_W + 0.6, BLD_D + 0.6, 0.4);

  // Smooth sloped concrete stair ramps + decorative step treads
  const buildStair = (lx, zStart, yStart, zEnd, yEnd) => {
    const steps = 14;
    const len = zEnd - zStart;
    const rise = yEnd - yStart;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const sy = yStart + rise * t;
      const sz = zStart + len * t;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, Math.abs(rise / steps) + 0.18, Math.abs(len / steps) + 0.18),
        bldStairMat
      );
      tread.position.set(lx, sy, sz);
      tread.castShadow = true;
      tread.receiveShadow = true;
      buildingGroup.add(tread);
    }
  };
  // Floor 1 -> Floor 2 (West stairwell)
  buildStair(-14.8, -8.0, 0.0, 6.0, BLD_FLOOR_H);
  // Floor 2 -> Floor 3 (East stairwell)
  buildStair(14.8, 6.0, BLD_FLOOR_H, -8.0, BLD_FLOOR_H * 2);
}

build3FloorBuilding();

function getBuildingFloorY(wx, wz, feetY) {
  const lx = wx - BLD_OX;
  const lz = wz - BLD_OZ;
  if (Math.abs(lx) > BLD_W / 2 + 1 || Math.abs(lz) > BLD_D / 2 + 1) return 0;

  // Check West Stairwell Ramp (Floor 1 -> Floor 2)
  if (lx >= -17.4 && lx <= -12.2 && lz >= -8.4 && lz <= 6.4) {
    const t = Math.max(0, Math.min(1, (lz - -8.0) / 14.0));
    const rampY = t * BLD_FLOOR_H;
    if (Math.abs(feetY - rampY) <= 1.8) return rampY;
  }

  // Check East Stairwell Ramp (Floor 2 -> Floor 3)
  if (lx >= 12.2 && lx <= 17.4 && lz >= -8.4 && lz <= 6.4 && feetY >= BLD_FLOOR_H - 1.6) {
    const t = Math.max(0, Math.min(1, (6.0 - lz) / 14.0));
    const rampY = BLD_FLOOR_H + t * BLD_FLOOR_H;
    if (Math.abs(feetY - rampY) <= 1.8) return rampY;
  }

  // Otherwise snap cleanly to the floor slab directly beneath the player's feet!
  if (feetY >= BLD_FLOOR_H * 2 - 0.8) return BLD_FLOOR_H * 2;
  if (feetY >= BLD_FLOOR_H - 0.8) return BLD_FLOOR_H;
  return 0;
}

const BUILDING_SPAWNS = [
  { x: BLD_OX - 5.5, y: 0, z: BLD_OZ },
  { x: BLD_OX + 5.5, y: 0, z: BLD_OZ },
  { x: BLD_OX - 5.5, y: BLD_FLOOR_H, z: BLD_OZ },
  { x: BLD_OX + 5.5, y: BLD_FLOOR_H, z: BLD_OZ },
  { x: BLD_OX - 5.5, y: BLD_FLOOR_H * 2, z: BLD_OZ },
  { x: BLD_OX + 5.5, y: BLD_FLOOR_H * 2, z: BLD_OZ },
];

// =============================================================================
// MAP 3: LWRP-STYLE WAREHOUSE DEPOT (CQB Shipping-Container Arena at x = 600)
// =============================================================================
const WH_OX = 600;
const WH_OZ = 0;
const WH_W = 48;
const WH_D = 36;
const WH_H = 10.5;
const warehouseGroup = new THREE.Group();
warehouseGroup.position.set(WH_OX, 0, WH_OZ);
scene.add(warehouseGroup);

const whFloorMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.78, metalness: 0.08 });
const whWallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.12 });
const whRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.25 });
const whCrateMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.84, metalness: 0.04 });

function addWhBox(lx, ly, lz, sx, sy, sz, mat, solid = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
  m.position.set(lx, ly + sy / 2, lz);
  m.castShadow = false;
  m.receiveShadow = true;
  warehouseGroup.add(m);
  if (solid) {
    obstacles.push({
      minX: WH_OX + lx - sx / 2,
      maxX: WH_OX + lx + sx / 2,
      minY: ly,
      maxY: ly + sy,
      minZ: WH_OZ + lz - sz / 2,
      maxZ: WH_OZ + lz + sz / 2,
    });
  }
  return m;
}

{
  // Concrete depot floor & high steel roof
  addWhBox(0, -0.4, 0, WH_W + 1, 0.4, WH_D + 1, whFloorMat, false);
  addWhBox(0, WH_H, 0, WH_W + 1, 0.4, WH_D + 1, whRoofMat, false);

  // Perimeter warehouse walls
  addWhBox(0, 0, -WH_D / 2, WH_W + 1, WH_H, 0.8, whWallMat);
  addWhBox(0, 0, WH_D / 2, WH_W + 1, WH_H, 0.8, whWallMat);
  addWhBox(-WH_W / 2, 0, 0, 0.8, WH_H, WH_D, whWallMat);
  addWhBox(WH_W / 2, 0, 0, 0.8, WH_H, WH_D, whWallMat);

  // Iconic colorful LWRP shipping containers (creating clean left / center / right CQB lanes!)
  const cRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.56, metalness: 0.25 });
  const cBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.56, metalness: 0.25 });
  const cTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.56, metalness: 0.25 });
  const cYellow = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.56, metalness: 0.22 });
  const cOlive = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.58, metalness: 0.22 });

  addWhBox(-10, 0, -8, 8.2, 2.9, 2.9, cRed);
  addWhBox(10, 0, 8, 8.2, 2.9, 2.9, cBlue);
  addWhBox(-10, 0, 8, 2.9, 2.9, 8.0, cYellow);
  addWhBox(10, 0, -8, 2.9, 2.9, 8.0, cTeal);
  addWhBox(0, 0, 0, 7.6, 2.9, 2.9, cOlive);

  // Stacked wooden tactical cover crates
  addWhBox(-16, 0, 0, 2.2, 2.0, 2.2, whCrateMat);
  addWhBox(16, 0, 0, 2.2, 2.0, 2.2, whCrateMat);
  addWhBox(0, 0, -10.5, 3.0, 1.8, 2.0, whCrateMat);
  addWhBox(0, 0, 10.5, 3.0, 1.8, 2.0, whCrateMat);
  addWhBox(-4.8, 0, 0, 1.6, 1.4, 1.6, whCrateMat);
  addWhBox(4.8, 0, 0, 1.6, 1.4, 1.6, whCrateMat);

  // Overhead skylight panels + 2 clean high-bay PointLights (WebGL uniform safe!)
  const skyGlowMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (const lx of [-12, 0, 12]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 1.1), skyGlowMat);
    lamp.position.set(lx, WH_H - 0.12, 0);
    warehouseGroup.add(lamp);
  }
  const whLight1 = new THREE.PointLight(0xfff7ed, 42, 56, 1.0);
  whLight1.position.set(-10, WH_H - 1.0, 0);
  warehouseGroup.add(whLight1);
  const whLight2 = new THREE.PointLight(0xe0f2fe, 42, 56, 1.0);
  whLight2.position.set(10, WH_H - 1.0, 0);
  warehouseGroup.add(whLight2);
}

const WAREHOUSE_SPAWNS = [
  { x: WH_OX - 18, y: 0, z: WH_OZ - 12, team: "blue" },
  { x: WH_OX - 18, y: 0, z: WH_OZ + 12, team: "blue" },
  { x: WH_OX + 18, y: 0, z: WH_OZ - 12, team: "red" },
  { x: WH_OX + 18, y: 0, z: WH_OZ + 12, team: "red" },
  { x: WH_OX - 19, y: 0, z: WH_OZ, team: "blue" },
  { x: WH_OX + 19, y: 0, z: WH_OZ, team: "red" },
];

// =============================================================================
// REALISTIC THIRD-PERSON RANGER / HUNTER CHARACTER
// =============================================================================
const playerRig = new THREE.Group();
scene.add(playerRig);

const playerBodyGroup = new THREE.Group();
playerRig.add(playerBodyGroup);

const jacketMat = new THREE.MeshStandardMaterial({ color: 0x4f5d3e, roughness: 0.85, metalness: 0.05 });
const pantsMat = new THREE.MeshStandardMaterial({ color: 0x4d4033, roughness: 0.9, metalness: 0.03 });
const bootMat = new THREE.MeshStandardMaterial({ color: 0x2c221b, roughness: 0.78, metalness: 0.08 });
const packMat = new THREE.MeshStandardMaterial({ color: 0x6b4f34, roughness: 0.88, metalness: 0.04 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a984, roughness: 0.75, metalness: 0.02 });
const capMat = new THREE.MeshStandardMaterial({ color: 0x3b462d, roughness: 0.85, metalness: 0.03 });

// Smooth sculpted Capsule limbs & sleek rounded sneakers (less boxy!)
const legGeo = new THREE.CapsuleGeometry(0.105, 0.52, 8, 16);
const bootGeo = new THREE.CapsuleGeometry(0.082, 0.16, 6, 12);
bootGeo.rotateX(Math.PI / 2);

const leftLegPivot = new THREE.Group();
leftLegPivot.position.set(-0.15, 0.78, 0);
playerBodyGroup.add(leftLegPivot);
const leftLeg = new THREE.Mesh(legGeo, pantsMat);
leftLeg.position.y = -0.34;
leftLeg.castShadow = true;
leftLegPivot.add(leftLeg);
const leftBoot = new THREE.Mesh(bootGeo, bootMat);
leftBoot.position.set(0, -0.71, -0.04);
leftBoot.castShadow = true;
leftLegPivot.add(leftBoot);
const leftKnee = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.1), bootMat);
leftKnee.position.set(0, -0.38, -0.11);
leftLegPivot.add(leftKnee);

const rightLegPivot = new THREE.Group();
rightLegPivot.position.set(0.15, 0.78, 0);
playerBodyGroup.add(rightLegPivot);
const rightLeg = new THREE.Mesh(legGeo, pantsMat);
rightLeg.position.y = -0.34;
rightLeg.castShadow = true;
rightLegPivot.add(rightLeg);
const rightBoot = new THREE.Mesh(bootGeo, bootMat);
rightBoot.position.set(0, -0.71, -0.04);
rightBoot.castShadow = true;
rightLegPivot.add(rightBoot);
const rightKnee = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.1), bootMat);
rightKnee.position.set(0, -0.38, -0.11);
rightLegPivot.add(rightKnee);

// Shared stylized hoodie character builder (matching sleek minimalist hoodie + messy hair look!)
function makeFleeceBumpTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1800; i++) {
    const v = 105 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

const fleeceBump = makeFleeceBumpTexture();
const hairMat = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.78, metalness: 0.08 });
const smoothFaceMat = new THREE.MeshStandardMaterial({ color: 0xe6e0da, roughness: 0.58, metalness: 0.04 });
const cordMat = new THREE.MeshStandardMaterial({ color: 0xd8d8d4, roughness: 0.7 });

function buildMessyHair(headGroup) {
  const boyHair = new THREE.Group();
  boyHair.name = "boyHair";
  // Inner full hair cap covering back, top & sides (leaves smooth minimalist face clear!)
  const baseCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.208, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  baseCap.position.set(0, 0.015, 0.02);
  baseCap.rotation.x = 0.25;
  baseCap.castShadow = true;
  boyHair.add(baseCap);

  // Layered spiky/swept messy hair tufts matching the reference silhouette
  const tufts = [
    { x: -0.1, y: 0.14, z: -0.15, rx: -0.6, ry: 0.2, rz: 0.35, s: [0.06, 0.12, 0.08] },
    { x: -0.02, y: 0.155, z: -0.16, rx: -0.55, ry: 0.0, rz: 0.1, s: [0.065, 0.13, 0.08] },
    { x: 0.07, y: 0.145, z: -0.15, rx: -0.6, ry: -0.25, rz: -0.25, s: [0.06, 0.12, 0.08] },
    { x: -0.08, y: 0.21, z: -0.02, rx: 0.2, ry: 0.2, rz: 0.5, s: [0.075, 0.14, 0.09] },
    { x: 0.0, y: 0.225, z: 0.01, rx: 0.28, ry: 0.0, rz: -0.08, s: [0.085, 0.15, 0.1] },
    { x: 0.09, y: 0.205, z: -0.01, rx: 0.22, ry: -0.2, rz: -0.45, s: [0.075, 0.14, 0.09] },
    { x: -0.185, y: 0.07, z: -0.02, rx: 0.15, ry: 0.2, rz: 1.05, s: [0.055, 0.13, 0.09] },
    { x: -0.175, y: 0.02, z: 0.06, rx: 0.35, ry: 0.3, rz: 1.2, s: [0.05, 0.12, 0.08] },
    { x: 0.185, y: 0.07, z: -0.02, rx: 0.15, ry: -0.2, rz: -1.05, s: [0.055, 0.13, 0.09] },
    { x: 0.175, y: 0.02, z: 0.06, rx: 0.35, ry: -0.3, rz: -1.2, s: [0.05, 0.12, 0.08] },
    { x: -0.09, y: 0.04, z: 0.17, rx: 1.1, ry: -0.2, rz: 0.2, s: [0.07, 0.14, 0.09] },
    { x: 0.0, y: 0.06, z: 0.19, rx: 1.15, ry: 0.0, rz: 0.0, s: [0.08, 0.15, 0.09] },
    { x: 0.09, y: 0.04, z: 0.17, rx: 1.1, ry: 0.2, rz: -0.2, s: [0.07, 0.14, 0.09] },
    { x: 0.0, y: 0.14, z: 0.16, rx: 0.85, ry: 0.0, rz: 0.0, s: [0.085, 0.14, 0.09] },
  ];
  const tuftGeo = new THREE.ConeGeometry(1, 1, 6);
  for (const t of tufts) {
    const m = new THREE.Mesh(tuftGeo, hairMat);
    m.scale.set(t.s[0], t.s[1], t.s[2]);
    m.position.set(t.x, t.y, t.z);
    m.rotation.set(t.rx, t.ry, t.rz);
    m.castShadow = true;
    boyHair.add(m);
  }
  headGroup.add(boyHair);

  // Stylish Girl Hair: smooth rounded top + soft swept bangs + long flowing side locks + bouncy ponytail + scrunchie!
  const girlHairMat = new THREE.MeshStandardMaterial({ color: 0x2c1e18, roughness: 0.72, metalness: 0.08 });
  const girlHair = new THREE.Group();
  girlHair.name = "girlHair";
  girlHair.visible = false;

  const gCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.64),
    girlHairMat
  );
  gCap.position.set(0, 0.015, 0.02);
  gCap.rotation.x = 0.22;
  gCap.castShadow = true;
  girlHair.add(gCap);

  // Soft side-framing flowing hair locks
  for (const sx of [-1, 1]) {
    const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.3, 8, 12), girlHairMat);
    sideLock.position.set(sx * 0.175, -0.09, -0.03);
    sideLock.rotation.z = sx * 0.1;
    sideLock.castShadow = true;
    girlHair.add(sideLock);

    // Swept curtain bangs
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), girlHairMat);
    bang.scale.set(1.25, 0.72, 0.65);
    bang.position.set(sx * 0.08, 0.145, -0.155);
    bang.rotation.z = sx * -0.35;
    girlHair.add(bang);
  }

  // Festive red/rose hair tie scrunchie + bouncy ponytail flowing down back
  const tie = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.026, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.6 })
  );
  tie.position.set(0, 0.09, 0.2);
  girlHair.add(tie);

  const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 10, 14), girlHairMat);
  pony.position.set(0, -0.07, 0.28);
  pony.rotation.x = 0.34;
  pony.castShadow = true;
  girlHair.add(pony);

  headGroup.add(girlHair);
  return { boyHair, girlHair };
}

const ninjaHeadbandTails = [];
const ninjaBlackMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.42, metalness: 0.14, side: THREE.DoubleSide });
const ninjaGuardMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.3, metalness: 0.78 });
const ninjaEyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

function applyCharacterGender(torsoGroup, headGroup, hoodieMat, trimMat, gender) {
  const isGirl = gender === "girl";
  if (hoodieMat) {
    // Boy = iconic glossy vibrant Orange Ninja (matching reference!), Girl = glossy vibrant Rose-Pink Ninja
    hoodieMat.color.setHex(isGirl ? 0xff4286 : 0xff7b00);
    hoodieMat.emissive.setHex(isGirl ? 0x38051a : 0x381400);
    hoodieMat.emissiveIntensity = 0.22;
    hoodieMat.roughness = 0.22;
    hoodieMat.metalness = 0.08;
    hoodieMat.bumpMap = null;
    hoodieMat.needsUpdate = true;
  }
  if (trimMat) {
    // Sleek glossy jet-black ninja headband, belt & katana
    trimMat.color.setHex(0x111216);
    trimMat.roughness = 0.38;
    trimMat.metalness = 0.16;
    trimMat.bumpMap = null;
    trimMat.needsUpdate = true;
  }
  if (torsoGroup) {
    torsoGroup.scale.set(isGirl ? 0.93 : 1.0, isGirl ? 0.97 : 1.0, isGirl ? 0.94 : 1.0);
  }
}

function buildHoodieTorsoAndHead(torsoGroup, headGroup, bodyMat, trimMat) {
  // Smooth glossy hyper-casual ninja capsule torso
  const torsoMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.165, 0.30, 12, 24),
    bodyMat
  );
  torsoMesh.position.y = 0.31;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Sleek rounded shoulders
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), bodyMat);
    sh.position.set(sx * 0.17, 0.49, 0);
    sh.castShadow = true;
    torsoGroup.add(sh);
  }

  // Iconic black ninja waist belt (obi)
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.186, 0.105, 28),
    ninjaBlackMat
  );
  belt.position.y = 0.09;
  belt.castShadow = true;
  torsoGroup.add(belt);

  // Small belt knot at the back/side
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), ninjaBlackMat);
  knot.scale.set(1.2, 0.85, 0.8);
  knot.position.set(0, 0.09, 0.175);
  torsoGroup.add(knot);

  // Sleek diagonal black katana sword across the back!
  const katanaGroup = new THREE.Group();
  katanaGroup.position.set(0.02, 0.34, 0.185);
  katanaGroup.rotation.z = -0.68;
  katanaGroup.rotation.x = 0.12;
  const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.72, 0.032), ninjaBlackMat);
  scabbard.position.y = -0.04;
  scabbard.castShadow = true;
  katanaGroup.add(scabbard);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.068), ninjaGuardMat);
  guard.position.y = 0.28;
  katanaGroup.add(guard);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.24, 12), ninjaBlackMat);
  handle.position.y = 0.41;
  handle.castShadow = true;
  katanaGroup.add(handle);
  torsoGroup.add(katanaGroup);

  // Smooth glossy neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 16), bodyMat);
  neck.position.set(0, 0.61, 0);
  torsoGroup.add(neck);

  // Iconic big smooth glossy round Ninja Head!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.285, 36, 28), bodyMat);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Sleek black ninja headband wrapped cleanly around the sphere head
  const headband = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 36, 12, 0, Math.PI * 2, Math.PI * 0.33, Math.PI * 0.24),
    ninjaBlackMat
  );
  headband.rotation.x = -0.04;
  headband.castShadow = true;
  headGroup.add(headband);

  // Two fierce/cute slanted glowing white ninja eyes on the front (-Z)
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), ninjaEyeMat);
    eye.scale.set(1.22, 0.62, 0.32);
    eye.position.set(sx * 0.098, 0.056, -0.28);
    // Inward angry/determined ninja slant
    eye.rotation.z = sx * -0.32;
    eye.rotation.y = sx * -0.32;
    headGroup.add(eye);
  }

  // Two flowing black headband ribbon tails at the back (+Z)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.05, 0.285);
  headGroup.add(tailGroup);

  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.24, 0.022), ninjaBlackMat);
  tail1.position.set(-0.04, -0.08, 0.08);
  tail1.rotation.set(0.75, 0.1, 0.22);
  tail1.castShadow = true;
  tailGroup.add(tail1);

  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.19, 0.02), ninjaBlackMat);
  tail2.position.set(0.045, -0.06, 0.065);
  tail2.rotation.set(0.92, -0.14, -0.28);
  tail2.castShadow = true;
  tailGroup.add(tail2);

  ninjaHeadbandTails.push(tailGroup);
}

// Sculpted hand helper with palm, 4 fingers & thumb!
function createSculptedHand(side = 1) {
  const h = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.086, 0.048), smoothFaceMat);
  h.add(palm);

  const fingerGeo = new THREE.CapsuleGeometry(0.012, 0.045, 4, 8);
  const fXs = [-0.03, -0.01, 0.01, 0.03];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(fingerGeo, smoothFaceMat);
    f.position.set(fXs[i], 0.056 + (i === 1 || i === 2 ? 0.008 : 0), -0.008);
    f.rotation.x = 0.35; // lightly curled natural grip
    h.add(f);
  }

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.038, 4, 8), smoothFaceMat);
  thumb.position.set(side * -0.05, 0.01, -0.015);
  thumb.rotation.z = side * 0.65;
  thumb.rotation.x = 0.35;
  h.add(thumb);
  return h;
}

const playerHoodieMat = new THREE.MeshStandardMaterial({
  color: 0x3b4248,
  bumpMap: fleeceBump,
  bumpScale: 0.018,
  roughness: 0.92,
  metalness: 0.02,
});
const playerTrimMat = new THREE.MeshStandardMaterial({
  color: 0x2d3338,
  bumpMap: fleeceBump,
  bumpScale: 0.015,
  roughness: 0.94,
  metalness: 0.02,
});

// Torso + stylish pullover hoodie
const torsoGroup = new THREE.Group();
torsoGroup.position.y = 0.82;
playerBodyGroup.add(torsoGroup);

const playerHeadGroup = new THREE.Group();
playerHeadGroup.position.set(0, 0.78, 0);
torsoGroup.add(playerHeadGroup);

buildHoodieTorsoAndHead(torsoGroup, playerHeadGroup, playerHoodieMat, playerTrimMat);
// Make local legs & feet match the glossy vibrant Ninja body color!
leftLeg.material = playerHoodieMat;
leftBoot.material = playerHoodieMat;
rightLeg.material = playerHoodieMat;
rightBoot.material = playerHoodieMat;
leftKnee.visible = false;
rightKnee.visible = false;

// =============================================================================
// REALISTIC .GLB / .GLTF CHARACTER MODEL AUTO-LOADER (./models/boy.glb & girl.glb)
// =============================================================================
const gltfLoader = new GLTFLoader();
const loadedGlbModels = { boy: null, girl: null }; // { scene, animations }
let localGlbGroup = null;
let localGlbMixer = null;
let localGlbActions = {};
let activeGlbGender = null;

function findClip(clips, keywords) {
  for (const kw of keywords) {
    const found = clips.find((c) => c.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return clips[0] || null;
}

// Use the glossy 3D Ninja character directly (matching user reference!) instead of overriding with .glb
function attachLocalGlb() {
  if (localGlbGroup) localGlbGroup.visible = false;
  playerBodyGroup.visible = true;
  activeGlbGender = null;
  return false;
}

function setLocalGlbAnim(name) {
  if (!localGlbMixer || !localGlbActions[name] || localGlbActions.current === name) return;
  const prev = localGlbActions[localGlbActions.current];
  const next = localGlbActions[name];
  next.reset().fadeIn(0.18).play();
  if (prev) prev.fadeOut(0.18);
  localGlbActions.current = name;
}

async function tryLoadGlbCharacter(gender, url) {
  try {
    // Check quietly first so missing files don't clutter the browser console with 404s
    const res = await fetch(url, { method: "HEAD" });
    if (!res.ok) return;
    gltfLoader.load(
      url,
      (gltf) => {
        loadedGlbModels[gender] = { scene: gltf.scene, animations: gltf.animations || [] };
        if (myGender === gender) attachLocalGlb(gender);
        console.log(`[Wildwood] Loaded realistic ${gender} model from ${url}`);
      },
      undefined,
      () => {}
    );
  } catch {
    // Stay cleanly on the smooth procedural fallback character
  }
}

// Disabled .glb auto-fetch so the custom glossy 3D Ninja model is always used
// tryLoadGlbCharacter("boy", "./models/boy.glb");
// tryLoadGlbCharacter("girl", "./models/girl.glb");

function setLocalGender(gender) {
  myGender = gender === "girl" ? "girl" : "boy";
  localStorage.setItem("wildwood_character_gender", myGender);
  if (charBoyBtn) charBoyBtn.classList.toggle("active", myGender === "boy");
  if (charGirlBtn) charGirlBtn.classList.toggle("active", myGender === "girl");
  if (charNavLabelEl) charNavLabelEl.textContent = myGender.toUpperCase();
  applyCharacterGender(torsoGroup, playerHeadGroup, playerHoodieMat, playerTrimMat, myGender);
  attachLocalGlb(myGender);
}

if (charBoyBtn) charBoyBtn.addEventListener("click", () => setLocalGender("boy"));
if (charGirlBtn) charGirlBtn.addEventListener("click", () => setLocalGender("girl"));
if (charPrevBtn) charPrevBtn.addEventListener("click", () => setLocalGender(myGender === "boy" ? "girl" : "boy"));
if (charNextBtn) charNextBtn.addEventListener("click", () => setLocalGender(myGender === "boy" ? "girl" : "boy"));
setLocalGender(myGender);

// Arms: rounded hoodie sleeves, ribbed cuffs & smooth hands holding weapon
const playerAimPivot = new THREE.Group();
playerAimPivot.position.set(0, 0.56, 0);
torsoGroup.add(playerAimPivot);

const sleeveGeo = new THREE.CylinderGeometry(0.072, 0.088, 0.44, 12);
sleeveGeo.rotateX(Math.PI / 2);

const leftArm = new THREE.Mesh(sleeveGeo, playerHoodieMat);
leftArm.position.set(-0.29, -0.03, -0.2);
leftArm.rotation.y = -0.32;
leftArm.castShadow = true;
playerAimPivot.add(leftArm);

const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), playerTrimMat);
leftCuff.rotation.x = Math.PI / 2;
leftCuff.position.set(-0.22, -0.03, -0.4);
leftCuff.visible = false;
playerAimPivot.add(leftCuff);

const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), playerHoodieMat);
leftHand.position.set(-0.2, -0.03, -0.44);
leftHand.castShadow = true;
playerAimPivot.add(leftHand);

const rightArm = new THREE.Mesh(sleeveGeo, playerHoodieMat);
rightArm.position.set(0.28, -0.03, -0.2);
rightArm.castShadow = true;
playerAimPivot.add(rightArm);

const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), playerTrimMat);
rightCuff.rotation.x = Math.PI / 2;
rightCuff.position.set(0.28, -0.03, -0.41);
rightCuff.visible = false;
playerAimPivot.add(rightCuff);

const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), playerHoodieMat);
rightHand.position.set(0.28, -0.03, -0.44);
rightHand.castShadow = true;
playerAimPivot.add(rightHand);

const armGeo = new THREE.BoxGeometry(0.15, 0.17, 0.46);

const weaponGroup = new THREE.Group();
const gunBasePos = new THREE.Vector3(0.28, -0.05, -0.44);
weaponGroup.position.copy(gunBasePos);
weaponGroup.scale.setScalar(1.12);
playerAimPivot.add(weaponGroup);

// Held frag grenade mesh shown in hand when player presses [G]
const heldGrenadeMesh = new THREE.Group();
const hgBody = new THREE.Mesh(
  new THREE.SphereGeometry(0.11, 12, 10),
  new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.45, metalness: 0.65 })
);
hgBody.scale.set(1, 1.25, 1);
heldGrenadeMesh.add(hgBody);
const hgBand = new THREE.Mesh(
  new THREE.TorusGeometry(0.11, 0.018, 6, 14),
  new THREE.MeshBasicMaterial({ color: 0xf59e0b })
);
hgBand.rotation.x = Math.PI / 2;
heldGrenadeMesh.add(hgBand);
heldGrenadeMesh.position.set(0.28, -0.04, -0.48);
heldGrenadeMesh.visible = false;
playerAimPivot.add(heldGrenadeMesh);

// =============================================================================
// FIRST-PERSON REALISTIC HANDS & WEAPON VIEWMODEL (attached to camera!)
// =============================================================================
const fpsViewGroup = new THREE.Group();
fpsViewGroup.visible = false;
camera.add(fpsViewGroup);

const fpsRigPivot = new THREE.Group();
fpsViewGroup.add(fpsRigPivot);

const fpsSkinMat = new THREE.MeshStandardMaterial({
  color: 0xdcb08e,
  emissive: 0x221208,
  emissiveIntensity: 0.25,
  roughness: 0.62,
  metalness: 0.02,
});
const fpsWrapMat = new THREE.MeshStandardMaterial({
  color: 0xdedad0,
  emissive: 0x1e1d1a,
  emissiveIntensity: 0.22,
  roughness: 0.82,
  metalness: 0.04,
});
const fpsGloveMat = new THREE.MeshStandardMaterial({
  color: 0x252a32,
  emissive: 0x0b0d12,
  emissiveIntensity: 0.25,
  roughness: 0.78,
  metalness: 0.1,
});
const fpsSteelMat = new THREE.MeshStandardMaterial({
  color: 0x626c7a,
  emissive: 0x11151b,
  emissiveIntensity: 0.35,
  roughness: 0.32,
  metalness: 0.62,
});
const fpsDarkMetalMat = new THREE.MeshStandardMaterial({
  color: 0x343b45,
  emissive: 0x0c0f14,
  emissiveIntensity: 0.28,
  roughness: 0.48,
  metalness: 0.4,
});
const fpsWoodMat = new THREE.MeshStandardMaterial({
  color: 0x87522e,
  emissive: 0x1a0e05,
  emissiveIntensity: 0.22,
  roughness: 0.56,
  metalness: 0.05,
});
const fpsLensMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
const fpsDotSightMat = new THREE.MeshBasicMaterial({ color: 0xbef264 });
const fpsFlashMat = new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.95 });

// Crisp dual FPS lighting (warm key + cool rim) so both hands & gun pop in 3D everywhere!
const fpsLight = new THREE.PointLight(0xfff4e0, 3.2, 4.5, 1.2);
fpsLight.position.set(-0.22, 0.36, 0.18);
fpsViewGroup.add(fpsLight);
const fpsFillLight = new THREE.PointLight(0xcfe0ff, 1.85, 4.0, 1.3);
fpsFillLight.position.set(0.36, 0.2, 0.08);
fpsViewGroup.add(fpsFillLight);

// Tactical fingerless-glove FPS hand helper (skin forearm + white wrist wrap + black glove + exposed skin fingers!)
function buildFpsHand(side = 1) {
  const arm = new THREE.Group();

  // Warm realistic skin-toned forearm extending smoothly from bottom corner
  const forearm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.036, 0.28, 10, 18),
    fpsSkinMat
  );
  forearm.rotation.x = Math.PI / 2;
  forearm.position.set(side * 0.02, -0.02, 0.195);
  forearm.rotation.z = side * -0.14;
  arm.add(forearm);

  // Clean off-white athletic wrist wrap/tape cuff (matching reference!)
  const wrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041, 0.042, 0.042, 18),
    fpsWrapMat
  );
  wrap.rotation.x = Math.PI / 2;
  wrap.position.set(side * 0.006, -0.008, 0.072);
  arm.add(wrap);

  // Matte black fingerless tactical glove cuff & back of hand
  const cuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.039, 0.041, 0.044, 16),
    fpsGloveMat
  );
  cuff.rotation.x = Math.PI / 2;
  cuff.position.set(0, -0.004, 0.038);
  arm.add(cuff);

  const palm = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.056, 0.068),
    fpsGloveMat
  );
  palm.position.set(0, 0, -0.002);
  arm.add(palm);

  // Subtle knuckle guard ridge on glove
  const knuckles = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.018, 0.022),
    fpsDarkMetalMat
  );
  knuckles.position.set(0, 0.024, -0.026);
  arm.add(knuckles);

  // 4 exposed realistic skin-toned gripping fingers
  const fingerGeo = new THREE.CapsuleGeometry(0.0095, 0.038, 6, 10);
  const fXs = [-0.022, -0.0075, 0.0075, 0.022];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(fingerGeo, fpsSkinMat);
    f.position.set(fXs[i], 0.016, -0.046);
    f.rotation.x = Math.PI / 2 + 0.52;
    arm.add(f);
  }

  // Exposed skin-toned thumb wrapping naturally
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.036, 6, 10), fpsSkinMat);
  thumb.position.set(side * -0.038, 0.022, -0.016);
  thumb.rotation.z = side * 0.68;
  thumb.rotation.x = 0.52;
  arm.add(thumb);

  return arm;
}

// Gun root inside fpsRigPivot
const fpsGunGroup = new THREE.Group();
fpsRigPivot.add(fpsGunGroup);

// Receiver body + brushed top slide bevel + rear glowing 2-dot iron sight
const fpsReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.25), fpsSteelMat);
fpsReceiver.position.set(0, 0.015, -0.02);
fpsGunGroup.add(fpsReceiver);

const fpsRail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.22), fpsDarkMetalMat);
fpsRail.position.set(0, 0.054, -0.02);
fpsGunGroup.add(fpsRail);

// Crisp 2-dot tactical rear iron sight
for (const sx of [-0.012, 0.012]) {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.016, 0.012), fpsSteelMat);
  post.position.set(sx, 0.062, 0.088);
  fpsGunGroup.add(post);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 6, 6), fpsDotSightMat);
  dot.position.set(sx, 0.064, 0.095);
  fpsGunGroup.add(dot);
}

// Red dot optic (for SMG / Shotgun / Pistol)
const fpsOpticBase = new THREE.Group();
fpsOpticBase.position.set(0, 0.072, -0.01);
const fpsOpticFrame = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.048), fpsDarkMetalMat);
fpsOpticBase.add(fpsOpticFrame);
const fpsRedDot = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), fpsLensMat);
fpsRedDot.position.set(0, 0.002, 0.022);
fpsOpticBase.add(fpsRedDot);
fpsGunGroup.add(fpsOpticBase);

// Pistol grip
const fpsGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.115, 0.052), fpsDarkMetalMat);
fpsGrip.position.set(0, -0.055, 0.055);
fpsGrip.rotation.x = -0.26;
fpsGunGroup.add(fpsGrip);

// Stock (wood/tactical)
const fpsStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.078, 0.24), fpsWoodMat);
fpsStock.position.set(0, -0.005, 0.205);
fpsGunGroup.add(fpsStock);

// Magazine
const fpsMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.125, 0.048), fpsDarkMetalMat);
fpsMag.position.set(0, -0.068, -0.055);
fpsMag.rotation.x = 0.18;
fpsGunGroup.add(fpsMag);

// Barrel + muzzle tip
const fpsBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.36, 14), fpsSteelMat);
fpsBarrel.rotation.x = Math.PI / 2;
fpsBarrel.position.set(0, 0.022, -0.30);
fpsGunGroup.add(fpsBarrel);

const fpsMuzzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.045, 14), fpsDarkMetalMat);
fpsMuzzleTip.rotation.x = Math.PI / 2;
fpsMuzzleTip.position.set(0, 0.022, -0.47);
fpsGunGroup.add(fpsMuzzleTip);

// Shotgun pump forend
const fpsPump = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.048, 0.16), fpsWoodMat);
fpsPump.position.set(0, -0.012, -0.22);
fpsPump.visible = false;
fpsGunGroup.add(fpsPump);

// Sniper Scope
const fpsScopeGroup = new THREE.Group();
const fpsScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.26, 16), fpsDarkMetalMat);
fpsScopeTube.rotation.x = Math.PI / 2;
fpsScopeTube.position.set(0, 0.088, -0.03);
fpsScopeGroup.add(fpsScopeTube);
const fpsScopeMount1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.02), fpsSteelMat);
fpsScopeMount1.position.set(0, 0.066, 0.02);
fpsScopeGroup.add(fpsScopeMount1);
const fpsScopeMount2 = fpsScopeMount1.clone();
fpsScopeMount2.position.z = -0.08;
fpsScopeGroup.add(fpsScopeMount2);
fpsScopeGroup.visible = false;
fpsGunGroup.add(fpsScopeGroup);

// Crisp starburst Muzzle Flash at barrel tip
const fpsMuzzleFlash = new THREE.Group();
const fmCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), fpsFlashMat);
fmCore.scale.set(1.1, 1.1, 1.8);
fpsMuzzleFlash.add(fmCore);
const fmRing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.024, 0.024), fpsFlashMat);
fpsMuzzleFlash.add(fmRing);
const fmRing2 = fmRing.clone();
fmRing2.rotation.z = Math.PI / 2;
fpsMuzzleFlash.add(fmRing2);
fpsMuzzleFlash.position.set(0, 0.022, -0.50);
fpsMuzzleFlash.visible = false;
fpsGunGroup.add(fpsMuzzleFlash);

// Right & Left tactical hands in a tight converging V-grip (matching reference screenshot!)
const fpsRightHand = buildFpsHand(1);
fpsRightHand.position.set(0.038, -0.062, 0.068);
fpsRightHand.rotation.set(0.24, -0.56, -0.24);
fpsGunGroup.add(fpsRightHand);

const fpsLeftHand = buildFpsHand(-1);
fpsLeftHand.position.set(-0.048, -0.056, -0.032);
fpsLeftHand.rotation.set(0.28, 0.64, 0.34);
fpsGunGroup.add(fpsLeftHand);

// Held Grenade for FPS mode when player presses [G]
const fpsHeldGrenade = new THREE.Group();
const fgBody = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), fpsSteelMat);
fgBody.scale.set(1, 1.25, 1);
fpsHeldGrenade.add(fgBody);
const fgBand = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 16), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
fgBand.rotation.x = Math.PI / 2;
fpsHeldGrenade.add(fgBand);
fpsHeldGrenade.position.set(0.22, -0.18, -0.36);
fpsHeldGrenade.visible = false;
fpsRigPivot.add(fpsHeldGrenade);

// Real rigged 3D FPS Hands + Gun model (./models/fps_rig.glb) — replaces primitive bot hands!
const fpsGlbHolder = new THREE.Group();
fpsGlbHolder.visible = false;
fpsRigPivot.add(fpsGlbHolder);

let fpsGlbReady = false;
let fpsGlbModel = null;
const fpsGlbGunMeshes = [];
const fpsGlbAkmMeshes = [];
let fpsGlbMixer = null;
let fpsGlbActions = {};
let fpsGlbCurAnim = "";
let fpsGlbWasReloading = false;
let fpsGlbWasMuzzle = false;

// Dedicated FULL-BODY 3D weapon models centered directly inside the real rigged ArmModel hands!
// (Hides AKM_model completely so you NEVER see an AK dust cover or curved AK mag on Sniper/Shotgun/MP5/Pistol!)
const fpsCustomWeaponRoot = new THREE.Group();
fpsCustomWeaponRoot.position.set(0.095, 0.032, -0.02);
fpsGlbHolder.add(fpsCustomWeaponRoot);

const cwBlackMat = new THREE.MeshStandardMaterial({ color: 0x22262e, emissive: 0x090b0f, emissiveIntensity: 0.32, roughness: 0.44, metalness: 0.52 });
const cwGunmetalMat = new THREE.MeshStandardMaterial({ color: 0x4b5360, emissive: 0x0f1218, emissiveIntensity: 0.3, roughness: 0.34, metalness: 0.72 });
const cwSilverMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, emissive: 0x1e242b, emissiveIntensity: 0.25, roughness: 0.26, metalness: 0.82 });
const cwWoodMat = new THREE.MeshStandardMaterial({ color: 0x5d3d2c, emissive: 0x140b06, emissiveIntensity: 0.22, roughness: 0.64, metalness: 0.05 });

// --- 1) FULL-BODY BLACK TACTICAL AWM / L115A3 SNIPER ---
const fpsAwmGroup = new THREE.Group();
// Sleek boxy chassis receiver
const awmChassis = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.056, 0.48), cwBlackMat);
awmChassis.position.set(0, -0.008, -0.02);
fpsAwmGroup.add(awmChassis);
// Thumbhole rear stock + raised cheek riser + thick rubber buttpad
const awmStockTop = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.26), cwBlackMat);
awmStockTop.position.set(0, 0.002, 0.34);
fpsAwmGroup.add(awmStockTop);
const awmCheek = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.022, 0.14), cwGunmetalMat);
awmCheek.position.set(0, 0.026, 0.32);
fpsAwmGroup.add(awmCheek);
const awmStockBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.16), cwBlackMat);
awmStockBot.position.set(0, -0.058, 0.36);
fpsAwmGroup.add(awmStockBot);
const awmButtpad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.098, 0.032), cwGunmetalMat);
awmButtpad.position.set(0, -0.026, 0.465);
fpsAwmGroup.add(awmButtpad);
// Pistol grip bridge
const awmGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.095, 0.046), cwBlackMat);
awmGrip.position.set(0, -0.058, 0.19);
awmGrip.rotation.x = -0.24;
fpsAwmGroup.add(awmGrip);
// Straight boxy detachable Sniper mag
const awmMag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.095, 0.078), cwGunmetalMat);
awmMag.position.set(0, -0.068, -0.02);
fpsAwmGroup.add(awmMag);
// Bolt-action handle on right side
const awmBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.055, 8), cwSilverMat);
awmBolt.rotation.z = Math.PI / 2;
awmBolt.position.set(0.038, 0.008, 0.08);
fpsAwmGroup.add(awmBolt);
const awmBoltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), cwBlackMat);
awmBoltKnob.position.set(0.068, 0.008, 0.08);
fpsAwmGroup.add(awmBoltKnob);
// Folded front bipod tucked under forend
for (const bx of [-0.016, 0.016]) {
  const bipod = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.22, 8), cwGunmetalMat);
  bipod.rotation.x = Math.PI / 2;
  bipod.position.set(bx, -0.046, -0.26);
  fpsAwmGroup.add(bipod);
}
// Extra-long heavy black barrel + silver-accented muzzle brake
const awmBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.0145, 0.62, 16), cwGunmetalMat);
awmBarrel.rotation.x = Math.PI / 2;
awmBarrel.position.set(0, 0.012, -0.54);
fpsAwmGroup.add(awmBarrel);
const awmBrake = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.075), cwBlackMat);
awmBrake.position.set(0, 0.012, -0.84);
fpsAwmGroup.add(awmBrake);
const awmBrakeSilver = new THREE.Mesh(new THREE.BoxGeometry(0.033, 0.025, 0.022), cwSilverMat);
awmBrakeSilver.position.set(0, 0.012, -0.84);
fpsAwmGroup.add(awmBrakeSilver);
// Huge centered AWM high-mag Tactical Scope
const fpsGlbScope = new THREE.Group();
const gsTube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.26, 18), cwGunmetalMat);
gsTube.rotation.x = Math.PI / 2;
fpsGlbScope.add(gsTube);
const gsBell = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.022, 0.11, 18), cwBlackMat);
gsBell.rotation.x = Math.PI / 2;
gsBell.position.z = -0.155;
fpsGlbScope.add(gsBell);
const gsRingFront = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 18), cwGunmetalMat);
gsRingFront.rotation.x = Math.PI / 2;
gsRingFront.position.z = -0.205;
fpsGlbScope.add(gsRingFront);
const gsTurretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.026, 12), cwGunmetalMat);
gsTurretTop.position.set(0, 0.028, -0.02);
fpsGlbScope.add(gsTurretTop);
const gsTurretSide = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 12), cwGunmetalMat);
gsTurretSide.rotation.z = Math.PI / 2;
gsTurretSide.position.set(0.025, 0, -0.02);
fpsGlbScope.add(gsTurretSide);
const gsOcularRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0032, 8, 18), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
gsOcularRing.position.z = 0.132;
fpsGlbScope.add(gsOcularRing);
const gsOcularGlass = new THREE.Mesh(new THREE.CircleGeometry(0.02, 18), new THREE.MeshBasicMaterial({ color: 0x111827 }));
gsOcularGlass.position.z = 0.131;
fpsGlbScope.add(gsOcularGlass);
const gsMount1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.04, 0.024), cwGunmetalMat);
gsMount1.position.set(0, -0.026, 0.055);
fpsGlbScope.add(gsMount1);
const gsMount2 = gsMount1.clone();
gsMount2.position.z = -0.055;
fpsGlbScope.add(gsMount2);
fpsGlbScope.position.set(0, 0.068, -0.05);
fpsAwmGroup.add(fpsGlbScope);
fpsAwmGroup.visible = false;
fpsCustomWeaponRoot.add(fpsAwmGroup);

// --- 2) FULL-BODY BLACK TACTICAL HK MP5 SMG ---
const fpsGlbMp5Kit = new THREE.Group();
const mp5Rec = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.058, 0.30), cwBlackMat);
mp5Rec.position.set(0, 0.006, 0.0);
fpsGlbMp5Kit.add(mp5Rec);
const mp5TopRail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.24), cwGunmetalMat);
mp5TopRail.position.set(0, 0.04, -0.02);
fpsGlbMp5Kit.add(mp5TopRail);
const mp5RearDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 14), cwGunmetalMat);
mp5RearDrum.position.set(0, 0.05, 0.10);
fpsGlbMp5Kit.add(mp5RearDrum);
const mp5Handguard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.056, 0.21), cwBlackMat);
mp5Handguard.position.set(0, 0.004, -0.25);
fpsGlbMp5Kit.add(mp5Handguard);
const mp5BotRail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.19), cwGunmetalMat);
mp5BotRail.position.set(0, -0.028, -0.25);
fpsGlbMp5Kit.add(mp5BotRail);
const mp5Barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.14, 14), cwGunmetalMat);
mp5Barrel.rotation.x = Math.PI / 2;
mp5Barrel.position.set(0, 0.01, -0.40);
fpsGlbMp5Kit.add(mp5Barrel);
const mp5FrontRing = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.004, 8, 18), cwGunmetalMat);
mp5FrontRing.position.set(0, 0.05, -0.355);
fpsGlbMp5Kit.add(mp5FrontRing);
const mp5FrontPost = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.016, 0.005), fpsDotSightMat);
mp5FrontPost.position.set(0, 0.046, -0.355);
fpsGlbMp5Kit.add(mp5FrontPost);
// Curved MP5 banana magazine
const mp5Mag = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.15, 0.042), cwGunmetalMat);
mp5Mag.position.set(0, -0.088, -0.10);
mp5Mag.rotation.x = 0.24;
fpsGlbMp5Kit.add(mp5Mag);
// Angled MP5 pistol grip sitting cleanly inside the right hand!
const mp5Grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.108, 0.046), cwBlackMat);
mp5Grip.position.set(0, -0.056, 0.078);
mp5Grip.rotation.x = -0.26;
fpsGlbMp5Kit.add(mp5Grip);
// Collapsible MP5 wire stock
for (const sx of [-0.019, 0.019]) {
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.24, 8), cwGunmetalMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(sx, 0.006, 0.26);
  fpsGlbMp5Kit.add(rod);
}
const mp5Butt = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.082, 0.022), cwBlackMat);
mp5Butt.position.set(0, -0.016, 0.38);
fpsGlbMp5Kit.add(mp5Butt);
fpsGlbMp5Kit.visible = false;
fpsCustomWeaponRoot.add(fpsGlbMp5Kit);

// --- 3) FULL-BODY CLASSIC PUMP-ACTION TRENCH SHOTGUN ---
const fpsGlbChoke = new THREE.Group();
const sgRec = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.064, 0.24), cwGunmetalMat);
sgRec.position.set(0, 0.008, 0.02);
fpsGlbChoke.add(sgRec);
const sgStock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.086, 0.30), cwWoodMat);
sgStock.position.set(0, -0.032, 0.28);
sgStock.rotation.x = -0.16;
fpsGlbChoke.add(sgStock);
const sgTopBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.46, 16), cwGunmetalMat);
sgTopBarrel.rotation.x = Math.PI / 2;
sgTopBarrel.position.set(0, 0.022, -0.32);
fpsGlbChoke.add(sgTopBarrel);
const sgMagTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.40, 14), cwBlackMat);
sgMagTube.rotation.x = Math.PI / 2;
sgMagTube.position.set(0, -0.012, -0.29);
fpsGlbChoke.add(sgMagTube);
const sgClamp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.062, 0.028), cwBlackMat);
sgClamp.position.set(0, 0.005, -0.46);
fpsGlbChoke.add(sgClamp);
const sgBead = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
sgBead.position.set(0, 0.044, -0.52);
fpsGlbChoke.add(sgBead);
const sgPump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.19, 14), cwWoodMat);
sgPump.rotation.x = Math.PI / 2;
sgPump.position.set(0, -0.012, -0.24);
fpsGlbChoke.add(sgPump);
fpsGlbChoke.visible = false;
fpsCustomWeaponRoot.add(fpsGlbChoke);

// --- 4) FULL-BODY BRUSHED SILVER & BLACK TACTICAL PISTOL ---
const fpsPistolGroup = new THREE.Group();
const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.21), cwSilverMat);
pSlide.position.set(0, 0.02, -0.05);
fpsPistolGroup.add(pSlide);
const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.028, 0.19), cwBlackMat);
pFrame.position.set(0, -0.01, -0.04);
fpsPistolGroup.add(pFrame);
const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.10, 0.046), cwBlackMat);
pGrip.position.set(0, -0.062, 0.025);
pGrip.rotation.x = -0.22;
fpsPistolGroup.add(pGrip);
for (const sx of [-0.009, 0.009]) {
  const rd = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 6, 6), fpsDotSightMat);
  rd.position.set(sx, 0.044, 0.056);
  fpsPistolGroup.add(rd);
}
fpsPistolGroup.visible = false;
fpsCustomWeaponRoot.add(fpsPistolGroup);

function playFpsGlbAnim(name, loopOnce = false) {
  if (!fpsGlbMixer || !fpsGlbActions[name]) return;
  if (!loopOnce && fpsGlbCurAnim === name) return;
  const prev = fpsGlbActions[fpsGlbCurAnim];
  const next = fpsGlbActions[name];
  next.reset();
  if (loopOnce) {
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = false;
    next.fadeIn(0.05).play();
  } else {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.fadeIn(0.14).play();
  }
  if (prev && prev !== next) prev.fadeOut(loopOnce ? 0.05 : 0.14);
  fpsGlbCurAnim = name;
}

gltfLoader.load(
  "./models/fps_rig.glb",
  (gltf) => {
    const model = gltf.scene;
    model.scale.set(0.056, 0.056, 0.056);
    model.position.set(0, 0, 0);
    model.rotation.set(0, Math.PI / 2, 0);
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = false;
        child.frustumCulled = false; // never vanish near camera edges
        if (child.material && child.material.isMeshStandardMaterial) {
          child.material.roughness = Math.min(0.85, Math.max(0.28, child.material.roughness || 0.55));
          child.material.needsUpdate = true;
        }
      }
    });
    fpsGlbHolder.add(model);
    fpsGlbModel = model;
    fpsGlbGunMeshes.length = 0;
    fpsGlbAkmMeshes.length = 0;
    model.traverse((child) => {
      if (child.isMesh) {
        const nodeLabel = `${child.name} ${child.parent ? child.parent.name : ""}`.toLowerCase();
        if (nodeLabel.includes("akm")) {
          // Completely hide the baked AK-47 mesh so our full-body AWM/MP5/Shotgun/Pistol models render cleanly!
          child.visible = false;
          fpsGlbAkmMeshes.push(child);
        }
      }
    });
    fpsGlbReady = true;
    fpsGlbHolder.visible = true;
    fpsGunGroup.visible = false;
    syncFpsWeaponModel(getActiveWeapon().id);

    if (gltf.animations && gltf.animations.length > 0) {
      fpsGlbMixer = new THREE.AnimationMixer(model);
      const findBy = (kws) => gltf.animations.find((c) => kws.some((k) => c.name.toLowerCase().includes(k)));
      const idleClip = findBy(["idle"]) || gltf.animations[0];
      const fireClip = findBy(["fire", "shoot", "attack", "shot"]);
      const reloadClip = findBy(["reload"]);
      const walkClip = findBy(["walk", "run", "move"]);
      if (idleClip) fpsGlbActions.idle = fpsGlbMixer.clipAction(idleClip);
      if (fireClip) fpsGlbActions.fire = fpsGlbMixer.clipAction(fireClip);
      if (reloadClip) fpsGlbActions.reload = fpsGlbMixer.clipAction(reloadClip);
      if (walkClip) fpsGlbActions.walk = fpsGlbMixer.clipAction(walkClip);
      fpsGlbMixer.addEventListener("finished", () => {
        if (fpsGlbActions.idle) {
          fpsGlbCurAnim = "";
          playFpsGlbAnim("idle", false);
        }
      });
      if (fpsGlbActions.idle) playFpsGlbAnim("idle", false);
      console.log("[Wildwood] Loaded real FPS Rig:", gltf.animations.map((c) => c.name));
    }
  },
  undefined,
  (err) => {
    console.warn("[Wildwood] FPS rig load failed, using fallback viewmodel:", err);
  }
);

// FPS animation state
let fpsBobPhase = 0;
let fpsSwitchDip = 0;
let fpsLastYaw = 0;
let fpsLastPitch = 0;
let fpsSwayX = 0;
let fpsSwayY = 0;
const fpsHipPos = new THREE.Vector3(0.085, -0.148, -0.38);
const fpsAdsPos = new THREE.Vector3(0.0, -0.108, -0.32);
const fpsGlbHipPos = new THREE.Vector3(0.0, -0.16, -0.44);
const fpsGlbAdsPos = new THREE.Vector3(-0.015, -0.13, -0.35);
const fpsCurPos = fpsHipPos.clone();
fpsViewReady = true;

function syncFpsWeaponModel(weaponId) {
  if (!fpsViewReady) return;
  fpsSwitchDip = 1.0;
  const isPistol = weaponId === "pistol";
  const isShotgun = weaponId === "shotgun";
  const isSniper = weaponId === "sniper";

  fpsStock.visible = !isPistol;
  fpsMag.visible = !isShotgun;
  fpsPump.visible = isShotgun;
  fpsScopeGroup.visible = isSniper;
  fpsOpticBase.visible = !isSniper;

  // Swap full-body 3D weapon cleanly inside the real rigged ArmModel hands!
  if (fpsGlbReady && fpsGlbModel) {
    for (const m of fpsGlbAkmMeshes) m.visible = false; // always use our exact weapon model
    fpsAwmGroup.visible = isSniper;
    fpsGlbChoke.visible = isShotgun;
    fpsPistolGroup.visible = isPistol;
    fpsGlbMp5Kit.visible = !isSniper && !isShotgun && !isPistol;

    if (isSniper) {
      fpsGlbModel.scale.set(0.056, 0.056, 0.056);
      fpsCustomWeaponRoot.position.set(0.095, 0.034, -0.02);
      fpsGlbHipPos.set(0.0, -0.155, -0.45);
      fpsGlbAdsPos.set(-0.018, -0.125, -0.36);
    } else if (isShotgun) {
      fpsGlbModel.scale.set(0.056, 0.056, 0.056);
      fpsCustomWeaponRoot.position.set(0.095, 0.032, 0.0);
      fpsGlbHipPos.set(0.0, -0.16, -0.43);
      fpsGlbAdsPos.set(-0.015, -0.13, -0.34);
    } else if (isPistol) {
      fpsGlbModel.scale.set(0.048, 0.05, 0.05);
      fpsCustomWeaponRoot.position.set(0.092, 0.038, -0.01);
      fpsGlbHipPos.set(0.01, -0.145, -0.38);
      fpsGlbAdsPos.set(-0.012, -0.118, -0.30);
    } else {
      // HK MP5 SMG
      fpsGlbModel.scale.set(0.054, 0.054, 0.054);
      fpsCustomWeaponRoot.position.set(0.095, 0.032, -0.02);
      fpsGlbHipPos.set(0.0, -0.152, -0.42);
      fpsGlbAdsPos.set(-0.015, -0.122, -0.33);
    }
  }

  if (isPistol) {
    fpsReceiver.scale.set(0.76, 0.85, 0.68);
    fpsBarrel.scale.set(0.85, 0.42, 0.85);
    fpsBarrel.position.set(0, 0.022, -0.18);
    fpsMuzzleTip.position.set(0, 0.022, -0.26);
    fpsMuzzleFlash.position.set(0, 0.022, -0.29);
    // Tight two-handed pistol V-grip cupping right under the grip!
    fpsRightHand.position.set(0.034, -0.062, 0.062);
    fpsRightHand.rotation.set(0.24, -0.58, -0.24);
    fpsLeftHand.position.set(-0.044, -0.058, 0.012);
    fpsLeftHand.rotation.set(0.28, 0.68, 0.36);
  } else if (isShotgun) {
    fpsReceiver.scale.set(1.08, 1.04, 1.05);
    fpsBarrel.scale.set(1.38, 1.18, 1.38);
    fpsBarrel.position.set(0, 0.024, -0.34);
    fpsMuzzleTip.position.set(0, 0.024, -0.55);
    fpsMuzzleFlash.position.set(0, 0.024, -0.58);
    fpsRightHand.position.set(0.042, -0.062, 0.072);
    fpsRightHand.rotation.set(0.22, -0.52, -0.22);
    fpsLeftHand.position.set(-0.046, -0.044, -0.145);
    fpsLeftHand.rotation.set(0.26, 0.56, 0.32);
  } else if (isSniper) {
    fpsReceiver.scale.set(0.95, 0.96, 1.25);
    fpsBarrel.scale.set(0.92, 1.65, 0.92);
    fpsBarrel.position.set(0, 0.022, -0.44);
    fpsMuzzleTip.position.set(0, 0.022, -0.74);
    fpsMuzzleFlash.position.set(0, 0.022, -0.77);
    fpsRightHand.position.set(0.042, -0.062, 0.072);
    fpsRightHand.rotation.set(0.22, -0.52, -0.22);
    fpsLeftHand.position.set(-0.046, -0.046, -0.14);
    fpsLeftHand.rotation.set(0.26, 0.58, 0.32);
  } else {
    // SMG — crisp converging tactical V-grip
    fpsReceiver.scale.set(1.0, 1.0, 1.0);
    fpsBarrel.scale.set(1.0, 0.95, 1.0);
    fpsBarrel.position.set(0, 0.022, -0.29);
    fpsMuzzleTip.position.set(0, 0.022, -0.46);
    fpsMuzzleFlash.position.set(0, 0.022, -0.49);
    fpsRightHand.position.set(0.038, -0.062, 0.068);
    fpsRightHand.rotation.set(0.24, -0.56, -0.24);
    fpsLeftHand.position.set(-0.048, -0.052, -0.058);
    fpsLeftHand.rotation.set(0.28, 0.64, 0.34);
  }
}

function updateFpsViewmodel(dt) {
  const show = state === "playing" && !isDead;
  const scoped = state === "playing" && isAiming && getActiveWeapon().id === "sniper";
  fpsViewGroup.visible = show && !scoped;
  if (!fpsViewGroup.visible) return;

  // Show real rigged FPS hands+gun (fps_rig.glb), fallback gun, or grenade
  const showGun = !holdingGrenade && !holdingGlooWall;
  if (fpsGlbReady) {
    fpsGlbHolder.visible = showGun;
    fpsGunGroup.visible = false;
  } else {
    fpsGlbHolder.visible = false;
    fpsGunGroup.visible = showGun;
  }
  fpsHeldGrenade.visible = holdingGrenade;

  // Drive real FPS rig animations (Idle / Fire / Reload)
  if (fpsGlbMixer) {
    fpsGlbMixer.update(dt);
    const muzzleNow = muzzleTimer > 0;
    if (isReloading && !fpsGlbWasReloading && fpsGlbActions.reload) {
      playFpsGlbAnim("reload", true);
    } else if (muzzleNow && !fpsGlbWasMuzzle && fpsGlbActions.fire && !isReloading) {
      playFpsGlbAnim("fire", true);
    }
    fpsGlbWasReloading = isReloading;
    fpsGlbWasMuzzle = muzzleNow;
  }

  // Mouse look sway lag
  let dYaw = yaw - fpsLastYaw;
  let dPitch = pitch - fpsLastPitch;
  if (dYaw > Math.PI) dYaw -= Math.PI * 2;
  if (dYaw < -Math.PI) dYaw += Math.PI * 2;
  fpsLastYaw = yaw;
  fpsLastPitch = pitch;
  fpsSwayX += (Math.max(-0.045, Math.min(0.045, dYaw * 0.45)) - fpsSwayX) * Math.min(1, dt * 12);
  fpsSwayY += (Math.max(-0.038, Math.min(0.038, -dPitch * 0.35)) - fpsSwayY) * Math.min(1, dt * 12);

  // Movement bob (idle breathing + crisp walk/sprint bob)
  const kb = settings.keybinds;
  const moveActive =
    keys.has(kb.forward) || keys.has(kb.back) ||
    keys.has(kb.left) || keys.has(kb.right);
  const sprinting = moveActive && keys.has(kb.sprint) && !isAiming && !isCrouching && !isProne;
  const bobRate = sprinting ? 12.5 : moveActive ? 8.2 : 2.1;
  fpsBobPhase += dt * bobRate;
  const bobAmp = isAiming ? 0.004 : sprinting ? 0.022 : moveActive ? 0.012 : 0.003;
  const bobX = Math.cos(fpsBobPhase) * bobAmp;
  const bobY = Math.abs(Math.sin(fpsBobPhase)) * bobAmp * 1.15;

  // Smooth ADS lerp (for SMG / Shotgun / Pistol)
  const hipTarget = fpsGlbReady ? fpsGlbHipPos : fpsHipPos;
  const adsTarget = fpsGlbReady ? fpsGlbAdsPos : fpsAdsPos;
  const targetPos = isAiming && !holdingGrenade ? adsTarget : hipTarget;
  fpsCurPos.lerp(targetPos, Math.min(1, dt * 15));

  // Weapon switch dip + reload dip/tilt
  fpsSwitchDip = Math.max(0, fpsSwitchDip - dt * 4.5);
  const rProgress = isReloading ? reloadTimer / Math.max(0.2, getActiveWeapon().reloadTime) : 0;
  const reloadWave = isReloading ? Math.sin(rProgress * Math.PI) : 0;

  // Apply crisp recoil kickback & muzzle flip
  const kickBack = recoilAmount * 0.095;
  const kickUp = recoilAmount * 0.032;
  const kickPitch = recoilAmount * 0.24;

  // Tactical cant tilt when sliding or sprinting
  const targetRoll = isSliding ? -0.34 : sprinting ? -0.14 : reloadWave * 0.48;
  const targetYaw = sprinting && !isSliding ? 0.18 : 0;

  fpsRigPivot.position.set(
    fpsCurPos.x + bobX + fpsSwayX,
    fpsCurPos.y - bobY + fpsSwayY + kickUp - reloadWave * 0.14 - fpsSwitchDip * 0.22,
    fpsCurPos.z + kickBack
  );
  fpsRigPivot.rotation.set(
    kickPitch - reloadWave * 0.42 - fpsSwitchDip * 0.65,
    targetYaw,
    targetRoll
  );

  // Dynamic left-hand motion during reload (drops down to swap mag!)
  const wId = getActiveWeapon().id;
  const baseLeftY = wId === "pistol" ? -0.055 : wId === "shotgun" ? -0.032 : -0.038;
  fpsLeftHand.position.y = baseLeftY - reloadWave * 0.12;
  fpsLeftHand.rotation.x = 0.16 + reloadWave * 0.5;

  // Crisp muzzle flash burst on barrel tip!
  if (muzzleTimer > 0) {
    fpsMuzzleFlash.visible = true;
    const s = 0.75 + Math.random() * 0.65;
    fpsMuzzleFlash.scale.set(s, s, s * 1.15);
    fpsMuzzleFlash.rotation.z = Math.random() * Math.PI;
  } else {
    fpsMuzzleFlash.visible = false;
  }
}

const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: 0.38, metalness: 0.85 });
const walnutMat = new THREE.MeshStandardMaterial({ color: 0x623b20, roughness: 0.72, metalness: 0.05 });

const rifleStock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.11, 0.34), walnutMat);
rifleStock.position.set(0, -0.02, 0.16);
weaponGroup.add(rifleStock);

const rifleReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.09, 0.28), steelMat);
rifleReceiver.position.set(0, 0.02, -0.08);
weaponGroup.add(rifleReceiver);

const rifleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.46, 10), steelMat);
rifleBarrel.rotation.x = Math.PI / 2;
rifleBarrel.position.set(0, 0.032, -0.42);
weaponGroup.add(rifleBarrel);

const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.24), walnutMat);
foregrip.position.set(0, -0.01, -0.26);
weaponGroup.add(foregrip);

const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 10), steelMat);
scope.rotation.x = Math.PI / 2;
scope.position.set(0, 0.095, -0.06);
weaponGroup.add(scope);

// Warm realistic muzzle flash
const muzzleFlashMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(1.4, 0.95, 0.42),
  transparent: true,
  opacity: 0,
  depthWrite: false,
});
const muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), muzzleFlashMat);
muzzleFlash.position.set(0, 0.032, -0.68);
weaponGroup.add(muzzleFlash);

const muzzlePointLight = new THREE.PointLight(0xffb84d, 0, 6);
muzzlePointLight.position.set(0, 0.032, -0.68);
weaponGroup.add(muzzlePointLight);

// =============================================================================
// GAME STATE
// =============================================================================
let state = "menu"; // "menu" | "playing" | "paused" | "gameover"
let bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
menuBestScoreEl.textContent = String(bestScore);

let score = 0;
let kills = 0;
let headshots = 0;
let shotsFired = 0;
let shotsHit = 0;
let wave = 1;
let health = MAX_HEALTH;
let ammo = MAX_AMMO;
let isReloading = false;
let reloadTimer = 0;
let fireTimer = 0;
let combo = 0;
let comboTimer = 0;
let recoilAmount = 0;
let muzzleTimer = 0;
let damageFlashTimer = 0;
let hitmarkerTimer = 0;
let toastTimer = 0;
let walkBobTime = 0;

// Player physics
const playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 14);
const playerVel = new THREE.Vector3();
let yaw = 0;
let pitch = 0;
let isGrounded = true;
let isCrouching = false;
let isProne = false;
let currentEyeHeight = PLAYER_EYE_HEIGHT;
const keys = new Set();
let isMouseDown = false;

// Entities
const animals = [];
const bullets = [];
const particles = [];
const droppedGuns = []; // { id, weaponId, x, y, z, life, mesh }
let nextAnimalId = 1;
let pickupHintShown = "";

function spawnDroppedGun(weaponId, x, y, z, id = null, sendNet = false) {
  if (!WEAPONS[weaponId]) return;
  const gunId = id || `${Date.now()}-${Math.floor(Math.random() * 99999)}`;
  const g = new THREE.Group();
  const baseY = Math.max(y, getHillHeightAt(x, z), 0);
  g.position.set(x, baseY + 0.28, z);

  // Subtle golden ground halo ring so players easily spot dropped guns in the snow
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.22;
  g.add(ring);

  // 3D dropped weapon silhouette scaled per weapon type
  const w = WEAPONS[weaponId];
  const gunHolder = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.72), steelMat);
  gunHolder.add(body);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.3), walnutMat);
  stock.position.set(0, -0.02, 0.38);
  gunHolder.add(stock);
  if (w.showScope) {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), steelMat);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(0, 0.12, -0.04);
    gunHolder.add(sc);
  }
  gunHolder.scale.set(w.scale[0] * 1.15, w.scale[1] * 1.15, w.scale[2] * 1.15);
  gunHolder.rotation.z = Math.PI / 2;
  g.add(gunHolder);

  scene.add(g);
  droppedGuns.push({ id: gunId, weaponId, x, y: baseY, z, life: 20.0, mesh: g, holder: gunHolder });

  if (sendNet && netMode !== "solo") {
    broadcast({ type: "gunDrop", id: gunId, weaponId, x, y: baseY, z });
  }
}

function removeDroppedGun(gunId) {
  const idx = droppedGuns.findIndex((dg) => dg.id === gunId);
  if (idx === -1) return;
  scene.remove(droppedGuns[idx].mesh);
  droppedGuns.splice(idx, 1);
}

function findNearestDroppedGun() {
  let best = null;
  let bestDist = 2.9;
  for (const dg of droppedGuns) {
    const d = Math.hypot(playerPos.x - dg.x, playerPos.z - dg.z);
    if (d < bestDist) {
      bestDist = d;
      best = dg;
    }
  }
  return best;
}

function tryPickupDroppedGun() {
  if (state !== "playing" || isDead) return;
  const dg = findNearestDroppedGun();
  if (!dg) return;

  const newWeaponId = dg.weaponId;
  const oldWeaponId = loadout[activeSlot];
  const dropX = playerPos.x;
  const dropY = Math.max(0, playerPos.y - currentEyeHeight);
  const dropZ = playerPos.z;
  const pickedId = dg.id;

  // Remove picked-up gun & tell everyone
  removeDroppedGun(pickedId);
  if (netMode !== "solo") {
    broadcast({ type: "gunPickup", id: pickedId });
  }

  // Drop the player's PREVIOUS active gun onto the ground (stays 20 seconds!)
  spawnDroppedGun(oldWeaponId, dropX, dropY, dropZ, null, true);

  // Equip the picked-up gun in the active slot with full mag
  loadout[activeSlot] = newWeaponId;
  slotAmmo[activeSlot] = WEAPONS[newWeaponId].maxAmmo;
  ammo = slotAmmo[activeSlot];
  isReloading = false;
  isAiming = false;
  applyWeaponVisual();
  updateScopeState();
  sound.reload(getActiveWeapon().id);
  updateHUD();
  showToast(`PICKED UP ${WEAPONS[newWeaponId].name}`, false, 1.1);
}

// =============================================================================
// PEERJS CO-OP MULTIPLAYER STATE
// =============================================================================
const PEER_PREFIX = "wildwood-coop-";
let netMode = "solo"; // "solo" | "host" | "client"
let peer = null;
let roomCode = "";
let roomName = "WILDWOOD ROOM";
let gameMode = "story"; // "story" (vs animals) | "coop" (Red vs Blue PvP)
let myTeam = "red";     // "red" | "blue"
let matchDuration = 180; // seconds (0 = unlimited)
let matchTimeLeft = 180;
let roomHour = new Date().getHours(); // Host's local time drives Day / Sunset / Night for everyone!
let redScore = 0;
let blueScore = 0;
let isDead = false;
let respawnTimer = 0;

let hostConn = null;
const clientConns = new Map(); // peerId -> DataConnection (host only)
const remotePlayers = new Map(); // id -> { group, torsoGroup, leftLeg, rightLeg, aimPivot, name, targetPos, yaw, pitch, crouch, moving, sprinting, grounded, gait, colorIdx }
let netSendTimer = 0;
let animalSyncTimer = 0;
let myName = localStorage.getItem("wildwood_player_name") || "Ranger";
playerNameInput.value = myName;

const REMOTE_COLORS = [
  { jacket: 0x3b5b7a, cap: 0x2a4259 },
  { jacket: 0x7c4338, cap: 0x5c3027 },
  { jacket: 0x806a32, cap: 0x5c4c22 },
  { jacket: 0x3a6b63, cap: 0x284a45 },
];

function getCleanName() {
  const n = (playerNameInput.value || "").trim().slice(0, 14) || "Ranger";
  myName = n;
  localStorage.setItem("wildwood_player_name", n);
  return n;
}

function setMpStatus(msg, kind = "") {
  if (!msg) {
    mpStatusEl.classList.add("hidden");
    mpStatusEl.textContent = "";
    return;
  }
  mpStatusEl.textContent = msg;
  mpStatusEl.className = "mp-status" + (kind ? ` ${kind}` : "");
}

function formatClock(sec) {
  if (sec <= 0 && matchDuration === 0) return "∞";
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function setLocalTeam(team) {
  myTeam = team === "blue" ? "blue" : "red";
  pickTeamRedBtn.classList.toggle("active", myTeam === "red");
  pickTeamBlueBtn.classList.toggle("active", myTeam === "blue");
  // Refresh nameplate visibility: NEVER show enemy team names!
  for (const rp of remotePlayers.values()) {
    applyRemoteTeamAppearance(rp, rp.team);
  }
  if (netMode !== "solo") {
    broadcast({ type: "teamChange", id: peer ? peer.id : "host", team: myTeam, name: myName });
  }
  updateCoopUI();
}

function setLobbyMode(mode) {
  gameMode = mode === "coop" ? "coop" : "story";
  lobbyModeCoopBtn.classList.toggle("active", gameMode === "coop");
  lobbyModeStoryBtn.classList.toggle("active", gameMode === "story");
  teamPickerBoxEl.classList.toggle("hidden", gameMode !== "coop");
  for (const rp of remotePlayers.values()) {
    applyRemoteTeamAppearance(rp, rp.team);
  }
  if (netMode === "host") {
    broadcast({ type: "roomMeta", roomName, gameMode, matchDuration, roomHour });
  }
  updateCoopUI();
}

function applyRemoteTeamAppearance(rp, team) {
  rp.team = team === "blue" ? "blue" : "red";
  const isBlue = rp.team === "blue";
  // Preserve each player's chosen Boy/Girl hoodie look across team switches!
  applyCharacterGender(rp.torsoGroup, rp.headGroup, rp.jMat, rp.cMat, rp.gender || "boy");
  if (rp.tag) rp.group.remove(rp.tag);

  // Strict PvP stealth: NEVER display nameplates or health bars on enemy team players!
  const showNameplate = gameMode !== "coop" || rp.team === myTeam;
  if (showNameplate) {
    const prefix = gameMode === "coop" ? (isBlue ? "[BLUE] " : "[RED] ") : "";
    rp.tag = makeNameSprite(prefix + (rp.name || "Ranger"));
    rp.tag.position.set(0, 2.38, 0);
    rp.group.add(rp.tag);
  } else {
    rp.tag = null;
  }
}

function updateCoopUI() {
  const totalPlayers = 1 + (netMode === "host" ? clientConns.size : remotePlayers.size);
  if (netMode === "solo") {
    coopHudBadgeEl.classList.add("hidden");
    storyHudTopEl.classList.remove("hidden");
    coopHudTopEl.classList.add("hidden");
    return;
  }
  lobbyRoomNameEl.textContent = roomName || "WILDWOOD ROOM";
  lobbyRoomCodeEl.textContent = roomCode || "------";
  lobbyTimeBadgeEl.textContent = formatClock(matchDuration);
  lobbyModeCoopBtn.classList.toggle("active", gameMode === "coop");
  lobbyModeStoryBtn.classList.toggle("active", gameMode === "story");
  teamPickerBoxEl.classList.toggle("hidden", gameMode !== "coop");
  pickTeamRedBtn.classList.toggle("active", myTeam === "red");
  pickTeamBlueBtn.classList.toggle("active", myTeam === "blue");

  const redNames = [];
  const blueNames = [];
  if (myTeam === "red") redNames.push(`${myName} (You)`);
  else blueNames.push(`${myName} (You)`);
  for (const p of remotePlayers.values()) {
    if (p.team === "blue") blueNames.push(p.name || "Friend");
    else redNames.push(p.name || "Friend");
  }
  const allNames = [ `${myName} (You)`, ...Array.from(remotePlayers.values()).map((p) => p.name || "Friend") ];
  lobbyPlayersEl.textContent =
    gameMode === "coop"
      ? `RED (${redNames.length}): ${redNames.join(", ") || "—"}\nBLUE (${blueNames.length}): ${blueNames.join(", ") || "—"}`
      : `Players (${totalPlayers}): ${allNames.join(", ")}`;

  hudRoomCodeEl.textContent = roomCode || "------";
  hudPlayerCountEl.textContent = String(totalPlayers);
  coopRoomLabelEl.textContent = roomName || "MATCH";
  redScoreEl.textContent = String(redScore);
  blueScoreEl.textContent = String(blueScore);
  matchTimerEl.textContent = formatClock(matchTimeLeft);

  if (state === "playing") {
    coopHudBadgeEl.classList.remove("hidden");
    storyHudTopEl.classList.toggle("hidden", gameMode === "coop");
    coopHudTopEl.classList.toggle("hidden", gameMode !== "coop");
  }
}

function makeNameSprite(text) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(18, 24, 19, 0.72)";
  ctx.beginPath();
  ctx.roundRect(16, 10, 224, 44, 14);
  ctx.fill();
  ctx.font = "bold 28px Segoe UI, sans-serif";
  ctx.fillStyle = "#fefce8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  spr.scale.set(1.75, 0.44, 1);
  return spr;
}

function createRemotePlayer(id, name = "Ranger", colorIdx = 0) {
  if (remotePlayers.has(id)) return remotePlayers.get(id);
  const palette = REMOTE_COLORS[colorIdx % REMOTE_COLORS.length];

  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const jMat = new THREE.MeshStandardMaterial({
    color: palette.jacket,
    bumpMap: fleeceBump,
    bumpScale: 0.018,
    roughness: 0.92,
    metalness: 0.02,
  });
  const cMat = new THREE.MeshStandardMaterial({
    color: palette.cap,
    bumpMap: fleeceBump,
    bumpScale: 0.015,
    roughness: 0.94,
    metalness: 0.02,
  });

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.78, 0);
  body.add(leftLegPivot);
  const lLeg = new THREE.Mesh(legGeo, jMat);
  lLeg.position.y = -0.34;
  lLeg.castShadow = true;
  leftLegPivot.add(lLeg);
  const lBoot = new THREE.Mesh(bootGeo, jMat);
  lBoot.position.set(0, -0.71, -0.04);
  leftLegPivot.add(lBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.78, 0);
  body.add(rightLegPivot);
  const rLeg = new THREE.Mesh(legGeo, jMat);
  rLeg.position.y = -0.34;
  rLeg.castShadow = true;
  rightLegPivot.add(rLeg);
  const rBoot = new THREE.Mesh(bootGeo, jMat);
  rBoot.position.set(0, -0.71, -0.04);
  rightLegPivot.add(rBoot);

  const torso = new THREE.Group();
  torso.position.y = 0.82;
  body.add(torso);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);
  torso.add(headGroup);

  buildHoodieTorsoAndHead(torso, headGroup, jMat, cMat);

  const aimPivot = new THREE.Group();
  aimPivot.position.set(0, 0.56, 0);
  torso.add(aimPivot);

  const armL = new THREE.Mesh(sleeveGeo, jMat);
  armL.position.set(-0.29, -0.03, -0.2);
  armL.rotation.y = -0.32;
  armL.castShadow = true;
  aimPivot.add(armL);
  const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), cMat);
  cuffL.rotation.x = Math.PI / 2;
  cuffL.position.set(-0.22, -0.03, -0.4);
  cuffL.visible = false;
  aimPivot.add(cuffL);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), jMat);
  handL.position.set(-0.2, -0.03, -0.44);
  aimPivot.add(handL);

  const armR = new THREE.Mesh(sleeveGeo, jMat);
  armR.position.set(0.28, -0.03, -0.2);
  armR.castShadow = true;
  aimPivot.add(armR);
  const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), cMat);
  cuffR.rotation.x = Math.PI / 2;
  cuffR.position.set(0.28, -0.03, -0.41);
  cuffR.visible = false;
  aimPivot.add(cuffR);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), jMat);
  handR.position.set(0.28, -0.03, -0.44);
  aimPivot.add(handR);

  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.72), steelMat);
  gun.position.set(0.28, -0.03, -0.52);
  aimPivot.add(gun);

  const tag = makeNameSprite(name);
  tag.position.set(0, 2.35, 0);
  group.add(tag);

  scene.add(group);
  const rp = {
    id,
    name,
    gender: "boy",
    team: colorIdx % 2 === 0 ? "red" : "blue",
    group,
    jMat,
    cMat,
    headGroup,
    torsoGroup: torso,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    aimPivot,
    targetPos: new THREE.Vector3(0, 0, 14),
    yaw: 0,
    pitch: 0,
    crouch: false,
    moving: false,
    sprinting: false,
    grounded: true,
    dead: false,
    fallAngle: 0,
    gait: 0,
    tag,
  };
  applyRemoteTeamAppearance(rp, rp.team);
  remotePlayers.set(id, rp);
  updateCoopUI();
  return rp;
}

function removeRemotePlayer(id) {
  const rp = remotePlayers.get(id);
  if (!rp) return;
  scene.remove(rp.group);
  remotePlayers.delete(id);
  updateCoopUI();
}

function clearRemotePlayers() {
  for (const id of Array.from(remotePlayers.keys())) {
    removeRemotePlayer(id);
  }
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function broadcast(msg) {
  if (netMode === "host") {
    for (const conn of clientConns.values()) {
      if (conn.open) conn.send(msg);
    }
  } else if (netMode === "client" && hostConn && hostConn.open) {
    hostConn.send(msg);
  }
}

function disconnectCoop() {
  for (const conn of clientConns.values()) {
    try { conn.close(); } catch {}
  }
  clientConns.clear();
  if (hostConn) {
    try { hostConn.close(); } catch {}
    hostConn = null;
  }
  if (peer) {
    try { peer.destroy(); } catch {}
    peer = null;
  }
  clearRemotePlayers();
  netMode = "solo";
  roomCode = "";
  gameMode = "story";
  isDead = false;
  respawnTimer = 0;
  respawnOverlayEl.classList.add("hidden");
  hostSetupBoxEl.classList.add("hidden");
  mpLobbyEl.classList.add("hidden");
  mpActionsEl.classList.remove("hidden");
  mpJoinRowEl.classList.remove("hidden");
  coopHudBadgeEl.classList.add("hidden");
  storyHudTopEl.classList.remove("hidden");
  coopHudTopEl.classList.add("hidden");
  setMpStatus("");
}

function hostCoop() {
  if (typeof Peer === "undefined") {
    setMpStatus("PeerJS failed to load. Check internet connection.", "err");
    return;
  }
  disconnectCoop();
  getCleanName();
  roomName = (roomNameInput.value || "").trim().slice(0, 20) || "WILDWOOD ROOM";
  gameMode = roomModeSelect.value === "story" ? "story" : "coop";
  matchDuration = Number(roomTimeSelect.value || 180);
  matchTimeLeft = matchDuration;
  roomHour = new Date().getHours();
  applyTimeOfDay(roomHour);
  myTeam = "red";
  roomCode = generateRoomCode();
  netMode = "host";
  setMpStatus("Creating room...", "");

  peer = new Peer(PEER_PREFIX + roomCode);
  peer.on("open", () => {
    mpActionsEl.classList.add("hidden");
    mpJoinRowEl.classList.add("hidden");
    mpLobbyEl.classList.remove("hidden");
    lobbyStartBtn.classList.remove("hidden");
    setMpStatus("Share the code with your friend!", "ok");
    updateCoopUI();
  });

  peer.on("connection", (conn) => {
    clientConns.set(conn.peer, conn);
    const colorIdx = clientConns.size - 1;

    conn.on("open", () => {
      conn.send({ type: "roomMeta", roomName, gameMode, matchDuration, roomHour, currentMap });
      updateCoopUI();
      if (state === "playing") {
        conn.send({ type: "start", wave, score, kills, roomName, gameMode, matchDuration, matchTimeLeft, roomHour, currentMap, redScore, blueScore });
      }
    });

    conn.on("data", (data) => handleNetMessage(conn.peer, data, colorIdx));

    conn.on("close", () => {
      clientConns.delete(conn.peer);
      removeRemotePlayer(conn.peer);
      broadcast({ type: "playerLeft", id: conn.peer });
      showToast("RANGER LEFT", false, 1.3);
      updateCoopUI();
    });
  });

  peer.on("error", (err) => {
    setMpStatus(`Room error: ${err.type}`, "err");
  });
}

function joinCoop() {
  if (typeof Peer === "undefined") {
    setMpStatus("PeerJS failed to load. Check internet connection.", "err");
    return;
  }
  const code = (roomCodeInput.value || "").trim().toUpperCase();
  if (code.length < 4) {
    setMpStatus("Enter a valid Room Code.", "err");
    return;
  }
  disconnectCoop();
  getCleanName();
  roomCode = code;
  netMode = "client";
  setMpStatus(`Joining ${code}...`, "");

  peer = new Peer();
  peer.on("open", () => {
    hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });
    hostConn.on("open", () => {
      mpActionsEl.classList.add("hidden");
      mpJoinRowEl.classList.add("hidden");
      mpLobbyEl.classList.remove("hidden");
      lobbyStartBtn.classList.add("hidden");
      setMpStatus("Connected! Waiting for Host to start...", "ok");
      hostConn.send({ type: "hello", id: peer.id, name: myName });
      updateCoopUI();
    });
    hostConn.on("data", (data) => handleNetMessage("host", data, 0));
    hostConn.on("close", () => {
      setMpStatus("Disconnected from host.", "err");
      if (state === "playing") showToast("HOST DISCONNECTED", false, 2.0);
      disconnectCoop();
    });
    hostConn.on("error", () => {
      setMpStatus("Could not connect to room.", "err");
    });
  });

  peer.on("error", (err) => {
    setMpStatus(`Join error: ${err.type}`, "err");
  });
}

function handleNetMessage(senderId, data, colorIdx = 0) {
  if (!data || !data.type) return;

  if (data.type === "roomMeta" && netMode === "client") {
    roomName = data.roomName || "WILDWOOD ROOM";
    gameMode = data.gameMode === "coop" ? "coop" : "story";
    matchDuration = Number(data.matchDuration ?? 180);
    matchTimeLeft = matchDuration;
    if (typeof data.roomHour === "number") {
      roomHour = data.roomHour;
      applyTimeOfDay(roomHour);
    }
    if (data.currentMap === "building" || data.currentMap === "forest") {
      currentMap = data.currentMap;
      if (mapSelect) mapSelect.value = currentMap;
      if (roomMapSelect) roomMapSelect.value = currentMap;
    }
    updateCoopUI();
    return;
  }

  if (data.type === "teamChange") {
    const id = netMode === "host" ? senderId : data.id;
    if (peer && id === peer.id) return;
    let rp = remotePlayers.get(id);
    if (!rp) rp = createRemotePlayer(id, data.name || "Friend", colorIdx);
    applyRemoteTeamAppearance(rp, data.team);
    updateCoopUI();
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send({ ...data, id: senderId });
      }
    }
    return;
  }

  if (data.type === "pvpHit") {
    // Hard server/client-side no-friendly-fire guard
    if (data.attackerTeam && data.attackerTeam === myTeam) return;
    if (peer && data.targetId === peer.id && gameMode === "coop" && !isDead) {
      damagePlayer(
        data.damage || 30,
        data.attackerTeam || "",
        data.attackerName || "Enemy",
        !!data.isHeadshot,
        data.attackerId || ""
      );
    }
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "playerDied") {
    const id = data.id;
    const rp = remotePlayers.get(id);
    if (rp) {
      rp.dead = true;
      rp.fallAngle = 0.05;
    }
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "glooPlace") {
    spawnGlooWall(data.x, data.y || 0, data.z, data.rotY || 0, false);
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "grenadeThrow") {
    const origin = new THREE.Vector3(data.ox, data.oy, data.oz);
    const vel = new THREE.Vector3(data.vx, data.vy, data.vz);
    spawnGrenadeObj(origin, vel, false, data.ownerTeam || "", data.ownerName || "Ranger", data.ownerId || "");
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "gunDrop") {
    if (!droppedGuns.some((d) => d.id === data.id)) {
      spawnDroppedGun(data.weaponId, data.x, data.y || 0, data.z, data.id, false);
    }
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "gunPickup") {
    removeDroppedGun(data.id);
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "killConfirm") {
    addKillFeed(data.killer || "Ranger", data.victim || "Target", !!data.isHeadshot);
    // Show instant center banner to the KILLER!
    if (peer && data.killerId === peer.id) {
      if (data.isHeadshot) {
        headshots += 1;
        sound.hit(true);
        showToast("⌖ HEADSHOT KILL!", true, 1.3);
      } else {
        sound.hit(false);
        showToast("BODYSHOT KILL", false, 1.1);
      }
    }
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "killFeed") {
    addKillFeed(data.killer || "Ranger", data.victim || "Target", !!data.isHeadshot);
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "pvpScore") {
    redScore = data.redScore || 0;
    blueScore = data.blueScore || 0;
    updateCoopUI();
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "hello" && netMode === "host") {
    const rp = createRemotePlayer(senderId, data.name || "Friend", colorIdx);
    if (data.team) applyRemoteTeamAppearance(rp, data.team);
    showToast(`${rp.name} JOINED!`, false, 1.6);
    for (const [id, other] of remotePlayers) {
      if (id !== senderId) {
        const c = clientConns.get(senderId);
        if (c && c.open) c.send({ type: "hello", id, name: other.name, team: other.team });
      }
    }
    broadcast({ type: "hello", id: senderId, name: rp.name, team: rp.team });
    return;
  }

  if (data.type === "hello" && netMode === "client") {
    if (data.id !== peer.id) {
      const rp = createRemotePlayer(data.id, data.name || "Friend", remotePlayers.size);
      if (data.team) applyRemoteTeamAppearance(rp, data.team);
    }
    return;
  }

  if (data.type === "start" && netMode === "client") {
    wave = data.wave || 1;
    score = data.score || 0;
    kills = data.kills || 0;
    if (data.roomName) roomName = data.roomName;
    if (data.gameMode) gameMode = data.gameMode;
    if (typeof data.matchDuration === "number") matchDuration = data.matchDuration;
    if (typeof data.roomHour === "number") {
      roomHour = data.roomHour;
      applyTimeOfDay(roomHour);
    }
    if (data.currentMap === "building" || data.currentMap === "forest") {
      currentMap = data.currentMap;
      if (mapSelect) mapSelect.value = currentMap;
      if (roomMapSelect) roomMapSelect.value = currentMap;
    }
    matchTimeLeft = typeof data.matchTimeLeft === "number" ? data.matchTimeLeft : matchDuration;
    redScore = data.redScore || 0;
    blueScore = data.blueScore || 0;
    startGame(true);
    return;
  }

  if (data.type === "restart" && netMode === "client") {
    startGame(true);
    return;
  }

  if (data.type === "playerState") {
    const id = netMode === "host" ? senderId : data.id;
    if (peer && id === peer.id) return;
    let rp = remotePlayers.get(id);
    if (!rp) rp = createRemotePlayer(id, data.name || "Ranger", colorIdx);
    rp.targetPos.set(data.x, data.y, data.z);
    rp.yaw = data.yaw;
    rp.pitch = data.pitch;
    rp.crouch = !!data.crouch;
    rp.moving = !!data.moving;
    rp.sprinting = !!data.sprinting;
    rp.grounded = !!data.grounded;
    rp.dead = !!data.dead;
    if (data.gender && data.gender !== rp.gender) {
      rp.gender = data.gender === "girl" ? "girl" : "boy";
      applyCharacterGender(rp.torsoGroup, rp.headGroup, rp.jMat, rp.cMat, rp.gender);
    }
    if (data.team && data.team !== rp.team) {
      applyRemoteTeamAppearance(rp, data.team);
    }
    if (netMode === "host") {
      // Relay to other clients
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "shot") {
    const id = netMode === "host" ? senderId : data.id;
    if (peer && id === peer.id) return;
    // Visual tracer + soft gunshot for remote friend
    const from = new THREE.Vector3(data.ox, data.oy, data.oz);
    const to = new THREE.Vector3(data.tx, data.ty, data.tz);
    const dir = new THREE.Vector3().subVectors(to, from).normalize();
    const mesh = new THREE.Mesh(bulletGeo, bulletMat);
    mesh.position.copy(from);
    mesh.lookAt(to);
    scene.add(mesh);
    bullets.push({ mesh, vel: dir.multiplyScalar(BULLET_SPEED), life: 0.9, remote: true });
    sound._noise(0.08, 0.06, 1700, "lowpass");
    if (netMode === "host") {
      for (const [cid, c] of clientConns) {
        if (cid !== senderId && c.open) c.send(data);
      }
    }
    return;
  }

  if (data.type === "animalHit" && netMode === "host") {
    const idx = animals.findIndex((a) => a.id === data.animalId);
    if (idx !== -1) {
      const hp = new THREE.Vector3(data.hx, data.hy, data.hz);
      damageAnimal(idx, data.damage, data.isHeadshot, hp, true);
    }
    return;
  }

  if (data.type === "animals" && netMode === "client") {
    const seen = new Set();
    for (const snap of data.list) {
      seen.add(snap.id);
      let a = animals.find((item) => item.id === snap.id);
      if (!a) {
        const parts = createAnimalMesh(snap.species);
        parts.root.position.set(snap.x, 0, snap.z);
        scene.add(parts.root);
        a = {
          ...parts,
          id: snap.id,
          hp: snap.hp,
          maxHp: snap.maxHp,
          speed: snap.speed || 5,
          gaitPhase: Math.random() * Math.PI * 2,
          flashTimer: 0,
          targetX: snap.x,
          targetZ: snap.z,
          targetRot: snap.rot,
          radius: snap.species === "bear" ? 0.85 : 0.6,
        };
        animals.push(a);
      } else {
        a.targetX = snap.x;
        a.targetZ = snap.z;
        a.targetRot = snap.rot;
        a.hp = snap.hp;
        a.maxHp = snap.maxHp;
        if (snap.hp < snap.maxHp) {
          a.hpBg.visible = true;
          a.hpFill.visible = true;
        }
      }
    }
    for (let i = animals.length - 1; i >= 0; i--) {
      if (!seen.has(animals[i].id)) {
        scene.remove(animals[i].root);
        animals.splice(i, 1);
      }
    }
    return;
  }

  if (data.type === "stats" && netMode === "client") {
    score = data.score;
    kills = data.kills;
    if (data.wave > wave) {
      wave = data.wave;
      health = Math.min(MAX_HEALTH, health + 20);
      sound.waveUp();
      showToast(`WAVE ${wave}`, false, 1.5);
    }
    updateHUD();
    return;
  }

  if (data.type === "playerLeft") {
    removeRemotePlayer(data.id);
    showToast("RANGER LEFT", false, 1.3);
  }
}

  const SPAWN_POINTS = [
  new THREE.Vector3(-88, 0, -82),
  new THREE.Vector3(88, 0, -82),
  new THREE.Vector3(-88, 0, 82),
  new THREE.Vector3(88, 0, 82),
  new THREE.Vector3(8, 0, -92),
  new THREE.Vector3(10, 0, 92),
  new THREE.Vector3(-92, 0, 6),
  new THREE.Vector3(92, 0, 6),
  new THREE.Vector3(-52, 0, -76),
  new THREE.Vector3(56, 0, -78),
  new THREE.Vector3(-52, 0, 78),
  new THREE.Vector3(56, 0, 78),
  new THREE.Vector3(78, 0, -34),
  new THREE.Vector3(-78, 0, 34),
];

// Fast brass bullet tracer
const bulletGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.9, 6);
bulletGeo.rotateX(Math.PI / 2);
const bulletMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.0, 0.45) });
const particleGeo = new THREE.DodecahedronGeometry(0.11, 0);

// =============================================================================
// UI HELPERS
// =============================================================================
function updateHUD() {
  scoreEl.textContent = String(score);
  waveEl.textContent = String(wave);
  killsEl.textContent = String(kills);
  ammoEl.textContent = String(ammo);

  const hp = Math.max(0, Math.ceil(health));
  healthEl.textContent = String(hp);
  healthBarEl.style.width = `${(hp / MAX_HEALTH) * 100}%`;
  healthBarEl.classList.toggle("medium", hp <= 55 && hp > 28);
  healthBarEl.classList.toggle("low", hp <= 28);

  if (combo >= 2 && comboTimer > 0) {
    comboBadgeEl.textContent = `x${combo} STREAK`;
    comboBadgeEl.classList.remove("hidden");
  } else {
    comboBadgeEl.classList.add("hidden");
  }

  reloadHintEl.classList.toggle("hidden", !isReloading);
  if (medkitCountEl) {
    medkitCountEl.textContent = String(medkits);
    medkitCountEl.classList.toggle("empty", medkits <= 0);
  }
  if (medkitKeyHintEl) {
    medkitKeyHintEl.textContent = formatKeyCode(settings.keybinds.heal);
  }
  if (grenadeCountEl) {
    grenadeCountEl.textContent = String(grenadesCount);
    grenadeCountEl.classList.toggle("empty", grenadesCount <= 0);
  }
  if (grenadeKeyHintEl) {
    grenadeKeyHintEl.textContent = formatKeyCode(settings.keybinds.grenade);
  }
  if (glooCountEl) {
    glooCountEl.textContent = String(glooWallsCount);
    glooCountEl.classList.toggle("empty", glooWallsCount <= 0);
  }
  if (glooKeyHintEl) {
    glooKeyHintEl.textContent = formatKeyCode(settings.keybinds.gloo);
  }
}

function showToast(text, isHeadshot = false, duration = 1.2) {
  toastEl.textContent = text;
  toastEl.classList.toggle("headshot", isHeadshot);
  toastEl.classList.remove("hidden");
  toastTimer = duration;
}

function triggerHitmarker(isHeadshot = false) {
  hitmarkerEl.classList.toggle("headshot", isHeadshot);
  hitmarkerEl.classList.remove("hidden");
  hitmarkerTimer = 0.14;
}

// =============================================================================
// WILD ANIMAL FACTORY (Wolf, Bear, Boar)
// =============================================================================
function createAnimalMesh(species) {
  const root = new THREE.Group();
  const isBear = species === "bear";
  const isBoar = species === "boar";

  const coatColor = isBear ? 0x4a3222 : isBoar ? 0x52392b : 0x7a7770;
  const bellyColor = isBear ? 0x3b2619 : isBoar ? 0x3e2b20 : 0xa39e93;
  const noseColor = 0x1c1816;

  const furMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.92, metalness: 0.02 });
  const darkFurMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.94, metalness: 0.02 });
  const noseMat = new THREE.MeshStandardMaterial({ color: noseColor, roughness: 0.45, metalness: 0.1 });
  const tuskMat = new THREE.MeshStandardMaterial({ color: 0xeae2cf, roughness: 0.45, metalness: 0.05 });

  const scale = isBear ? 1.38 : isBoar ? 0.92 : 1.0;

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Body
  const bodyLen = isBear ? 1.55 : isBoar ? 1.18 : 1.32;
  const bodyH = isBear ? 0.78 : isBoar ? 0.58 : 0.52;
  const bodyW = isBear ? 0.76 : isBoar ? 0.58 : 0.46;
  const legH = isBear ? 0.68 : isBoar ? 0.42 : 0.58;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyLen), furMat);
  torso.position.y = legH + bodyH * 0.45;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Bear shoulder hump / mane
  if (isBear) {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), furMat);
    hump.position.set(0, legH + bodyH * 0.85, 0.34);
    hump.scale.set(0.95, 0.65, 1.0);
    hump.castShadow = true;
    bodyGroup.add(hump);
  }

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, legH + bodyH * (isBoar ? 0.48 : 0.78), bodyLen * 0.56);
  bodyGroup.add(headGroup);

  const headSize = isBear ? 0.34 : isBoar ? 0.28 : 0.25;
  const head = new THREE.Mesh(new THREE.BoxGeometry(headSize * 1.4, headSize * 1.35, headSize * 1.55), furMat);
  head.castShadow = true;
  headGroup.add(head);

  // Snout
  const snoutLen = isBoar ? 0.28 : isBear ? 0.26 : 0.32;
  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(headSize * 0.82, headSize * 0.68, snoutLen),
    darkFurMat
  );
  snout.position.set(0, -headSize * 0.16, headSize * 0.82 + snoutLen * 0.35);
  snout.castShadow = true;
  headGroup.add(snout);

  // Nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.08), noseMat);
  nose.position.set(0, -headSize * 0.08, headSize * 0.82 + snoutLen * 0.82);
  headGroup.add(nose);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.032, 6, 6);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, noseMat);
    eye.position.set(side * headSize * 0.45, headSize * 0.18, headSize * 0.78);
    headGroup.add(eye);
  }

  // Ears
  const earGeo = isBear || isBoar
    ? new THREE.SphereGeometry(0.085, 8, 8)
    : new THREE.ConeGeometry(0.075, 0.19, 6);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, darkFurMat);
    ear.position.set(side * headSize * 0.56, headSize * 0.76, -0.02);
    headGroup.add(ear);
  }

  // Boar tusks
  if (isBoar) {
    const tuskGeo = new THREE.ConeGeometry(0.032, 0.2, 6);
    for (const side of [-1, 1]) {
      const tusk = new THREE.Mesh(tuskGeo, tuskMat);
      tusk.position.set(side * 0.13, -0.06, headSize * 1.15);
      tusk.rotation.set(0.85, 0, side * -0.45);
      headGroup.add(tusk);
    }
  }

  // Tail
  const tailGeo = isBear
    ? new THREE.SphereGeometry(0.12, 8, 8)
    : new THREE.CylinderGeometry(0.04, 0.08, isBoar ? 0.28 : 0.62, 6);
  const tail = new THREE.Mesh(tailGeo, darkFurMat);
  tail.position.set(0, legH + bodyH * (isBear ? 0.52 : 0.65), -bodyLen * 0.58);
  if (!isBear) tail.rotation.x = -0.95;
  bodyGroup.add(tail);

  // 4 Articulated legs
  const legGeo = new THREE.BoxGeometry(isBear ? 0.22 : 0.14, legH, isBear ? 0.22 : 0.14);
  const legs = [];
  const legOffsets = [
    [-bodyW * 0.34, bodyLen * 0.34],
    [bodyW * 0.34, bodyLen * 0.34],
    [-bodyW * 0.34, -bodyLen * 0.34],
    [bodyW * 0.34, -bodyLen * 0.34],
  ];
  for (const [lx, lz] of legOffsets) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, legH, lz);
    const leg = new THREE.Mesh(legGeo, darkFurMat);
    leg.position.y = -legH / 2;
    leg.castShadow = true;
    pivot.add(leg);
    bodyGroup.add(pivot);
    legs.push(pivot);
  }

  bodyGroup.scale.setScalar(scale);

  // Subtle floating HP bar (hidden until damaged)
  const barY = (legH + bodyH + 0.55) * scale;
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.1),
    new THREE.MeshBasicMaterial({ color: 0x1a1c19, side: THREE.DoubleSide })
  );
  hpBg.position.set(0, barY, 0);
  hpBg.visible = false;
  root.add(hpBg);

  const hpFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.89, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
  );
  hpFill.position.set(0, barY, 0.01);
  hpFill.visible = false;
  root.add(hpFill);

  const headWorldY = (legH + bodyH * (isBoar ? 0.48 : 0.78)) * scale;
  const headWorldZOffset = bodyLen * 0.56 * scale;

  return {
    root,
    bodyGroup,
    headGroup,
    tail,
    legs,
    furMat,
    darkFurMat,
    hpBg,
    hpFill,
    species,
    hitRadius: (isBear ? 0.92 : isBoar ? 0.64 : 0.66),
    bodyHeight: (legH + bodyH) * scale,
    headWorldY,
    headWorldZOffset,
    headRadius: headSize * 1.15 * scale,
  };
}

function pickSpawnPoint() {
  let best = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
  let bestScore = -1;
  for (const pt of SPAWN_POINTS) {
    const dist = Math.hypot(pt.x - playerPos.x, pt.z - playerPos.z);
    const jitter = Math.random() * 8;
    if (dist > 15 && dist + jitter > bestScore) {
      bestScore = dist + jitter;
      best = pt;
    }
  }
  return best.clone().add(
    new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4)
  );
}

function spawnAnimal() {
  const r = Math.random();
  const species = wave >= 2 && r < 0.28 ? "bear" : r < 0.58 ? "wolf" : "boar";
  const parts = createAnimalMesh(species);
  const spawn = currentMap === "building"
    ? (() => {
        const sp = BUILDING_SPAWNS[Math.floor(Math.random() * BUILDING_SPAWNS.length)];
        return new THREE.Vector3(sp.x, sp.y, sp.z);
      })()
    : pickSpawnPoint();
  parts.root.position.set(spawn.x, spawn.y || 0, spawn.z);
  scene.add(parts.root);

  const baseHp = species === "bear" ? 135 : species === "boar" ? 80 : 62;
  const maxHp = baseHp + Math.min(70, (wave - 1) * 8);
  const baseSpeed = species === "wolf" ? 6.6 : species === "boar" ? 5.6 : 4.2;

  animals.push({
    ...parts,
    id: nextAnimalId++,
    hp: maxHp,
    maxHp,
    speed: baseSpeed + Math.min(2.6, (wave - 1) * 0.25) + Math.random() * 0.6,
    strafeDir: Math.random() < 0.5 ? -1 : 1,
    strafeTimer: 1.4 + Math.random() * 2.2,
    attackCooldown: 0,
    flashTimer: 0,
    gaitPhase: Math.random() * Math.PI * 2,
    radius: species === "bear" ? 0.85 : 0.6,
  });
}

function targetAnimalCount() {
  return Math.min(10, 4 + Math.floor((wave - 1) * 1.1));
}

// =============================================================================
// COLLISION HELPERS
// =============================================================================
function resolveHorizontalCollision(pos, radius, feetY, height) {
  if (currentMap === "warehouse") {
    pos.x = Math.max(WH_OX - WH_W / 2 + radius + 0.5, Math.min(WH_OX + WH_W / 2 - radius - 0.5, pos.x));
    pos.z = Math.max(WH_OZ - WH_D / 2 + radius + 0.5, Math.min(WH_OZ + WH_D / 2 - radius - 0.5, pos.z));
  } else if (currentMap === "building") {
    pos.x = Math.max(BLD_OX - BLD_W / 2 + radius + 0.5, Math.min(BLD_OX + BLD_W / 2 - radius - 0.5, pos.x));
    pos.z = Math.max(BLD_OZ - BLD_D / 2 + radius + 0.5, Math.min(BLD_OZ + BLD_D / 2 - radius - 0.5, pos.z));
  } else {
    const limit = PLAYABLE_LIMIT - radius - 0.5;
    pos.x = Math.max(-limit, Math.min(limit, pos.x));
    pos.z = Math.max(-limit, Math.min(limit, pos.z));
  }

  for (const b of obstacles) {
    if (feetY + height <= b.minY + 0.08 || feetY >= b.maxY - 0.08) continue;

    const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
    const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      } else {
        const penLeft = Math.abs(pos.x - b.minX);
        const penRight = Math.abs(b.maxX - pos.x);
        const penFront = Math.abs(pos.z - b.minZ);
        const penBack = Math.abs(b.maxZ - pos.z);
        const minPen = Math.min(penLeft, penRight, penFront, penBack);
        if (minPen === penLeft) pos.x = b.minX - radius;
        else if (minPen === penRight) pos.x = b.maxX + radius;
        else if (minPen === penFront) pos.z = b.minZ - radius;
        else pos.z = b.maxZ + radius;
      }
    }
  }
}

function getFloorHeightAt(x, z, feetY) {
  let highest = 0;
  for (const b of obstacles) {
    if (
      x + PLAYER_RADIUS * 0.6 > b.minX &&
      x - PLAYER_RADIUS * 0.6 < b.maxX &&
      z + PLAYER_RADIUS * 0.6 > b.minZ &&
      z - PLAYER_RADIUS * 0.6 < b.maxZ
    ) {
      if (b.maxY <= feetY + 0.35 && b.maxY > highest) {
        highest = b.maxY;
      }
    }
  }
  return highest;
}

function pointHitsObstacle(pt) {
  if (pt.y <= 0 || pt.y >= 160) return true;
  if (currentMap === "forest") {
    if (Math.abs(pt.x) >= PLAYABLE_LIMIT + 15 || Math.abs(pt.z) >= PLAYABLE_LIMIT + 15) return true;
  }
  for (const b of obstacles) {
    if (
      pt.x >= b.minX &&
      pt.x <= b.maxX &&
      pt.y >= b.minY &&
      pt.y <= b.maxY &&
      pt.z >= b.minZ &&
      pt.z <= b.maxZ
    ) {
      return true;
    }
  }
  return false;
}

// =============================================================================
// NATURAL PARTICLES (Dust, Bark, Gunsmoke)
// =============================================================================
function spawnBurst(pos, colorHex, count = 8, speed = 4.5, gravity = 14) {
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.95 });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(particleGeo, mat);
    mesh.position.copy(pos);
    const scale = 0.55 + Math.random() * 0.85;
    mesh.scale.setScalar(scale);
    scene.add(mesh);

    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 2,
      Math.random() * 1.1 + 0.35,
      (Math.random() - 0.5) * 2
    )
      .normalize()
      .multiplyScalar(speed * (0.4 + Math.random() * 0.7));

    particles.push({
      mesh,
      vel,
      gravity,
      life: 0.32 + Math.random() * 0.32,
      maxLife: 0.64,
    });
  }
}

// =============================================================================
// COMBAT ACTIONS
// =============================================================================
function startReload() {
  if (holdingGrenade) return;
  const w = getActiveWeapon();
  if (isReloading || ammo === w.maxAmmo) return;
  isReloading = true;
  reloadTimer = w.reloadTime;
  sound.reload(getActiveWeapon().id);
  updateHUD();
}

function getAnimalHeadCenter(a) {
  const sinY = Math.sin(a.root.rotation.y);
  const cosY = Math.cos(a.root.rotation.y);
  return {
    x: a.root.position.x + sinY * a.headWorldZOffset,
    y: a.root.position.y + a.headWorldY,
    z: a.root.position.z + cosY * a.headWorldZOffset,
  };
}

function shoot() {
  if (state !== "playing" || isDead || isReloading || fireTimer > 0) return;
  if (ammo <= 0) {
    startReload();
    return;
  }

  const w = getActiveWeapon();
  ammo -= 1;
  slotAmmo[activeSlot] = ammo;
  shotsFired += 1;
  fireTimer = w.fireRate;
  recoilAmount = w.recoil;
  muzzleTimer = 0.055;

  // Distinct punch per weapon
  if (w.id === "shotgun") {
    sound._tone("sine", 110, 32, 0.18, 0.28);
    sound._noise(0.18, 0.26, 1500, "lowpass");
  } else if (w.id === "sniper") {
    sound._tone("sine", 140, 28, 0.22, 0.26);
    sound._noise(0.22, 0.24, 2800, "lowpass");
  } else if (w.id === "pistol") {
    sound._tone("sine", 180, 58, 0.08, 0.16);
    sound._noise(0.08, 0.16, 2600, "lowpass");
  } else {
    sound.shoot(w.id);
  }
  crosshairEl.classList.add("recoil");
  setTimeout(() => crosshairEl.classList.remove("recoil"), 75);

  const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();

  // Cast along center crosshair to find true target point
  const aimPoint = camera.position.clone().addScaledVector(lookDir, 95);
  const probe = camera.position.clone();
  for (let d = 2.0; d < 85; d += 0.65) {
    probe.copy(camera.position).addScaledVector(lookDir, d);
    let hitTarget = false;
    for (let j = 0; j < animals.length; j++) {
      const a = animals[j];
      const hc = getAnimalHeadCenter(a);
      const hDist = Math.hypot(probe.x - hc.x, probe.y - hc.y, probe.z - hc.z);
      const bXZ = Math.hypot(probe.x - a.root.position.x, probe.z - a.root.position.z);
      if (hDist <= a.headRadius || (bXZ <= a.hitRadius && probe.y >= 0.1 && probe.y <= a.bodyHeight)) {
        aimPoint.copy(probe);
        hitTarget = true;
        break;
      }
    }
    if (hitTarget || pointHitsObstacle(probe)) {
      aimPoint.copy(probe);
      break;
    }
  }

  const spawnPos = new THREE.Vector3();
  muzzleFlash.getWorldPosition(spawnPos);
  const baseDir = new THREE.Vector3().subVectors(aimPoint, spawnPos).normalize();

  // Subtle muzzle smoke puff
  spawnBurst(spawnPos, 0xcac6bc, w.id === "shotgun" ? 4 : 2, 1.5, -0.8);

  for (let p = 0; p < w.pellets; p++) {
    const dir = baseDir.clone();
    if (w.spread > 0) {
      dir.x += (Math.random() - 0.5) * w.spread;
      dir.y += (Math.random() - 0.5) * w.spread;
      dir.z += (Math.random() - 0.5) * w.spread;
      dir.normalize();
    }
    const mesh = new THREE.Mesh(bulletGeo, bulletMat);
    mesh.position.copy(spawnPos);
    mesh.lookAt(spawnPos.clone().add(dir));
    scene.add(mesh);

    bullets.push({
      mesh,
      vel: dir.multiplyScalar(w.speed),
      damage: w.damage,
      headDamage: w.headDamage,
      life: 1.4,
      remote: false,
    });
  }

  if (netMode !== "solo") {
    broadcast({
      type: "shot",
      id: peer ? peer.id : "host",
      ox: spawnPos.x,
      oy: spawnPos.y,
      oz: spawnPos.z,
      tx: aimPoint.x,
      ty: aimPoint.y,
      tz: aimPoint.z,
    });
  }

  if (ammo === 0) startReload();
  else updateHUD();
}

function randomRespawnPoint() {
  if (currentMap === "warehouse") {
    const sp = WAREHOUSE_SPAWNS[Math.floor(Math.random() * WAREHOUSE_SPAWNS.length)];
    return { x: sp.x + (Math.random() - 0.5) * 2.5, y: sp.y, z: sp.z + (Math.random() - 0.5) * 2.5 };
  }
  if (currentMap === "building") {
    const sp = BUILDING_SPAWNS[Math.floor(Math.random() * BUILDING_SPAWNS.length)];
    return { x: sp.x + (Math.random() - 0.5) * 3, y: sp.y, z: sp.z + (Math.random() - 0.5) * 3 };
  }
  const pt = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
  const x = pt.x * 0.7 + (Math.random() - 0.5) * 28;
  const z = pt.z * 0.7 + (Math.random() - 0.5) * 28;
  const y = Math.max(0, getHillHeightAt(x, z));
  return { x, y, z };
}

// =============================================================================
// LWRP-STYLE SMART AI TACTICAL BOTS + MINIMAP RADAR + TAB SCOREBOARD
// =============================================================================
const aiBots = [];
let playerDeaths = 0;

function clearAiBots() {
  for (const bot of aiBots) scene.remove(bot.group);
  aiBots.length = 0;
}

function createAiBot(name, team) {
  const isRed = team === "red";
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isRed ? 0xef4444 : 0x3b82f6,
    emissive: isRed ? 0x350808 : 0x081a38,
    emissiveIntensity: 0.2,
    roughness: 0.25,
    metalness: 0.08,
  });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.45 });

  // Clean glossy tactical Ninja bot matching player silhouette
  const lLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 10), bodyMat);
  lLeg.position.set(-0.14, 0.42, 0);
  group.add(lLeg);
  const rLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 10), bodyMat);
  rLeg.position.set(0.14, 0.42, 0);
  group.add(rLeg);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 8, 12), bodyMat);
  torso.position.set(0, 1.08, 0);
  group.add(torso);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.18, 0.09, 14), blackMat);
  belt.position.set(0, 0.88, 0);
  group.add(belt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), bodyMat);
  head.position.set(0, 1.56, 0);
  group.add(head);
  const band = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 18, 8, 0, Math.PI * 2, Math.PI * 0.33, Math.PI * 0.24),
    blackMat
  );
  band.position.set(0, 1.56, 0);
  group.add(band);
  const botGun = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.56), blackMat);
  botGun.position.set(0.24, 1.15, -0.3);
  group.add(botGun);

  const sp =
    currentMap === "warehouse"
      ? WAREHOUSE_SPAWNS.filter((s) => s.team === team)[Math.floor(Math.random() * 3)] || WAREHOUSE_SPAWNS[0]
      : randomRespawnPoint();

  group.position.set(sp.x + (Math.random() - 0.5) * 3, sp.y || 0, sp.z + (Math.random() - 0.5) * 3);
  scene.add(group);

  aiBots.push({
    name,
    team,
    group,
    lLeg,
    rLeg,
    hp: 100,
    dead: false,
    respawnTimer: 0,
    kills: 0,
    deaths: 0,
    fireTimer: 0.6 + Math.random() * 0.8,
    dirAngle: Math.random() * Math.PI * 2,
    turnTimer: 1.5 + Math.random() * 2,
    gait: Math.random() * Math.PI * 2,
  });
}

function spawnTdmBots() {
  clearAiBots();
  if (netMode !== "solo") return;
  if (currentMap !== "warehouse" && currentMap !== "building") return;
  const redNames = ["Alpha-1", "Viper", "Reaper"];
  const blueNames = ["Ghost", "Frost"];
  for (const n of redNames) createAiBot(n, "red");
  for (const n of blueNames) createAiBot(n, "blue");
}

function updateAiBots(dt) {
  if (state !== "playing" || aiBots.length === 0) return;
  for (const bot of aiBots) {
    if (bot.dead) {
      bot.respawnTimer -= dt;
      if (bot.respawnTimer <= 0) {
        const sp =
          currentMap === "warehouse"
            ? WAREHOUSE_SPAWNS.filter((s) => s.team === bot.team)[Math.floor(Math.random() * 3)] || WAREHOUSE_SPAWNS[0]
            : randomRespawnPoint();
        bot.group.position.set(sp.x + (Math.random() - 0.5) * 3, sp.y || 0, sp.z + (Math.random() - 0.5) * 3);
        bot.group.rotation.x = 0;
        bot.hp = 100;
        bot.dead = false;
      }
      continue;
    }

    // Find nearest enemy target (player or opposing bot)
    let targetPos = null;
    let targetIsPlayer = false;
    let targetBot = null;
    let bestDist = 34;

    if (bot.team !== myTeam && !isDead) {
      const d = Math.hypot(playerPos.x - bot.group.position.x, playerPos.z - bot.group.position.z);
      if (d < bestDist) {
        bestDist = d;
        targetPos = playerPos;
        targetIsPlayer = true;
      }
    }
    for (const other of aiBots) {
      if (other === bot || other.dead || other.team === bot.team) continue;
      const d = Math.hypot(other.group.position.x - bot.group.position.x, other.group.position.z - bot.group.position.z);
      if (d < bestDist) {
        bestDist = d;
        targetPos = other.group.position;
        targetIsPlayer = false;
        targetBot = other;
      }
    }

    // Move & patrol smoothly
    bot.turnTimer -= dt;
    if (targetPos) {
      const ang = Math.atan2(targetPos.x - bot.group.position.x, targetPos.z - bot.group.position.z);
      bot.group.rotation.y = ang + Math.PI;
      if (bestDist > 8) {
        bot.dirAngle = ang;
      } else if (bot.turnTimer <= 0) {
        bot.dirAngle = ang + (Math.random() > 0.5 ? Math.PI / 2 : -Math.PI / 2); // strafe!
        bot.turnTimer = 0.9 + Math.random() * 1.1;
      }
    } else if (bot.turnTimer <= 0) {
      bot.dirAngle += (Math.random() - 0.5) * 2.4;
      bot.turnTimer = 1.4 + Math.random() * 1.8;
      bot.group.rotation.y = bot.dirAngle + Math.PI;
    }

    const spd = targetPos ? 4.4 : 3.2;
    const prevX = bot.group.position.x;
    const prevZ = bot.group.position.z;
    bot.group.position.x += Math.sin(bot.dirAngle) * spd * dt;
    bot.group.position.z += Math.cos(bot.dirAngle) * spd * dt;
    resolveHorizontalCollision(bot.group.position, 0.52, bot.group.position.y, 1.75);
    if (Math.hypot(bot.group.position.x - prevX, bot.group.position.z - prevZ) < 0.015) {
      bot.dirAngle += Math.PI * 0.65;
    }

    // Crisp walking leg swing
    bot.gait += dt * spd * 2.4;
    bot.lLeg.rotation.x = Math.sin(bot.gait) * 0.45;
    bot.rLeg.rotation.x = -Math.sin(bot.gait) * 0.45;

    // Fire glowing tracer bullets when enemy is close
    if (targetPos && bestDist < 28) {
      bot.fireTimer -= dt;
      if (bot.fireTimer <= 0) {
        bot.fireTimer = 0.72 + Math.random() * 0.7;
        const origin = new THREE.Vector3(bot.group.position.x, bot.group.position.y + 1.25, bot.group.position.z);
        const dir = new THREE.Vector3(
          targetPos.x - origin.x + (Math.random() - 0.5) * 1.2,
          (targetIsPlayer ? targetPos.y - 0.25 : targetPos.y + 1.2) - origin.y + (Math.random() - 0.5) * 0.6,
          targetPos.z - origin.z + (Math.random() - 0.5) * 1.2
        ).normalize();
        const tracer = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.06, 0.75),
          new THREE.MeshBasicMaterial({ color: bot.team === "red" ? 0xf87171 : 0x60a5fa })
        );
        tracer.position.copy(origin);
        tracer.lookAt(origin.clone().add(dir));
        scene.add(tracer);
        bullets.push({ mesh: tracer, vel: dir.multiplyScalar(42), life: 0.75, remote: true, botTeam: bot.team });
        if (Math.random() < 0.35) {
          if (targetIsPlayer && bestDist < 22) {
            health = Math.max(0, health - 7);
            damageFlashTimer = 0.16;
            updateHUD();
            if (health <= 0) {
              playerDeaths++;
              bot.kills++;
              addKillFeed(bot.name, myName, false);
              triggerGameOver();
            }
          } else if (targetBot && Math.random() < 0.45) {
            targetBot.hp -= 28;
            if (targetBot.hp <= 0) {
              targetBot.dead = true;
              targetBot.respawnTimer = 3.5;
              targetBot.deaths++;
              targetBot.group.rotation.x = -Math.PI / 2;
              bot.kills++;
              if (bot.team === "red") redScore++;
              else blueScore++;
              addKillFeed(bot.name, targetBot.name, false);
            }
          }
        }
      }
    }
  }
}

function updateMinimap() {
  if (!minimapCtx || state !== "playing") return;
  const ctx = minimapCtx;
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = cx - 4;
  const scale = currentMap === "forest" ? 0.55 : 2.1;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Radar rings & crosshairs
  ctx.fillStyle = "rgba(8, 13, 22, 0.88)";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
  ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
  ctx.moveTo(0, cy); ctx.lineTo(w, cy);
  ctx.stroke();

  // Rotate blips relative to player yaw so forward is always UP on radar!
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const drawBlip = (wx, wz, color, size = 3.2) => {
    const dx = (wx - playerPos.x) * scale;
    const dz = (wz - playerPos.z) * scale;
    const rx = dx * cosY - dz * sinY;
    const ry = dx * sinY + dz * cosY;
    const dist = Math.hypot(rx, ry);
    const maxD = r - 6;
    const px = cx + (dist > maxD ? (rx / dist) * maxD : rx);
    const py = cy + (dist > maxD ? (ry / dist) * maxD : ry);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fill();
  };

  for (const bot of aiBots) {
    if (bot.dead) continue;
    drawBlip(bot.group.position.x, bot.group.position.z, bot.team === myTeam ? "#38bdf8" : "#ef4444", 3.4);
  }
  for (const a of animals) {
    drawBlip(a.root.position.x, a.root.position.z, "#f97316", 2.8);
  }
  for (const rp of remotePlayers.values()) {
    if (rp.dead) continue;
    if (gameMode === "coop" && rp.team !== myTeam) continue; // keep enemies hidden unless close/team
    drawBlip(rp.group.position.x, rp.group.position.z, "#38bdf8", 3.6);
  }

  // Player green forward arrow in center
  ctx.fillStyle = "#4ade80";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 6);
  ctx.lineTo(cx - 4.5, cy + 5);
  ctx.lineTo(cx + 4.5, cy + 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function updateScoreboard() {
  if (!scoreboardEl || !sbBodyEl) return;
  const show = state === "playing" && tabHeld;
  scoreboardEl.classList.toggle("hidden", !show);
  if (!show) return;

  const rows = [
    { name: `${myName} (YOU)`, team: myTeam, kills, deaths: playerDeaths, me: true },
    ...aiBots.map((b) => ({ name: b.name, team: b.team, kills: b.kills, deaths: b.deaths, me: false })),
  ];
  rows.sort((a, b) => b.kills - a.kills);
  sbBodyEl.innerHTML =
    `<div class="sb-row sb-head"><span>PLAYER</span><span>TEAM</span><span>K</span><span>D</span></div>` +
    rows
      .map(
        (r) =>
          `<div class="sb-row${r.me ? " sb-me" : ""}"><span>${r.name}</span><span class="${
            r.team === "red" ? "sb-team-red" : "sb-team-blue"
          }">${r.team.toUpperCase()}</span><span>${r.kills}</span><span>${r.deaths}</span></div>`
      )
      .join("");
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Tab") {
    e.preventDefault();
    tabHeld = true;
    updateScoreboard();
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Tab") {
    tabHeld = false;
    updateScoreboard();
  }
});

function spawnGrenadeObj(origin, vel, isLocal, ownerTeam, ownerName, ownerId) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.45, metalness: 0.65 })
  );
  body.scale.set(1, 1.25, 1);
  body.castShadow = true;
  g.add(body);

  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.025, 6, 14),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  band.rotation.x = Math.PI / 2;
  g.add(band);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  led.position.set(0, 0.2, 0);
  g.add(led);

  g.position.copy(origin);
  scene.add(g);
  activeGrenades.push({
    mesh: g,
    led,
    vel: vel.clone(),
    fuse: 2.2,
    isLocal,
    ownerTeam,
    ownerName,
    ownerId,
  });
}

function throwGrenade() {
  if (state !== "playing" || isDead) return;
  if (grenadesCount <= 0) {
    showToast("NO GRENADES LEFT", false, 0.9);
    return;
  }
  grenadesCount -= 1;
  setHoldingGrenade(false); // Auto-switch back to gun right after throwing!
  updateHUD();

  const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const origin = new THREE.Vector3(playerPos.x, playerPos.y + 0.15, playerPos.z).addScaledVector(lookDir, 0.85);
  const vel = lookDir.multiplyScalar(23).add(new THREE.Vector3(0, 5.8, 0));

  sound._noise(0.12, 0.1, 1200, "bandpass");
  spawnGrenadeObj(origin, vel, true, myTeam, myName, peer ? peer.id : "host");

  if (netMode !== "solo") {
    broadcast({
      type: "grenadeThrow",
      ox: origin.x,
      oy: origin.y,
      oz: origin.z,
      vx: vel.x,
      vy: vel.y,
      vz: vel.z,
      ownerTeam: myTeam,
      ownerName: myName,
      ownerId: peer ? peer.id : "host",
    });
  }
}

function detonateGrenade(gr) {
  const pos = gr.mesh.position.clone();
  // Big punchy explosion VFX + boom audio
  spawnBurst(pos, 0xff6b00, 18, 9.5, 10);
  spawnBurst(pos, 0xffe066, 12, 7.5, 6);
  spawnBurst(pos, 0x4b5563, 12, 5.2, -1.2);
  sound.explosion();

  // Only the thrower calculates splash damage to avoid duplicate hits in Co-op!
  if (gr.isLocal) {
    // Damage wild animals in blast radius
    for (let j = animals.length - 1; j >= 0; j--) {
      const a = animals[j];
      const d = Math.hypot(a.root.position.x - pos.x, a.root.position.z - pos.z);
      if (d <= GRENADE_BLAST_RADIUS) {
        const falloff = 1 - d / GRENADE_BLAST_RADIUS;
        const dmg = Math.round(GRENADE_MAX_DAMAGE * Math.max(0.25, falloff));
        damageAnimal(j, dmg, false, a.root.position.clone().add(new THREE.Vector3(0, 0.8, 0)));
      }
    }

    // Damage enemy team players in Co-op PvP (strictly NO friendly fire!)
    if (gameMode === "coop" && netMode !== "solo") {
      for (const rp of remotePlayers.values()) {
        if (rp.team === myTeam || rp.dead) continue;
        const d = Math.hypot(rp.group.position.x - pos.x, rp.group.position.z - pos.z);
        if (d <= GRENADE_BLAST_RADIUS) {
          const falloff = 1 - d / GRENADE_BLAST_RADIUS;
          const dmg = Math.round(GRENADE_MAX_DAMAGE * Math.max(0.3, falloff));
          triggerHitmarker(false);
          broadcast({
            type: "pvpHit",
            targetId: rp.id,
            damage: dmg,
            attackerTeam: myTeam,
            attackerId: peer ? peer.id : "host",
            attackerName: myName,
            isHeadshot: false,
          });
        }
      }
    }
  }
}

function useMedkit() {
  if (state !== "playing" || isDead) return;
  if (medkits <= 0) {
    showToast("NO MEDKITS LEFT", false, 0.9);
    return;
  }
  if (health >= MAX_HEALTH) {
    showToast("HEALTH FULL", false, 0.8);
    return;
  }
  medkits -= 1;
  health = Math.min(MAX_HEALTH, health + MEDKIT_HEAL);
  sound._tone("triangle", 520, 780, 0.14, 0.12);
  setTimeout(() => sound._tone("triangle", 660, 990, 0.18, 0.12), 110);
  showToast(`+${MEDKIT_HEAL} HP`, false, 1.0);
  updateHUD();
}

function respawnLocalPlayer() {
  const sp = randomRespawnPoint();
  playerPos.set(sp.x, sp.y + PLAYER_EYE_HEIGHT, sp.z);
  playerVel.set(0, 0, 0);
  health = MAX_HEALTH;
  medkits = MAX_MEDKITS;
  grenadesCount = MAX_GRENADES;
  glooWallsCount = MAX_GLOO_WALLS;
  setHoldingGlooWall(false);
  slotAmmo = [WEAPONS[loadout[0]].maxAmmo, WEAPONS[loadout[1]].maxAmmo];
  ammo = slotAmmo[activeSlot];
  isReloading = false;
  setHoldingGrenade(false);
  isDead = false;
  isSliding = false;
  isCrouching = false;
  isProne = false;
  playerRig.rotation.x = 0;
  respawnTimer = 0;
  respawnOverlayEl.classList.add("hidden");
  updateHUD();
  showToast("RESPAWNED!", false, 1.0);
}

function damagePlayer(amount, attackerTeam = "", attackerName = "", isHeadshot = false, attackerId = "") {
  if (state !== "playing" || isDead) return;
  // Never take friendly-fire damage from a teammate in Co-op PvP
  if (gameMode === "coop" && attackerTeam && attackerTeam === myTeam) return;
  health = Math.max(0, health - amount);
  damageFlashTimer = 0.3;
  sound.playerHit();
  updateHUD();

  if (health <= 0) {
    if (gameMode === "coop" && netMode !== "solo") {
      // PvP Death: drop body flat onto ground + notify everyone + 5-second random respawn!
      isDead = true;
      isMouseDown = false;
      isAiming = false;
      respawnTimer = 5.0;
      respawnCountdownEl.textContent = "5";
      respawnOverlayEl.classList.remove("hidden");
      playerRig.rotation.x = -Math.PI / 2;
      playerRig.position.y += 0.2;
      updateScopeState();

      broadcast({ type: "playerDied", id: peer ? peer.id : "host" });

      // Drop killed player's currently held gun onto the ground for 20 seconds!
      const dropWeaponId = loadout[activeSlot];
      const dropY = Math.max(0, playerPos.y - currentEyeHeight);
      spawnDroppedGun(dropWeaponId, playerPos.x, dropY, playerPos.z, null, true);

      const scoringTeam = attackerTeam || (myTeam === "red" ? "blue" : "red");
      if (scoringTeam === "red") redScore += 1;
      else blueScore += 1;
      broadcast({ type: "pvpScore", redScore, blueScore });

      if (attackerName) {
        addKillFeed(attackerName, myName, isHeadshot);
        broadcast({
          type: "killConfirm",
          killerId: attackerId,
          killer: attackerName,
          victim: myName,
          isHeadshot,
        });
      }
      updateCoopUI();
    } else {
      triggerGameOver();
    }
  }
}

function damageAnimal(index, amount, isHeadshot, hitPoint, fromRemote = false) {
  const a = animals[index];
  if (!fromRemote) {
    shotsHit += 1;
    triggerHitmarker(isHeadshot);
    sound.hit(isHeadshot);
    spawnBurst(hitPoint, isHeadshot ? 0xdc2626 : 0x8b6f4e, isHeadshot ? 7 : 4, 4.5);
  }

  // Clients send hit requests to the authoritative Host
  if (netMode === "client" && !fromRemote) {
    broadcast({
      type: "animalHit",
      animalId: a.id,
      damage: amount,
      isHeadshot,
      hx: hitPoint.x,
      hy: hitPoint.y,
      hz: hitPoint.z,
    });
    return;
  }

  a.hp -= amount;
  a.flashTimer = 0.08;
  a.hpBg.visible = true;
  a.hpFill.visible = true;

  if (a.hp <= 0) {
    const pos = a.root.position.clone().add(new THREE.Vector3(0, 0.7, 0));
    spawnBurst(pos, 0x6b5a45, 10, 5.2);
    sound.defeat();

    scene.remove(a.root);
    animals.splice(index, 1);

    kills += 1;
    combo = comboTimer > 0 ? combo + 1 : 1;
    comboTimer = 3.5;

    const speciesLabel = a.species.charAt(0).toUpperCase() + a.species.slice(1);
    if (!fromRemote) {
      if (isHeadshot) {
        headshots += 1;
        showToast("⌖ HEADSHOT KILL!", true, 1.0);
      } else {
        showToast("BODYSHOT KILL", false, 0.85);
      }
    }
    addKillFeed(fromRemote ? "Teammate" : myName, speciesLabel, isHeadshot);
    if (netMode === "host") {
      broadcast({ type: "killFeed", killer: fromRemote ? "Teammate" : myName, victim: speciesLabel, isHeadshot });
    }

    const basePts = a.species === "bear" ? 200 : a.species === "boar" ? 130 : 100;
    const bonus = isHeadshot ? 75 : 0;
    score += (basePts + bonus) * Math.min(5, combo);

    const newWave = 1 + Math.floor(kills / KILLS_PER_WAVE);
    if (newWave > wave) {
      wave = newWave;
      health = Math.min(MAX_HEALTH, health + 20);
      sound.waveUp();
      showToast(`WAVE ${wave}`, false, 1.5);
    }

    spawnAnimal();
    while (animals.length < targetAnimalCount()) {
      spawnAnimal();
    }
    if (netMode === "host") {
      broadcast({ type: "stats", score, kills, wave });
    }
    updateHUD();
  }
}

// =============================================================================
// THIRD-PERSON CAMERA
// =============================================================================
const tpsRightVec = new THREE.Vector3();
const tpsBackVec = new THREE.Vector3();
const tpsTargetCamPos = new THREE.Vector3();
const tpsAnchorPos = new THREE.Vector3();
const tpsCheckPt = new THREE.Vector3();

function updateThirdPersonCamera() {
  // Pure 1st-Person FPS camera (3rd-person mode removed)
  camera.position.copy(playerPos);
  camera.rotation.set(pitch, yaw, 0);
  return;

  tpsAnchorPos.set(playerPos.x, playerPos.y + TPS_CAM_HEIGHT_OFFSET, playerPos.z);
  tpsRightVec.set(Math.cos(yaw), 0, -Math.sin(yaw));
  tpsAnchorPos.addScaledVector(tpsRightVec, TPS_SHOULDER_OFFSET);

  tpsBackVec.set(
    Math.sin(yaw) * Math.cos(pitch),
    -Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch)
  );

  let dist = TPS_CAM_DIST;
  for (let s = 1; s <= 12; s++) {
    const d = (s / 12) * TPS_CAM_DIST;
    tpsCheckPt.copy(tpsAnchorPos).addScaledVector(tpsBackVec, d);
    if (tpsCheckPt.y < 0.45 || pointHitsObstacle(tpsCheckPt)) {
      dist = Math.max(0.95, d - 0.35);
      break;
    }
  }

  tpsTargetCamPos.copy(tpsAnchorPos).addScaledVector(tpsBackVec, dist);
  tpsTargetCamPos.y = Math.max(0.45, tpsTargetCamPos.y);

  camera.position.copy(tpsTargetCamPos);
  camera.rotation.set(pitch, yaw, 0);
}

// =============================================================================
// GAME LIFECYCLE
// =============================================================================
function clearEntities() {
  for (const a of animals) scene.remove(a.root);
  animals.length = 0;

  for (const b of bullets) scene.remove(b.mesh);
  bullets.length = 0;

  for (const pt of particles) scene.remove(pt.mesh);
  particles.length = 0;

  for (const dg of droppedGuns) scene.remove(dg.mesh);
  droppedGuns.length = 0;

  for (const gr of activeGrenades) scene.remove(gr.mesh);
  activeGrenades.length = 0;

  for (const gw of activeGlooWalls) {
    scene.remove(gw.mesh);
    const oi = obstacles.indexOf(gw.collider);
    if (oi !== -1) obstacles.splice(oi, 1);
  }
  activeGlooWalls.length = 0;
}

function resetGame() {
  clearEntities();

  score = 0;
  kills = 0;
  headshots = 0;
  shotsFired = 0;
  shotsHit = 0;
  wave = 1;
  health = MAX_HEALTH;
  medkits = MAX_MEDKITS;
  grenadesCount = MAX_GRENADES;
  syncLoadoutFromUI();
  ammo = slotAmmo[0];
  isAiming = false;
  isReloading = false;
  reloadTimer = 0;
  fireTimer = 0;
  combo = 0;
  comboTimer = 0;
  recoilAmount = 0;
  muzzleTimer = 0;
  damageFlashTimer = 0;
  hitmarkerTimer = 0;
  toastTimer = 0;

  playerPos.set(0, PLAYER_EYE_HEIGHT, 14);
  playerVel.set(0, 0, 0);
  yaw = 0;
  pitch = 0;
  isGrounded = true;
  isCrouching = false;
  isProne = false;
  isSliding = false;
  slideTimer = 0;
  currentEyeHeight = PLAYER_EYE_HEIGHT;
  keys.clear();
  isMouseDown = false;

  playerRig.position.set(playerPos.x, 0, playerPos.z);
  playerRig.rotation.y = yaw;
  playerAimPivot.rotation.x = 0;
  updateThirdPersonCamera();

  if (netMode !== "client" && gameMode !== "coop") {
    for (let i = 0; i < targetAnimalCount(); i++) {
      spawnAnimal();
    }
  }

  toastEl.classList.add("hidden");
  hitmarkerEl.classList.add("hidden");
  updateHUD();
}

function requestLock() {
  try {
    canvas.requestPointerLock();
  } catch {
    // ignore
  }
}

function startGame(fromNetwork = false) {
  sound.unlock();
  getCleanName();
  // Restore full snowy Christmas world when leaving the 3D Studio Lobby
  scene.background = winterBg;
  scene.fog = winterFog;
  lobbyStage.visible = false;
  dustMotes.visible = true;
  playerRig.rotation.set(0, 0, 0);
  redScore = 0;
  blueScore = 0;
  matchTimeLeft = matchDuration;
  isDead = false;
  respawnTimer = 0;
  respawnOverlayEl.classList.add("hidden");
  if (netMode === "host" && !fromNetwork) {
    broadcast({
      type: "start",
      wave: 1,
      score: 0,
      kills: 0,
      roomName,
      gameMode,
      matchDuration,
      matchTimeLeft,
      roomHour,
      currentMap,
      redScore: 0,
      blueScore: 0,
    });
  }
  resetGame();
  // Ensure building uses clean neutral indoor ambient brightness (no dark outdoor shadow clip!)
  if (currentMap === "warehouse") {
    const sp = WAREHOUSE_SPAWNS[0];
    myTeam = "blue";
    playerPos.set(sp.x, sp.y + PLAYER_EYE_HEIGHT, sp.z);
    yaw = -Math.PI / 2;
    pitch = 0;
    dustMotes.visible = false;
    warehouseGroup.visible = true;
    playerRig.position.set(playerPos.x, sp.y, playerPos.z);
    playerRig.rotation.y = yaw;
    updateThirdPersonCamera();
    playerDeaths = 0;
    spawnTdmBots();
  } else if (currentMap === "building") {
    const sp = BUILDING_SPAWNS[0];
    myTeam = "blue";
    playerPos.set(sp.x, sp.y + PLAYER_EYE_HEIGHT, sp.z);
    yaw = -Math.PI / 2; // look straight down the central hallway!
    pitch = 0;
    dustMotes.visible = false;
    buildingGroup.visible = true;
    playerRig.position.set(playerPos.x, sp.y, playerPos.z);
    playerRig.rotation.y = yaw;
    updateThirdPersonCamera();
    playerDeaths = 0;
    spawnTdmBots();
  } else if (gameMode === "coop") {
    clearAiBots();
    const sp = randomRespawnPoint();
    playerPos.set(sp.x, sp.y + PLAYER_EYE_HEIGHT, sp.z);
    playerRig.position.set(playerPos.x, sp.y, playerPos.z);
    updateThirdPersonCamera();
  } else {
    clearAiBots();
  }
  state = "playing";
  startScreenEl.classList.add("hidden");
  pauseScreenEl.classList.add("hidden");
  gameoverScreenEl.classList.add("hidden");
  hudEl.classList.remove("hidden");
  updateCoopUI();
  requestLock();
  showToast(
    currentMap === "warehouse"
      ? "WAREHOUSE CQB — HOLD TAB FOR SCORE!"
      : currentMap === "building"
      ? "3-FLOOR BUILDING — HOLD TAB FOR SCORE!"
      : netMode === "solo"
      ? "SURVIVE THE WILD"
      : gameMode === "coop"
      ? `${myTeam.toUpperCase()} TEAM — FIGHT!`
      : "STORY CO-OP STARTED",
    false,
    2.0
  );
}

function resumeGame() {
  sound.unlock();
  listeningAction = null;
  settingsPanelEl.classList.add("hidden");
  pauseMainPanelEl.classList.remove("hidden");
  state = "playing";
  pauseScreenEl.classList.add("hidden");
  hudEl.classList.remove("hidden");
  updateScopeState();
  requestLock();
}

function triggerGameOver() {
  state = "gameover";
  isMouseDown = false;
  if (document.pointerLockElement === canvas) {
    document.exitPointerLock();
  }

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    menuBestScoreEl.textContent = String(bestScore);
  }

  finalScoreEl.textContent = String(score);
  finalBestEl.textContent = String(bestScore);
  finalKillsEl.textContent = String(kills);
  finalWaveEl.textContent = String(wave);
  finalHeadshotsEl.textContent = String(headshots);
  finalAccuracyEl.textContent = `${shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 0}%`;

  if (gameMode === "coop") {
    gameoverBadgeEl.textContent = "MATCH COMPLETE";
    gameoverTitleEl.textContent =
      redScore > blueScore
        ? "RED TEAM WINS!"
        : blueScore > redScore
        ? "BLUE TEAM WINS!"
        : "DRAW!";
  } else {
    gameoverBadgeEl.textContent = "OUT OF HEALTH";
    gameoverTitleEl.textContent = "GAME OVER";
  }

  hudEl.classList.add("hidden");
  pauseScreenEl.classList.add("hidden");
  respawnOverlayEl.classList.add("hidden");
  gameoverScreenEl.classList.remove("hidden");
  isAiming = false;
  updateScopeState();
}

// =============================================================================
// INPUT EVENTS
// =============================================================================
playBtn.addEventListener("click", () => {
  disconnectCoop();
  startGame(false);
});
hostBtn.addEventListener("click", () => {
  mpActionsEl.classList.add("hidden");
  mpJoinRowEl.classList.add("hidden");
  hostSetupBoxEl.classList.remove("hidden");
});
confirmHostBtn.addEventListener("click", () => {
  hostSetupBoxEl.classList.add("hidden");
  hostCoop();
});
cancelHostBtn.addEventListener("click", () => {
  hostSetupBoxEl.classList.add("hidden");
  mpActionsEl.classList.remove("hidden");
  mpJoinRowEl.classList.remove("hidden");
});
lobbyModeCoopBtn.addEventListener("click", () => setLobbyMode("coop"));
lobbyModeStoryBtn.addEventListener("click", () => setLobbyMode("story"));
pickTeamRedBtn.addEventListener("click", () => setLocalTeam("red"));
pickTeamBlueBtn.addEventListener("click", () => setLocalTeam("blue"));
joinBtn.addEventListener("click", joinCoop);
lobbyStartBtn.addEventListener("click", () => startGame(false));
lobbyLeaveBtn.addEventListener("click", disconnectCoop);
copyCodeBtn.addEventListener("click", () => {
  if (!roomCode) return;
  navigator.clipboard?.writeText(roomCode).catch(() => {});
  setMpStatus(`Copied: ${roomCode}`, "ok");
});
resumeBtn.addEventListener("click", resumeGame);
openSettingsBtn.addEventListener("click", () => {
  listeningAction = null;
  syncSettingsUI();
  pauseMainPanelEl.classList.add("hidden");
  settingsPanelEl.classList.remove("hidden");
});
settingsBackBtn.addEventListener("click", () => {
  listeningAction = null;
  settingsPanelEl.classList.add("hidden");
  pauseMainPanelEl.classList.remove("hidden");
});
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function updateFullscreenButtons() {
  const isFs = !!document.fullscreenElement;
  if (fullscreenToggleBtn) fullscreenToggleBtn.textContent = isFs ? "ON" : "OFF";
  if (menuFullscreenBtn) menuFullscreenBtn.textContent = isFs ? "⛶ EXIT FULL" : "⛶ FULLSCREEN";
}

document.addEventListener("fullscreenchange", updateFullscreenButtons);
if (fullscreenToggleBtn) fullscreenToggleBtn.addEventListener("click", toggleFullscreen);
if (menuFullscreenBtn) menuFullscreenBtn.addEventListener("click", toggleFullscreen);

soundToggleBtn.addEventListener("click", () => {
  settings.soundEnabled = !settings.soundEnabled;
  saveSettings();
  syncSettingsUI();
});
volumeSlider.addEventListener("input", () => {
  settings.volume = Number(volumeSlider.value) / 100;
  volumeValueEl.textContent = `${volumeSlider.value}%`;
  saveSettings();
});
if (camTpsBtn) camTpsBtn.addEventListener("click", () => {
  settings.cameraMode = "fps";
  saveSettings();
  syncSettingsUI();
  updateScopeState();
});
if (camFpsBtn) camFpsBtn.addEventListener("click", () => {
  settings.cameraMode = "fps";
  saveSettings();
  syncSettingsUI();
  updateScopeState();
});
settingsResetBtn.addEventListener("click", () => {
  listeningAction = null;
  settings = {
    soundEnabled: true,
    volume: 0.8,
    cameraMode: "fps",
    keybinds: { ...DEFAULT_KEYBINDS },
  };
  saveSettings();
  syncSettingsUI();
  updateScopeState();
});
function leaveToMainMenu() {
  disconnectCoop();
  clearEntities();
  state = "menu";
  isMouseDown = false;
  isAiming = false;
  isDead = false;
  isSliding = false;
  isCrouching = false;
  isProne = false;
  listeningAction = null;
  respawnTimer = 0;
  playerRig.rotation.x = 0;
  keys.clear();

  if (document.pointerLockElement === canvas) {
    document.exitPointerLock();
  }

  hudEl.classList.add("hidden");
  pauseScreenEl.classList.add("hidden");
  gameoverScreenEl.classList.add("hidden");
  respawnOverlayEl.classList.add("hidden");
  settingsPanelEl.classList.add("hidden");
  pauseMainPanelEl.classList.remove("hidden");
  startScreenEl.classList.remove("hidden");
  if (killFeedEl) killFeedEl.innerHTML = "";
  updateScopeState();

  // Repopulate a few ambient animals for the menu backdrop
  for (let i = 0; i < 4; i++) spawnAnimal();
}

pauseRestartBtn.addEventListener("click", () => {
  if (netMode === "host") broadcast({ type: "restart" });
  startGame(false);
});
if (leaveGameBtn) leaveGameBtn.addEventListener("click", leaveToMainMenu);
if (gameoverMenuBtn) gameoverMenuBtn.addEventListener("click", leaveToMainMenu);
restartBtn.addEventListener("click", () => {
  if (netMode === "host") broadcast({ type: "restart" });
  startGame(false);
});

document.addEventListener("pointerlockchange", () => {
  const locked = document.pointerLockElement === canvas;
  if (!locked && state === "playing") {
    state = "paused";
    isMouseDown = false;
    isAiming = false;
    listeningAction = null;
    updateScopeState();
    settingsPanelEl.classList.add("hidden");
    pauseMainPanelEl.classList.remove("hidden");
    keys.clear();
    pauseScreenEl.classList.remove("hidden");
  }
});

document.addEventListener("mousemove", (e) => {
  if (state !== "playing" || document.pointerLockElement !== canvas) return;
  const scoped = isAiming && getActiveWeapon().id === "sniper";
  const sens = scoped ? MOUSE_SENSITIVITY * 0.42 : MOUSE_SENSITIVITY;
  yaw -= e.movementX * sens;
  pitch -= e.movementY * sens;
  pitch = Math.max(-Math.PI / 2 + 0.08, Math.min(Math.PI / 2 - 0.08, pitch));
});

document.addEventListener("mousedown", (e) => {
  if (state !== "playing") return;
  if (e.button === 2) {
    isAiming = true;
    // Cancel active tactical slide immediately when scoping/aiming!
    if (isSliding) {
      isSliding = false;
      slideTimer = 0;
      slideCooldown = SLIDE_COOLDOWN;
    }
    return;
  }
  if (e.button !== 0) return;
  if (document.pointerLockElement !== canvas) {
    requestLock();
    return;
  }
  sound.unlock();
  if (holdingGrenade) {
    throwGrenade();
    return;
  }
  if (holdingGlooWall) {
    placeGlooWall();
    return;
  }
  isMouseDown = true;
  shoot();
});

document.addEventListener("mouseup", (e) => {
  if (e.button === 0) isMouseDown = false;
  if (e.button === 2) isAiming = false;
});

document.addEventListener("contextmenu", (e) => {
  if (state === "playing") e.preventDefault();
});

document.addEventListener("wheel", () => {
  if (state === "playing") {
    switchWeaponSlot(activeSlot === 0 ? 1 : 0);
  }
});

const SLIDE_EYE_HEIGHT = 0.72;
const SLIDE_SPEED = 24.5;
const SLIDE_DURATION = 0.88;
const SLIDE_COOLDOWN = 0.24;

let isSliding = false;
let slideTimer = 0;
let slideCooldown = 0;
let slideDustTimer = 0;
const slideDir = new THREE.Vector3();

document.addEventListener("keydown", (e) => {
  // Handle live keybind rebinding in Settings
  if (listeningAction) {
    e.preventDefault();
    if (e.code !== "Escape") {
      settings.keybinds[listeningAction] = e.code;
      saveSettings();
    }
    listeningAction = null;
    renderKeybindsUI();
    return;
  }

  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (state === "playing") {
    const kb = settings.keybinds;
    if (e.code === kb.slot1) switchWeaponSlot(0);
    if (e.code === kb.slot2) switchWeaponSlot(1);
    if (e.code === kb.reload) startReload();
    if (e.code === kb.heal && !e.repeat) useMedkit();
    if (e.code === kb.grenade && !e.repeat) toggleHoldGrenade();
    if (e.code === kb.gloo && !e.repeat) toggleHoldGlooWall();
    if (e.code === kb.pickup && !e.repeat) tryPickupDroppedGun();
    if (e.code === kb.prone && !e.repeat) {
      isSliding = false;
      slideTimer = 0;
      isProne = !isProne;
      if (isProne) isCrouching = false;
    }
    if (e.code === kb.crouch && !e.repeat) {
      isProne = false;
      // Check if player is currently moving -> COD tactical slide!
      const moveFwd = (keys.has(kb.forward) || keys.has("ArrowUp") ? 1 : 0) - (keys.has(kb.backward) || keys.has("ArrowDown") ? 1 : 0);
      const moveStrafe = (keys.has(kb.right) || keys.has("ArrowRight") ? 1 : 0) - (keys.has(kb.left) || keys.has("ArrowLeft") ? 1 : 0);
      if ((moveFwd !== 0 || moveStrafe !== 0) && isGrounded && !isSliding && slideCooldown <= 0) {
        isSliding = true;
        isCrouching = true;
        slideTimer = SLIDE_DURATION;
        const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
        const r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
        slideDir.set(0, 0, 0).addScaledVector(f, moveFwd).addScaledVector(r, moveStrafe).normalize();
        sound._noise(0.38, 0.15, 920, "bandpass");
      } else {
        isSliding = false;
        isCrouching = !isCrouching;
      }
    }
    if (e.code === kb.jump && isGrounded) {
      // Slide-cancel jump!
      isSliding = false;
      slideTimer = 0;
      isCrouching = false;
      isProne = false;
      playerVel.y = JUMP_VELOCITY;
      isGrounded = false;
      sound.jump();
    }
  }
});

document.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

window.addEventListener("resize", () => {
  const pr = Math.min(window.devicePixelRatio, 2);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setPixelRatio(pr);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// =============================================================================
// UPDATE LOOP
// =============================================================================
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const moveVec = new THREE.Vector3();

function updatePlaying(dt) {
  // Match timer countdown for timed rooms
  if (netMode !== "solo" && matchDuration > 0) {
    matchTimeLeft = Math.max(0, matchTimeLeft - dt);
    matchTimerEl.textContent = formatClock(matchTimeLeft);
    if (matchTimeLeft <= 0) {
      triggerGameOver();
      return;
    }
  }

  // Handle 5-second PvP random respawn countdown (still broadcast dead state!)
  if (isDead) {
    respawnTimer -= dt;
    respawnCountdownEl.textContent = String(Math.max(1, Math.ceil(respawnTimer)));
    if (netMode !== "solo") {
      netSendTimer += dt;
      if (netSendTimer >= 0.12) {
        netSendTimer = 0;
        broadcast({
          type: "playerState",
          id: peer ? peer.id : "host",
          name: myName,
          team: myTeam,
          x: Number(playerPos.x.toFixed(2)),
          y: Number(Math.max(0, getHillHeightAt(playerPos.x, playerPos.z)).toFixed(2)),
          z: Number(playerPos.z.toFixed(2)),
          yaw: Number(yaw.toFixed(3)),
          pitch: 0,
          crouch: false,
          moving: false,
          sprinting: false,
          grounded: true,
          dead: true,
        });
      }
    }
    // Keep animating other remote players smoothly while waiting to respawn
    for (const rp of remotePlayers.values()) {
      rp.group.position.lerp(rp.targetPos, Math.min(1, dt * 12));
      if (rp.dead) {
        rp.fallAngle = Math.min(Math.PI / 2, (rp.fallAngle || 0) + dt * 6.5);
        rp.group.rotation.x = -rp.fallAngle;
      } else {
        rp.fallAngle = 0;
        rp.group.rotation.x = 0;
      }
    }
    if (respawnTimer <= 0) {
      respawnLocalPlayer();
    }
    return;
  }

  if (fireTimer > 0) fireTimer -= dt;
  if (isMouseDown && fireTimer <= 0 && !isReloading) shoot();

  if (isReloading) {
    reloadTimer -= dt;
    if (reloadTimer <= 0) {
      isReloading = false;
      const w = getActiveWeapon();
      ammo = w.maxAmmo;
      slotAmmo[activeSlot] = ammo;
      updateHUD();
    }
  }

  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) {
      combo = 0;
      updateHUD();
    }
  }

  if (hitmarkerTimer > 0) {
    hitmarkerTimer -= dt;
    if (hitmarkerTimer <= 0) hitmarkerEl.classList.add("hidden");
  }

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.classList.add("hidden");
  }

  if (damageFlashTimer > 0) {
    damageFlashTimer -= dt;
    damageVignetteEl.style.opacity = String(Math.max(0, damageFlashTimer / 0.3));
  } else {
    damageVignetteEl.style.opacity = "0";
  }

  if (muzzleTimer > 0) {
    muzzleTimer -= dt;
    const t = Math.max(0, muzzleTimer / 0.055);
    muzzleFlashMat.opacity = t * 0.92;
    muzzleFlash.scale.setScalar(0.75 + t * 0.85);
    muzzleFlash.rotation.z += dt * 36;
    muzzlePointLight.intensity = t * 3.8;
    muzzleVignetteEl.style.opacity = String(t * 0.38);
  } else {
    muzzleFlashMat.opacity = 0;
    muzzlePointLight.intensity = 0;
    muzzleVignetteEl.style.opacity = "0";
  }

  // Player movement
  forwardVec.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw));
  moveVec.set(0, 0, 0);

  const kb = settings.keybinds;
  if (keys.has(kb.forward) || keys.has("ArrowUp")) moveVec.add(forwardVec);
  if (keys.has(kb.backward) || keys.has("ArrowDown")) moveVec.sub(forwardVec);
  if (keys.has(kb.right) || keys.has("ArrowRight")) moveVec.add(rightVec);
  if (keys.has(kb.left) || keys.has("ArrowLeft")) moveVec.sub(rightVec);

  const isMoving = moveVec.lengthSq() > 0;
  const shiftDown = keys.has(kb.sprint) || (kb.sprint === "ShiftLeft" && keys.has("ShiftRight"));
  if (slideCooldown > 0) slideCooldown -= dt;

  if (isSliding) {
    slideTimer -= dt;
    const progress = Math.max(0, slideTimer / SLIDE_DURATION);
    const curSlideSpeed = CROUCH_SPEED + (SLIDE_SPEED - CROUCH_SPEED) * progress;
    playerPos.x += slideDir.x * curSlideSpeed * dt;
    playerPos.z += slideDir.z * curSlideSpeed * dt;

    // Kick up crisp snow-spray puffs behind boots while power-sliding!
    slideDustTimer -= dt;
    if (slideDustTimer <= 0) {
      slideDustTimer = 0.045;
      const dustPos = new THREE.Vector3(
        playerPos.x - slideDir.x * 0.45,
        0.18,
        playerPos.z - slideDir.z * 0.45
      );
      spawnBurst(dustPos, 0xeaf2f8, 3, 2.8, 7);
    }

    if (slideTimer <= 0) {
      isSliding = false;
      slideCooldown = SLIDE_COOLDOWN;
    }
  } else {
    if (shiftDown && isMoving && (isCrouching || isProne)) {
      isCrouching = false;
      isProne = false;
    }
    const sprinting = shiftDown && isMoving && !isCrouching && !isProne;
    const speed = isProne ? PRONE_SPEED : isCrouching ? CROUCH_SPEED : sprinting ? SPRINT_SPEED : WALK_SPEED;
    if (isMoving) {
      moveVec.normalize().multiplyScalar(speed);
      playerPos.x += moveVec.x * dt;
      playerPos.z += moveVec.z * dt;
    }
  }
  const sprinting = !isSliding && !isProne && shiftDown && isMoving && !isCrouching;

  // Smooth crouch / slide / prone height
  const targetEyeHeight = isSliding
    ? SLIDE_EYE_HEIGHT
    : isProne
    ? PRONE_EYE_HEIGHT
    : isCrouching
    ? CROUCH_EYE_HEIGHT
    : PLAYER_EYE_HEIGHT;
  const prevEyeHeight = currentEyeHeight;
  currentEyeHeight += (targetEyeHeight - currentEyeHeight) * Math.min(1, dt * 15);

  // Gravity, jumping & climbable wooden ladders (inimaga)
  let feetY = playerPos.y - prevEyeHeight;
  let onLadder = false;
  for (const ld of ladders) {
    const ldDist = Math.hypot(playerPos.x - ld.x, playerPos.z - ld.z);
    if (ldDist <= ld.radius && feetY <= ld.maxY + 0.3) {
      const climbUp = keys.has(kb.forward) || keys.has("ArrowUp") || keys.has(kb.jump);
      const climbDown = keys.has(kb.backward) || keys.has("ArrowDown");
      if (climbUp) {
        onLadder = true;
        playerVel.y = 0;
        feetY = Math.min(ld.maxY, feetY + 6.4 * dt);
        break;
      } else if (climbDown && feetY > 0.05) {
        onLadder = true;
        playerVel.y = 0;
        feetY = Math.max(0, feetY - 5.2 * dt);
        break;
      }
    }
  }
  if (!onLadder) {
    playerVel.y -= GRAVITY * dt;
    feetY += playerVel.y * dt;
  }

  resolveHorizontalCollision(playerPos, PLAYER_RADIUS, feetY, currentEyeHeight);

  const inWaterNow = currentMap === "forest" && isInRiver(playerPos.x, playerPos.z);
  const onBridgeNow = currentMap === "forest" && isOnBridge(playerPos.x, playerPos.z);

  const floorY = getFloorHeightAt(playerPos.x, playerPos.z, playerPos.y - prevEyeHeight);
  const hillY = getHillHeightAt(playerPos.x, playerPos.z);
  const riverBedY = inWaterNow ? -0.52 : onBridgeNow ? 0.39 : 0;
  const groundTargetY = currentMap === "building"
    ? Math.max(getBuildingFloorY(playerPos.x, playerPos.z, playerPos.y - prevEyeHeight), floorY)
    : currentMap === "warehouse"
    ? Math.max(0, floorY)
    : inWaterNow ? riverBedY : Math.max(floorY, hillY, riverBedY);

  // Downstream river current sweeps player along +z when wading in water
  if (inWaterNow && feetY <= 0.12) {
    playerPos.z += RIVER_FLOW_SPEED * dt;
    playerPos.z = Math.min(PLAYABLE_LIMIT - PLAYER_RADIUS - 1.5, playerPos.z);
    if (!wasInRiver) {
      sound._noise(0.24, 0.18, 1200, "bandpass");
    }
    waterSplashTimer -= dt;
    if (waterSplashTimer <= 0) {
      waterSplashTimer = 0.09;
      spawnBurst(new THREE.Vector3(playerPos.x, 0.16, playerPos.z), 0xd8f3ff, 3, 3.0, 9);
    }
  }
  wasInRiver = inWaterNow && feetY <= 0.12;

  if (feetY <= groundTargetY) {
    feetY = groundTargetY;
    playerVel.y = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }
  playerPos.y = feetY + currentEyeHeight;

  // Drive realistic GLB character animations + visible Crouch / Slide / Prone poses!
  if (localGlbMixer && localGlbGroup) {
    if (isSliding) {
      // Real COD Warzone/MW power-slide: head tilts back (+X for -Z facing!), boots kick forward!
      setLocalGlbAnim("run");
      localGlbGroup.rotation.x += (0.82 - localGlbGroup.rotation.x) * Math.min(1, dt * 16);
      localGlbGroup.position.y += (0.28 - localGlbGroup.position.y) * Math.min(1, dt * 16);
      localGlbGroup.scale.y += (0.84 - localGlbGroup.scale.y) * Math.min(1, dt * 16);
    } else if (isProne) {
      setLocalGlbAnim("idle");
      localGlbGroup.rotation.x += (1.46 - localGlbGroup.rotation.x) * Math.min(1, dt * 12);
      localGlbGroup.position.y += (0.24 - localGlbGroup.position.y) * Math.min(1, dt * 12);
      localGlbGroup.scale.y += (1.0 - localGlbGroup.scale.y) * Math.min(1, dt * 12);
    } else if (isCrouching) {
      setLocalGlbAnim(isMoving ? "walk" : "idle");
      localGlbGroup.rotation.x += (0.16 - localGlbGroup.rotation.x) * Math.min(1, dt * 14);
      localGlbGroup.position.y += (0.0 - localGlbGroup.position.y) * Math.min(1, dt * 14);
      localGlbGroup.scale.y += (0.66 - localGlbGroup.scale.y) * Math.min(1, dt * 14);
    } else {
      if (sprinting && isMoving && localGlbActions.run) setLocalGlbAnim("run");
      else if (isMoving && localGlbActions.walk) setLocalGlbAnim("walk");
      else setLocalGlbAnim("idle");
      localGlbGroup.rotation.x += (0.0 - localGlbGroup.rotation.x) * Math.min(1, dt * 14);
      localGlbGroup.position.y += (0.0 - localGlbGroup.position.y) * Math.min(1, dt * 14);
      localGlbGroup.scale.y += (1.0 - localGlbGroup.scale.y) * Math.min(1, dt * 14);
    }
  }

  // Third-person ranger animations
  playerRig.position.set(playerPos.x, feetY, playerPos.z);
  playerRig.rotation.y = yaw;

  const crouchRatio = 1 - (currentEyeHeight - CROUCH_EYE_HEIGHT) / (PLAYER_EYE_HEIGHT - CROUCH_EYE_HEIGHT);
  torsoGroup.position.y = 0.82 - crouchRatio * 0.32;
  torsoGroup.rotation.x = crouchRatio * 0.22;
  playerAimPivot.rotation.x = pitch * 0.85;
  playerHeadGroup.rotation.x = pitch * 0.35;

  if (isSliding) {
    // COD tactical slide pose: lean back, one leg extended forward
    torsoGroup.position.y = 0.42;
    torsoGroup.rotation.x = -0.38;
    leftLegPivot.rotation.x = -1.25;
    rightLegPivot.rotation.x = 0.72;
  } else if (isProne) {
    // Lying flat on the ground (prone crawl pose)
    torsoGroup.position.y = 0.24;
    torsoGroup.rotation.x = -1.42;
    const crawl = isMoving ? Math.sin(performance.now() * 0.008) * 0.22 : 0;
    leftLegPivot.position.y = 0.22;
    rightLegPivot.position.y = 0.22;
    leftLegPivot.rotation.x = 1.48 + crawl;
    rightLegPivot.rotation.x = 1.48 - crawl;
    playerAimPivot.rotation.x = pitch * 0.35 + 1.32;
  } else if (isMoving && isGrounded) {
    leftLegPivot.position.y = 0.78;
    rightLegPivot.position.y = 0.78;
    walkBobTime += dt * (sprinting ? 14 : isCrouching ? 6.5 : 10);
    const swing = Math.sin(walkBobTime) * (sprinting ? 0.65 : isCrouching ? 0.35 : 0.48);
    leftLegPivot.rotation.x = swing;
    rightLegPivot.rotation.x = -swing;
    torsoGroup.position.y += Math.abs(Math.cos(walkBobTime)) * 0.035;
  } else if (!isGrounded) {
    leftLegPivot.position.y = 0.78;
    rightLegPivot.position.y = 0.78;
    leftLegPivot.rotation.x = 0.35;
    rightLegPivot.rotation.x = -0.25;
  } else {
    leftLegPivot.position.y = 0.78;
    rightLegPivot.position.y = 0.78;
    leftLegPivot.rotation.x *= 0.82;
    rightLegPivot.rotation.x *= 0.82;
  }

  if (!isSliding && !isProne && crouchRatio > 0.1) {
    leftLegPivot.rotation.x += crouchRatio * 0.4;
    rightLegPivot.rotation.x += crouchRatio * 0.24;
  }

  updateThirdPersonCamera();
  if (isSliding) {
    camera.rotation.z = 0.08;
  }

  // Smooth Right-Click zoom / Sniper-only scope overlay / Slide FOV kick
  const scoped = updateScopeState();
  const baseFov = isSliding ? 82 : 72;
  const targetFov = scoped ? WEAPONS.sniper.zoomFov : isAiming ? getActiveWeapon().zoomFov : baseFov;
  if (Math.abs(camera.fov - targetFov) > 0.1) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14);
    camera.updateProjectionMatrix();
  }

  // Rifle recoil & reload animation (TPS)
  recoilAmount = Math.max(0, recoilAmount - dt * 9.0);
  const reloadDip = isReloading ? Math.sin((reloadTimer / Math.max(0.2, getActiveWeapon().reloadTime)) * Math.PI) * 0.24 : 0;
  weaponGroup.position.set(gunBasePos.x, gunBasePos.y - reloadDip * 0.5, gunBasePos.z + recoilAmount * 0.09);
  weaponGroup.rotation.set(recoilAmount * 0.14 - reloadDip * 1.05, 0, 0);

  // Realistic First-Person hands & weapon viewmodel animation
  updateFpsViewmodel(dt);
  updateAiBots(dt);
  updateMinimap();
  if (tabHeld) updateScoreboard();

  // Update bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const prevPos = b.mesh.position.clone();
    b.mesh.position.addScaledVector(b.vel, dt);
    b.life -= dt;

    let hit = false;
    const seg = new THREE.Vector3().subVectors(b.mesh.position, prevPos);
    const probe = prevPos.clone();

    outer: if (!b.remote) {
      for (let s = 1; s <= 3; s++) {
        probe.copy(prevPos).addScaledVector(seg, s / 3);

        // Hit check against smart AI TDM bots!
        for (let bi = 0; bi < aiBots.length; bi++) {
          const bot = aiBots[bi];
          if (bot.dead || bot.team === myTeam) continue;
          const bx = bot.group.position.x;
          const by = bot.group.position.y;
          const bz = bot.group.position.z;
          const hDist = Math.hypot(probe.x - bx, probe.y - (by + 1.56), probe.z - bz);
          const bXZ = Math.hypot(probe.x - bx, probe.z - bz);
          if (hDist <= 0.34 || (bXZ <= 0.52 && probe.y >= by + 0.1 && probe.y <= by + 1.4)) {
            const isHead = hDist <= 0.34;
            const dmg = isHead ? (b.headDamage || 70) : (b.damage || 34);
            shotsHit += 1;
            bot.hp -= dmg;
            triggerHitmarker(isHead);
            sound.hit(isHead);
            spawnBurst(probe.clone(), 0xdc2626, isHead ? 7 : 4, 4.5);
            if (bot.hp <= 0) {
              bot.dead = true;
              bot.respawnTimer = 3.5;
              bot.deaths++;
              bot.group.rotation.x = -Math.PI / 2;
              kills++;
              score += isHead ? 200 : 120;
              if (myTeam === "red") redScore++;
              else blueScore++;
              addKillFeed(myName, bot.name, isHead);
              showToast(isHead ? "HEADSHOT KILL!" : "ENEMY ELIMINATED", isHead, 1.3);
              updateHUD();
            }
            hit = true;
            break outer;
          }
        }

        // PvP hit check against opposing team players in Co-op mode (skip dead players!)
        if (gameMode === "coop" && netMode !== "solo") {
          for (const rp of remotePlayers.values()) {
            if (rp.team === myTeam || rp.dead) continue; // No friendly fire & no hitting corpses
            const rx = rp.group.position.x;
            const ry = rp.group.position.y;
            const rz = rp.group.position.z;
            const hDist = Math.hypot(probe.x - rx, probe.y - (ry + 1.68), probe.z - rz);
            const bXZ = Math.hypot(probe.x - rx, probe.z - rz);
            if (hDist <= 0.34 || (bXZ <= 0.56 && probe.y >= ry + 0.1 && probe.y <= ry + 1.5)) {
              const isHead = hDist <= 0.34;
              const dmg = isHead ? (b.headDamage || 70) : (b.damage || 34);
              shotsHit += 1;
              triggerHitmarker(isHead);
              sound.hit(isHead);
              spawnBurst(probe.clone(), 0xdc2626, isHead ? 7 : 4, 4.5);
              broadcast({
                type: "pvpHit",
                targetId: rp.id,
                damage: dmg,
                attackerTeam: myTeam,
                attackerId: peer ? peer.id : "host",
                attackerName: myName,
                isHeadshot: isHead,
              });
              hit = true;
              break outer;
            }
          }
        }

        for (let j = animals.length - 1; j >= 0; j--) {
          const a = animals[j];
          const hc = getAnimalHeadCenter(a);
          if (Math.hypot(probe.x - hc.x, probe.y - hc.y, probe.z - hc.z) <= a.headRadius) {
            damageAnimal(j, b.headDamage || 70, true, probe.clone());
            hit = true;
            break outer;
          }
          const bodyXZ = Math.hypot(probe.x - a.root.position.x, probe.z - a.root.position.z);
          if (bodyXZ <= a.hitRadius && probe.y >= 0.08 && probe.y <= a.bodyHeight) {
            damageAnimal(j, b.damage || 34, false, probe.clone());
            hit = true;
            break outer;
          }
        }
      }
    }

    if (!hit && pointHitsObstacle(b.mesh.position)) {
      spawnBurst(prevPos, 0x9b8c74, 4, 3.8);
      hit = true;
    }

    if (hit || b.life <= 0) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }

  // Broadcast player state in co-op (~20Hz)
  if (netMode !== "solo") {
    netSendTimer += dt;
    if (netSendTimer >= 0.05) {
      netSendTimer = 0;
      broadcast({
        type: "playerState",
        id: peer ? peer.id : "host",
        name: myName,
        gender: myGender,
        team: myTeam,
        x: Number(playerPos.x.toFixed(2)),
        y: Number(feetY.toFixed(2)),
        z: Number(playerPos.z.toFixed(2)),
        yaw: Number(yaw.toFixed(3)),
        pitch: Number(pitch.toFixed(3)),
        crouch: isCrouching,
        moving: isMoving,
        sprinting,
        grounded: isGrounded,
        dead: isDead,
      });
    }
  }

  // Smoothly animate remote co-op rangers (including dramatic fall-down death pose!)
  for (const rp of remotePlayers.values()) {
    rp.group.position.lerp(rp.targetPos, Math.min(1, dt * 14));
    rp.group.rotation.y = rp.yaw;
    if (rp.dead) {
      rp.fallAngle = Math.min(Math.PI / 2, (rp.fallAngle || 0) + dt * 7.2);
      rp.group.rotation.x = -rp.fallAngle;
      rp.group.position.y = Math.max(rp.targetPos.y, 0) + 0.22 * (rp.fallAngle / (Math.PI / 2));
      if (rp.tag) rp.tag.visible = false;
      continue;
    }
    rp.fallAngle = 0;
    rp.group.rotation.x = 0;
    if (rp.tag) rp.tag.visible = gameMode !== "coop" || rp.team === myTeam;
    rp.aimPivot.rotation.x = rp.pitch * 0.85;
    rp.torsoGroup.position.y = rp.crouch ? 0.5 : 0.82;
    rp.torsoGroup.rotation.x = rp.crouch ? 0.2 : 0;
    if (rp.moving && rp.grounded) {
      rp.gait += dt * (rp.sprinting ? 14 : rp.crouch ? 6.5 : 10);
      const sw = Math.sin(rp.gait) * (rp.sprinting ? 0.65 : 0.45);
      rp.leftLeg.rotation.x = sw;
      rp.rightLeg.rotation.x = -sw;
    } else {
      rp.leftLeg.rotation.x *= 0.82;
      rp.rightLeg.rotation.x *= 0.82;
    }
  }

  // Update wild animals (Host & Solo run AI; Client interpolates host snapshot)
  if (netMode === "client") {
    for (const a of animals) {
      if (a.targetX !== undefined) {
        a.root.position.x += (a.targetX - a.root.position.x) * Math.min(1, dt * 12);
        a.root.position.z += (a.targetZ - a.root.position.z) * Math.min(1, dt * 12);
        a.root.rotation.y = a.targetRot;
      }
      a.gaitPhase += dt * (a.speed * 2.0);
      const swing = Math.sin(a.gaitPhase) * 0.55;
      a.legs[0].rotation.x = swing;
      a.legs[3].rotation.x = swing;
      a.legs[1].rotation.x = -swing;
      a.legs[2].rotation.x = -swing;
      a.bodyGroup.position.y = Math.abs(Math.sin(a.gaitPhase)) * 0.08;
      if (a.hpBg.visible) {
        const ratio = Math.max(0.01, a.hp / a.maxHp);
        a.hpFill.scale.x = ratio;
        a.hpFill.position.x = -(1 - ratio) * 0.44;
        a.hpBg.lookAt(camera.position);
        a.hpFill.lookAt(camera.position);
      }
      const d = Math.hypot(playerPos.x - a.root.position.x, playerPos.z - a.root.position.z);
      if (a.attackCooldown > 0) a.attackCooldown -= dt;
      if (d < (a.species === "bear" ? 2.25 : 1.75) && a.attackCooldown <= 0) {
        a.attackCooldown = a.species === "bear" ? 1.15 : 0.9;
        damagePlayer(a.species === "bear" ? 18 : a.species === "boar" ? 13 : 10);
      }
    }
    return;
  }

  for (let i = 0; i < animals.length; i++) {
    const a = animals[i];
    // Hunt nearest ranger (local host or connected co-op friends)
    let targetX = playerPos.x;
    let targetZ = playerPos.z;
    let dist = Math.hypot(playerPos.x - a.root.position.x, playerPos.z - a.root.position.z);
    for (const rp of remotePlayers.values()) {
      const rd = Math.hypot(rp.group.position.x - a.root.position.x, rp.group.position.z - a.root.position.z);
      if (rd < dist) {
        dist = rd;
        targetX = rp.group.position.x;
        targetZ = rp.group.position.z;
      }
    }
    const toPlayer = new THREE.Vector3(targetX - a.root.position.x, 0, targetZ - a.root.position.z);
    if (dist > 0.001) toPlayer.divideScalar(dist);

    a.root.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);

    // Flank/strafe slightly while hunting the player
    a.strafeTimer -= dt;
    if (a.strafeTimer <= 0) {
      a.strafeDir *= -1;
      a.strafeTimer = 1.4 + Math.random() * 2.2;
    }
    const strafe = new THREE.Vector3(-toPlayer.z * a.strafeDir, 0, toPlayer.x * a.strafeDir);
    const desired = new THREE.Vector3();
    desired.addScaledVector(toPlayer, dist > 5 ? 0.9 : 1.0);
    if (dist > 6) desired.addScaledVector(strafe, a.species === "wolf" ? 0.45 : 0.22);

    if (desired.lengthSq() > 0.001) {
      desired.normalize().multiplyScalar(a.speed);
      a.root.position.x += desired.x * dt;
      a.root.position.z += desired.z * dt;
    }

    // Soft separation between animals
    for (let j = 0; j < animals.length; j++) {
      if (i === j) continue;
      const o = animals[j];
      const dx = a.root.position.x - o.root.position.x;
      const dz = a.root.position.z - o.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > 0.0001 && dSq < 3.6) {
        const d = Math.sqrt(dSq);
        const push = (1.9 - d) * dt * 2.8;
        a.root.position.x += (dx / d) * push;
        a.root.position.z += (dz / d) * push;
      }
    }

    resolveHorizontalCollision(a.root.position, a.radius, 0, a.bodyHeight);

  // Smoothly match hill, bridge, or river sink elevation under animal
  const animalInWater = isInRiver(a.root.position.x, a.root.position.z);
  const animalOnBridge = isOnBridge(a.root.position.x, a.root.position.z);
  if (animalInWater) {
    a.root.position.y = -0.36;
    a.root.position.z += (RIVER_FLOW_SPEED * 0.88) * dt;
    a.root.position.z = Math.min(ARENA_HALF - a.radius - 0.4, a.root.position.z);
    if (Math.random() < dt * 7) {
      spawnBurst(new THREE.Vector3(a.root.position.x, 0.15, a.root.position.z), 0xd8f3ff, 2, 2.4, 8);
    }
  } else if (animalOnBridge) {
    a.root.position.y = 0.39;
  } else {
    a.root.position.y = getHillHeightAt(a.root.position.x, a.root.position.z);
  }

  // Natural 4-leg running gait animation
    a.gaitPhase += dt * (a.speed * 2.1);
    const swing = Math.sin(a.gaitPhase) * 0.58;
    a.legs[0].rotation.x = swing;
    a.legs[3].rotation.x = swing;
    a.legs[1].rotation.x = -swing;
    a.legs[2].rotation.x = -swing;
    a.bodyGroup.position.y = Math.abs(Math.sin(a.gaitPhase)) * 0.08;
    a.headGroup.rotation.x = Math.sin(a.gaitPhase * 2) * 0.08;
    if (a.species !== "bear") a.tail.rotation.z = Math.sin(a.gaitPhase * 1.4) * 0.25;

    // Hit flash
    if (a.flashTimer > 0) {
      a.flashTimer -= dt;
      a.furMat.emissive.setHex(0x6b3a2e);
      a.furMat.emissiveIntensity = 0.65;
    } else {
      a.furMat.emissive.setHex(0x000000);
      a.furMat.emissiveIntensity = 0;
    }

    // Floating HP bar faces camera
    if (a.hpBg.visible) {
      const ratio = Math.max(0.01, a.hp / a.maxHp);
      a.hpFill.scale.x = ratio;
      a.hpFill.position.x = -(1 - ratio) * 0.44;
      a.hpFill.material.color.setHex(ratio > 0.55 ? 0x22c55e : ratio > 0.28 ? 0xf59e0b : 0xdc2626);
      a.hpBg.lookAt(camera.position);
      a.hpFill.lookAt(camera.position);
    }

    // Melee charge / bite damage (checks local player distance)
    const localDist = Math.hypot(playerPos.x - a.root.position.x, playerPos.z - a.root.position.z);
    if (a.attackCooldown > 0) a.attackCooldown -= dt;
    const biteDist = a.species === "bear" ? 2.25 : 1.75;
    if (localDist < biteDist && a.attackCooldown <= 0) {
      a.attackCooldown = a.species === "bear" ? 1.15 : 0.9;
      damagePlayer(a.species === "bear" ? 18 : a.species === "boar" ? 13 : 10);
    }
  }

  // Host broadcasts animal positions (~15Hz)
  if (netMode === "host") {
    animalSyncTimer += dt;
    if (animalSyncTimer >= 0.066) {
      animalSyncTimer = 0;
      broadcast({
        type: "animals",
        list: animals.map((a) => ({
          id: a.id,
          species: a.species,
          x: Number(a.root.position.x.toFixed(2)),
          z: Number(a.root.position.z.toFixed(2)),
          rot: Number(a.root.rotation.y.toFixed(2)),
          hp: Math.round(a.hp),
          maxHp: a.maxHp,
          speed: a.speed,
        })),
      });
    }
  }
}

function updateVFX(dt) {
  // Flowing river water animation (dual-layer parallax downstream current)
  const tNow = performance.now() * 0.009;
  waterTex.offset.y -= dt * 0.58;
  waterTex.offset.x = Math.sin(tNow * 0.35) * 0.03;
  waterFoamTex.offset.y -= dt * 0.96;
  waterFoamTex.offset.x = Math.cos(tNow * 0.48) * 0.04;

  // Flickering campfire flame & warm light
  for (let i = 0; i < campfireFlames.length; i++) {
    const f = campfireFlames[i];
    f.scale.y = 0.85 + Math.sin(tNow * (1.2 + i * 0.3) + i) * 0.18;
    f.rotation.y += dt * (1.5 + i);
  }
  if (campfireLight) {
    campfireLight.intensity = 6.0 + Math.sin(tNow * 1.8) * 1.1;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.vel.y -= pt.gravity * dt;
    pt.mesh.position.addScaledVector(pt.vel, dt);
    pt.life -= dt;
    pt.mesh.scale.setScalar(Math.max(0.01, pt.life / pt.maxLife));
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
      particles.splice(i, 1);
    }
  }

  // Update Gloo Wall ghost preview & melt expired walls (18s lifetime)
  if (holdingGlooWall && state === "playing" && !isDead) {
    const ghost = ensureGlooGhostMesh();
    const gf = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const gx = playerPos.x + gf.x * 3.4;
    const gz = playerPos.z + gf.z * 3.4;
    const gy = Math.max(0, getHillHeightAt(gx, gz));
    ghost.position.set(gx, gy + 1.25, gz);
    ghost.rotation.y = yaw;
    ghost.visible = true;
  } else if (glooGhostMesh) {
    glooGhostMesh.visible = false;
  }
  for (let i = activeGlooWalls.length - 1; i >= 0; i--) {
    const gw = activeGlooWalls[i];
    gw.life -= dt;
    if (gw.life <= 0) {
      scene.remove(gw.mesh);
      const oi = obstacles.indexOf(gw.collider);
      if (oi !== -1) obstacles.splice(oi, 1);
      activeGlooWalls.splice(i, 1);
    }
  }

  // Update thrown frag grenades (arc physics, bounce, blinking fuse & explosion!)
  for (let i = activeGrenades.length - 1; i >= 0; i--) {
    const gr = activeGrenades[i];
    gr.fuse -= dt;
    gr.vel.y -= GRAVITY * 0.85 * dt;
    const prev = gr.mesh.position.clone();
    gr.mesh.position.addScaledVector(gr.vel, dt);
    gr.mesh.rotation.x += dt * 7;
    gr.mesh.rotation.z += dt * 5;

    // Ground & hill bounce
    const groundY = Math.max(0.16, getHillHeightAt(gr.mesh.position.x, gr.mesh.position.z) + 0.16);
    if (gr.mesh.position.y < groundY) {
      gr.mesh.position.y = groundY;
      gr.vel.y = Math.abs(gr.vel.y) * 0.42;
      gr.vel.x *= 0.68;
      gr.vel.z *= 0.68;
    } else if (pointHitsObstacle(gr.mesh.position)) {
      gr.mesh.position.copy(prev);
      gr.vel.x *= -0.45;
      gr.vel.z *= -0.45;
      gr.vel.y *= 0.5;
    }

    // Blink red LED faster near detonation
    const blinkFreq = gr.fuse < 0.7 ? 24 : 8;
    gr.led.visible = Math.sin(gr.fuse * blinkFreq) > 0;

    if (gr.fuse <= 0) {
      detonateGrenade(gr);
      scene.remove(gr.mesh);
      activeGrenades.splice(i, 1);
    }
  }

  // Update dropped guns (gentle spin + 20-second expiration + nearby [F] prompt)
  for (let i = droppedGuns.length - 1; i >= 0; i--) {
    const dg = droppedGuns[i];
    dg.life -= dt;
    dg.holder.rotation.y += dt * 1.4;
    if (dg.life <= 0) {
      scene.remove(dg.mesh);
      droppedGuns.splice(i, 1);
    }
  }
  if (state === "playing" && !isDead) {
    const near = findNearestDroppedGun();
    if (near) {
      const hint = `[${formatKeyCode(settings.keybinds.pickup)}] SWAP ${WEAPONS[near.weaponId].name}`;
      if (pickupHintShown !== hint || toastTimer <= 0.15) {
        pickupHintShown = hint;
        showToast(hint, false, 0.35);
      }
    } else {
      pickupHintShown = "";
    }
  }

  // Keep falling snow centered around the player / camera with gentle wind sway
  const posAttr = dustMotes.geometry.attributes.position;
  for (let i = 0; i < moteCount; i++) {
    let x = posAttr.getX(i) + Math.sin(tNow * 0.4 + i) * dt * 0.65;
    let y = posAttr.getY(i) - snowSpeeds[i] * dt;
    let z = posAttr.getZ(i) + Math.cos(tNow * 0.3 + i) * dt * 0.35;
    if (y < 0.2) {
      y = 26 + Math.random() * 6;
      x = camera.position.x + (Math.random() - 0.5) * 140;
      z = camera.position.z + (Math.random() - 0.5) * 140;
    }
    posAttr.setXYZ(i, x, y, z);
  }
  posAttr.needsUpdate = true;
}

// =============================================================================
// DEDICATED 3D STUDIO LOBBY STAGE (isolated from map — zero map clutter!)
// =============================================================================
const LOBBY_ORIGIN = new THREE.Vector3(0, 400, 0);
const lobbyStage = new THREE.Group();
lobbyStage.position.copy(LOBBY_ORIGIN);
scene.add(lobbyStage);

// Hide dark cyclorama wall so the live snowy Christmas valley cinematic flyover shines behind the character!
const studioWall = new THREE.Group();
lobbyStage.add(studioWall);

// Sleek circular glowing character pedestal
const pedestalBase = new THREE.Mesh(
  new THREE.CylinderGeometry(1.55, 1.85, 0.24, 48),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 })
);
pedestalBase.position.y = -0.12;
pedestalBase.receiveShadow = true;
lobbyStage.add(pedestalBase);

const pedestalRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.56, 0.035, 12, 64),
  new THREE.MeshBasicMaterial({ color: 0x86efac })
);
pedestalRing.rotation.x = Math.PI / 2;
pedestalRing.position.y = 0.0;
lobbyStage.add(pedestalRing);

const pedestalOuterRing = new THREE.Mesh(
  new THREE.RingGeometry(1.9, 2.02, 64),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
);
pedestalOuterRing.rotation.x = -Math.PI / 2;
pedestalOuterRing.position.y = -0.22;
lobbyStage.add(pedestalOuterRing);

// Studio 3-point lighting (warm key + cool rim + soft fill)
const lobbyKeyLight = new THREE.PointLight(0xfff4e0, 12, 16, 1.5);
lobbyKeyLight.position.set(2.8, 3.2, 3.5);
lobbyStage.add(lobbyKeyLight);

const lobbyRimLight = new THREE.PointLight(0x60a5fa, 9, 14, 1.5);
lobbyRimLight.position.set(-2.6, 2.6, -2.5);
lobbyStage.add(lobbyRimLight);

const lobbyFillLight = new THREE.PointLight(0x86efac, 4.5, 12, 1.6);
lobbyFillLight.position.set(0, 1.2, 3.2);
lobbyStage.add(lobbyFillLight);

let lobbyCharYaw = Math.PI + 0.18;
let lobbyDragging = false;
let lobbyLastX = 0;

document.addEventListener("pointerdown", (e) => {
  if (state === "menu" && !e.target.closest(".panel") && !e.target.closest("#intro-screen")) {
    lobbyDragging = true;
    lobbyLastX = e.clientX;
  }
});
document.addEventListener("pointermove", (e) => {
  if (state === "menu" && lobbyDragging) {
    const dx = e.clientX - lobbyLastX;
    lobbyLastX = e.clientX;
    lobbyCharYaw += dx * 0.014;
  }
});
document.addEventListener("pointerup", () => {
  lobbyDragging = false;
});

const winterFog = scene.fog;
const lobbyFog = new THREE.FogExp2(0xc4d8d8, 0.0175);
const winterBg = scene.background;
const studioBg = new THREE.Color(0x0d141d);

let menuAngle = 0;
function updateBackdropCamera(dt) {
  menuAngle += dt * 0.45;
  // Gentle flowing wave on every ninja's black headband tails
  for (let i = 0; i < ninjaHeadbandTails.length; i++) {
    const t = menuAngle * 6.5 + i * 1.3;
    ninjaHeadbandTails[i].rotation.y = Math.sin(t) * 0.14;
    ninjaHeadbandTails[i].rotation.x = Math.cos(t * 0.8) * 0.08;
  }
  if (state === "menu") {
    if (localGlbMixer && localGlbActions.idle) setLocalGlbAnim("idle");
    if (localGlbGroup) {
      localGlbGroup.rotation.x = 0;
      localGlbGroup.position.y = 0;
      localGlbGroup.scale.y = 1.0;
    }
    // Cinematic live video-like flyover across the snowy Christmas valley with dreamy soft depth-of-field fog behind your sharp character!
    applyTimeOfDay(roomHour);
    lobbyFog.color.copy(scene.fog.color);
    scene.fog = lobbyFog;
    lobbyStage.visible = false;
    dustMotes.visible = true;

    // Gentle sweeping cinematic camera orbit around the scenic valley
    const orbit = menuAngle * 0.14;
    const camX = Math.sin(orbit) * 34;
    const camY = 12.2 + Math.sin(menuAngle * 0.22) * 1.4;
    const camZ = Math.cos(orbit) * 34;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 3.2, 0);
    camera.updateMatrixWorld();

    // Place glowing pedestal + character smoothly in camera-space on the LEFT foreground!
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

    const stagePos = camera.position
      .clone()
      .addScaledVector(forward, 3.15)
      .addScaledVector(right, -0.98)
      .addScaledVector(up, -0.92);

    lobbyStage.position.copy(stagePos);
    lobbyStage.quaternion.copy(camera.quaternion);
    // Keep pedestal horizontal relative to ground
    lobbyStage.rotation.x = 0;
    lobbyStage.rotation.z = 0;

    if (!lobbyDragging) {
      // Gently face toward the player with a subtle calm hero sway (can still drag 360°!)
      const targetYaw = Math.PI + Math.sin(menuAngle * 0.65) * 0.25;
      lobbyCharYaw += (targetYaw - lobbyCharYaw) * Math.min(1, dt * 1.5);
    }
    playerRig.visible = false;
    playerRig.position.copy(stagePos);
    playerRig.rotation.set(0, lobbyCharYaw, 0);

    // Subtle calm idle breathing
    torsoGroup.position.y = 0.82 + Math.sin(menuAngle * 2.2) * 0.014;
    torsoGroup.rotation.x = 0;
    leftLegPivot.position.y = 0.78;
    rightLegPivot.position.y = 0.78;
    leftLegPivot.rotation.x = 0;
    rightLegPivot.rotation.x = 0;
    playerAimPivot.rotation.x = 0.06;
    playerHeadGroup.rotation.x = -0.02;
    return;
  }

  // Restore full snowy Christmas world outside the lobby
  scene.background = winterBg;
  scene.fog = winterFog;
  lobbyStage.visible = false;
  dustMotes.visible = true;

  // Game-over scenic orbit across the snowy valley
  camera.position.set(Math.sin(menuAngle * 0.16) * 44, 15.5, Math.cos(menuAngle * 0.16) * 44);
  camera.lookAt(4, 2.2, 0);
}

// =============================================================================
// MAIN LOOP
// =============================================================================
let lastTime = performance.now();

function updateMultiplayerWhilePaused(dt) {
  // Keep match timer ticking so friends are NEVER frozen when Host presses ESC!
  if (matchDuration > 0) {
    matchTimeLeft = Math.max(0, matchTimeLeft - dt);
    matchTimerEl.textContent = formatClock(matchTimeLeft);
    if (matchTimeLeft <= 0) {
      triggerGameOver();
      return;
    }
  }

  // Keep bullets flying visibly
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.mesh.position.addScaledVector(b.vel, dt);
    b.life -= dt;
    if (b.life <= 0 || pointHitsObstacle(b.mesh.position)) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }

  // Keep animating remote players smoothly
  for (const rp of remotePlayers.values()) {
    rp.group.position.lerp(rp.targetPos, Math.min(1, dt * 14));
    rp.group.rotation.y = rp.yaw;
    if (rp.dead) {
      rp.fallAngle = Math.min(Math.PI / 2, (rp.fallAngle || 0) + dt * 7.2);
      rp.group.rotation.x = -rp.fallAngle;
      rp.group.position.y = Math.max(rp.targetPos.y, 0) + 0.22 * (rp.fallAngle / (Math.PI / 2));
      if (rp.tag) rp.tag.visible = false;
    } else {
      rp.fallAngle = 0;
      rp.group.rotation.x = 0;
      if (rp.tag) rp.tag.visible = gameMode !== "coop" || rp.team === myTeam;
      rp.aimPivot.rotation.x = rp.pitch * 0.85;
      if (rp.moving && rp.grounded) {
        rp.gait += dt * (rp.sprinting ? 14 : rp.crouch ? 6.5 : 10);
        const sw = Math.sin(rp.gait) * (rp.sprinting ? 0.65 : 0.45);
        rp.leftLeg.rotation.x = sw;
        rp.rightLeg.rotation.x = -sw;
      } else {
        rp.leftLeg.rotation.x *= 0.82;
        rp.rightLeg.rotation.x *= 0.82;
      }
    }
  }

  // Keep Story Co-op animals moving & synced if Host is paused!
  if (netMode === "host" && gameMode !== "coop") {
    for (let i = 0; i < animals.length; i++) {
      const a = animals[i];
      let targetX = playerPos.x;
      let targetZ = playerPos.z;
      let dist = Math.hypot(playerPos.x - a.root.position.x, playerPos.z - a.root.position.z);
      for (const rp of remotePlayers.values()) {
        const rd = Math.hypot(rp.group.position.x - a.root.position.x, rp.group.position.z - a.root.position.z);
        if (rd < dist) {
          dist = rd;
          targetX = rp.group.position.x;
          targetZ = rp.group.position.z;
        }
      }
      const dir = new THREE.Vector3(targetX - a.root.position.x, 0, targetZ - a.root.position.z);
      if (dist > 0.001) {
        dir.divideScalar(dist);
        a.root.rotation.y = Math.atan2(dir.x, dir.z);
        a.root.position.x += dir.x * a.speed * dt;
        a.root.position.z += dir.z * a.speed * dt;
      }
      resolveHorizontalCollision(a.root.position, a.radius, 0, a.bodyHeight);
      a.root.position.y = isInRiver(a.root.position.x, a.root.position.z)
        ? -0.36
        : isOnBridge(a.root.position.x, a.root.position.z)
        ? 0.39
        : getHillHeightAt(a.root.position.x, a.root.position.z);
    }

    animalSyncTimer += dt;
    if (animalSyncTimer >= 0.066) {
      animalSyncTimer = 0;
      broadcast({
        type: "animals",
        list: animals.map((a) => ({
          id: a.id,
          species: a.species,
          x: Number(a.root.position.x.toFixed(2)),
          z: Number(a.root.position.z.toFixed(2)),
          rot: Number(a.root.rotation.y.toFixed(2)),
          hp: Math.round(a.hp),
          maxHp: a.maxHp,
          speed: a.speed,
        })),
      });
    }
  }
}

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state === "playing") updatePlaying(dt);
  else if (state === "paused" && netMode !== "solo") updateMultiplayerWhilePaused(dt);
  else if (state === "menu" || state === "gameover") updateBackdropCamera(dt);

  if (localGlbMixer) localGlbMixer.update(dt);
  updateVFX(dt);
  composer.render();
}

// Populate ambient animals for the menu scene
playerRig.position.set(0, 0, 14);
for (let i = 0; i < 4; i++) spawnAnimal();
requestAnimationFrame(animate);

// Cinematic load intro animation (smooth bar -> fade-out, click anywhere to skip)
const introScreenEl = document.getElementById("intro-screen");
const introBarFillEl = document.getElementById("intro-bar-fill");
if (introScreenEl) {
  let introDone = false;
  const finishIntro = () => {
    if (introDone) return;
    introDone = true;
    if (introBarFillEl) introBarFillEl.style.width = "100%";
    introScreenEl.classList.add("fade-out");
    setTimeout(() => introScreenEl.classList.add("hidden"), 700);
  };

  introScreenEl.addEventListener("click", finishIntro);
  if (introBarFillEl) {
    requestAnimationFrame(() => { introBarFillEl.style.width = "38%"; });
    setTimeout(() => { if (!introDone) introBarFillEl.style.width = "74%"; }, 650);
    setTimeout(() => { if (!introDone) introBarFillEl.style.width = "100%"; }, 1450);
  }
  setTimeout(finishIntro, 2100);
}


// =============================================================================
// FULL MOBILE / TOUCH CONTROLS ENGINE (Auto-shown on touch devices!)
// =============================================================================
const isTouchDevice =
  window.matchMedia("(pointer: coarse)").matches ||
  "ontouchstart" in window ||
  navigator.maxTouchPoints > 0;

const mobileControlsEl = document.getElementById("mobile-controls");
const touchLookZoneEl = document.getElementById("touch-look-zone");
const joyZoneEl = document.getElementById("joy-zone");
const joyKnobEl = document.getElementById("joy-knob");
const mobPauseBtn = document.getElementById("mob-pause-btn");
const mobFireBtn = document.getElementById("mob-fire-btn");
const mobAdsBtn = document.getElementById("mob-ads-btn");
const mobReloadBtn = document.getElementById("mob-reload-btn");
const mobJumpBtn = document.getElementById("mob-jump-btn");
const mobCrouchBtn = document.getElementById("mob-crouch-btn");
const mobSwapBtn = document.getElementById("mob-swap-btn");
const mobHealBtn = document.getElementById("mob-heal-btn");
const mobNadeBtn = document.getElementById("mob-nade-btn");
const mobGlooBtn = document.getElementById("mob-gloo-btn");

function updateMobileControlsVisibility() {
  if (!mobileControlsEl) return;
  if (typeof isEditingHud !== "undefined" && isEditingHud) {
    mobileControlsEl.classList.remove("hidden");
    return;
  }
  const show = isTouchDevice && state === "playing" && !isDead;
  mobileControlsEl.classList.toggle("hidden", !show);
}

// Keep visibility synced cleanly inside the animation loop
setInterval(updateMobileControlsVisibility, 120);

if (mobileControlsEl && isTouchDevice) {
  // Helper: trigger a virtual key press through the game's existing keydown/keyup logic
  const fireKey = (code, type = "keydown") => {
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
  };

  // --- LEFT VIRTUAL MOVEMENT JOYSTICK (Multi-touch safe!) ---
  let joyTouchId = null;
  let joyOriginX = 0;
  let joyOriginY = 0;
  const joyMaxR = 44;

  const setJoyKeys = (nx, ny) => {
    const kb = settings.keybinds;
    const dead = 0.24;
    if (ny < -dead) keys.add(kb.forward); else keys.delete(kb.forward);
    if (ny > dead) keys.add(kb.back); else keys.delete(kb.back);
    if (nx < -dead) keys.add(kb.left); else keys.delete(kb.left);
    if (nx > dead) keys.add(kb.right); else keys.delete(kb.right);
    // Auto-sprint when pushed near outer rim!
    if (Math.hypot(nx, ny) > 0.82 && ny < -0.3) keys.add(kb.sprint);
    else keys.delete(kb.sprint);
  };

  const resetJoy = () => {
    joyTouchId = null;
    if (joyKnobEl) joyKnobEl.style.transform = "translate(0px, 0px)";
    setJoyKeys(0, 0);
  };

  if (joyZoneEl) {
    joyZoneEl.addEventListener("touchstart", (e) => {
      e.preventDefault();
      sound.unlock();
      if (joyTouchId !== null) return;
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      const rect = joyZoneEl.getBoundingClientRect();
      joyOriginX = rect.left + rect.width / 2;
      joyOriginY = rect.top + rect.height / 2;
    }, { passive: false });

    joyZoneEl.addEventListener("touchmove", (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier !== joyTouchId) continue;
        let dx = t.clientX - joyOriginX;
        let dy = t.clientY - joyOriginY;
        const dist = Math.hypot(dx, dy);
        if (dist > joyMaxR) {
          dx = (dx / dist) * joyMaxR;
          dy = (dy / dist) * joyMaxR;
        }
        if (joyKnobEl) joyKnobEl.style.transform = `translate(${dx}px, ${dy}px)`;
        setJoyKeys(dx / joyMaxR, dy / joyMaxR);
      }
    }, { passive: false });

    joyZoneEl.addEventListener("touchend", (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) resetJoy();
      }
    });
    joyZoneEl.addEventListener("touchcancel", resetJoy);
  }

  // --- RIGHT FREE-LOOK TOUCH AIM PAD (Multi-touch safe!) ---
  let lookTouchId = null;
  let lookLastX = 0;
  let lookLastY = 0;
  const touchSens = 0.0046;

  if (touchLookZoneEl) {
    touchLookZoneEl.addEventListener("touchstart", (e) => {
      e.preventDefault();
      sound.unlock();
      if (lookTouchId !== null) return;
      const t = e.changedTouches[0];
      lookTouchId = t.identifier;
      lookLastX = t.clientX;
      lookLastY = t.clientY;
    }, { passive: false });

    touchLookZoneEl.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (state !== "playing") return;
      for (const t of e.changedTouches) {
        if (t.identifier !== lookTouchId) continue;
        const dx = t.clientX - lookLastX;
        const dy = t.clientY - lookLastY;
        lookLastX = t.clientX;
        lookLastY = t.clientY;
        const sens = isAiming && getActiveWeapon().id === "sniper" ? touchSens * 0.42 : touchSens;
        yaw -= dx * sens;
        pitch = Math.max(-1.42, Math.min(1.42, pitch - dy * sens));
      }
    }, { passive: false });

    touchLookZoneEl.addEventListener("touchend", (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === lookTouchId) lookTouchId = null;
      }
    });
    touchLookZoneEl.addEventListener("touchcancel", () => { lookTouchId = null; });
  }

  // --- FIRE BUTTON (Press & hold for full-auto + supports firing grenades/gloo!) ---
  if (mobFireBtn) {
    mobFireBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      sound.unlock();
      if (holdingGrenade) {
        throwGrenade();
      } else if (holdingGlooWall) {
        placeGlooWall();
      } else {
        isMouseDown = true;
        shoot();
      }
      mobFireBtn.classList.add("active");
    }, { passive: false });
    const stopFire = (e) => {
      e.preventDefault();
      isMouseDown = false;
      mobFireBtn.classList.remove("active");
    };
    mobFireBtn.addEventListener("touchend", stopFire, { passive: false });
    mobFireBtn.addEventListener("touchcancel", stopFire);
  }

  // --- ADS / SCOPE TOGGLE ---
  if (mobAdsBtn) {
    mobAdsBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      isAiming = !isAiming;
      mobAdsBtn.classList.toggle("active", isAiming);
      updateScopeState();
    }, { passive: false });
  }

  // --- RELOAD ---
  if (mobReloadBtn) {
    mobReloadBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      startReload();
    }, { passive: false });
  }

  // --- JUMP ---
  if (mobJumpBtn) {
    mobJumpBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey(settings.keybinds.jump, "keydown");
    }, { passive: false });
    mobJumpBtn.addEventListener("touchend", () => fireKey(settings.keybinds.jump, "keyup"));
  }

  // --- CROUCH / SLIDE ---
  if (mobCrouchBtn) {
    mobCrouchBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey(settings.keybinds.crouch, "keydown");
    }, { passive: false });
    mobCrouchBtn.addEventListener("touchend", () => fireKey(settings.keybinds.crouch, "keyup"));
  }

  // --- WEAPON SWAP (1 <-> 2) ---
  if (mobSwapBtn) {
    mobSwapBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      selectWeaponSlot(activeSlot === 0 ? 1 : 0);
    }, { passive: false });
  }

  // --- UTILITY BUTTONS (MEDKIT / GRENADE / GLOO WALL / PAUSE) ---
  if (mobHealBtn) {
    mobHealBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey(settings.keybinds.heal, "keydown");
    }, { passive: false });
  }
  if (mobNadeBtn) {
    mobNadeBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey(settings.keybinds.grenade, "keydown");
    }, { passive: false });
  }
  if (mobGlooBtn) {
    mobGlooBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey(settings.keybinds.gloo, "keydown");
    }, { passive: false });
  }
  if (mobPauseBtn) {
    mobPauseBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireKey("Escape", "keydown");
    }, { passive: false });
  }
}


// =============================================================================
// CUSTOM HUD DRAG-AND-DROP EDITOR (Works with BOTH Mouse & Touch!)
// =============================================================================
const CUSTOM_HUD_KEY = "wildwood_custom_hud_v1";
const editHudBtn = document.getElementById("edit-hud-btn");
const hudEditorBarEl = document.getElementById("hud-editor-bar");
const hudSaveBtn = document.getElementById("hud-save-btn");
const hudResetBtn = document.getElementById("hud-reset-btn");

const HUD_DRAGGABLE_IDS = [
  "joy-zone",
  "mob-fire-btn",
  "mob-ads-btn",
  "mob-reload-btn",
  "mob-jump-btn",
  "mob-crouch-btn",
  "mob-swap-btn",
  "mob-heal-btn",
  "mob-nade-btn",
  "mob-gloo-btn",
  "mob-pause-btn",
  "minimap",
];
let isEditingHud = false;
let hudLayout = {};

function loadHudLayout() {
  try {
    const raw = localStorage.getItem(CUSTOM_HUD_KEY);
    hudLayout = raw ? JSON.parse(raw) : {};
  } catch {
    hudLayout = {};
  }
  applyHudLayout();
}

function applyHudLayout() {
  for (const id of HUD_DRAGGABLE_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const saved = hudLayout[id];
    if (saved && typeof saved.left === "number" && typeof saved.top === "number") {
      el.style.left = `${saved.left}px`;
      el.style.top = `${saved.top}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
      el.style.transform = "none";
    } else {
      el.style.left = "";
      el.style.top = "";
      el.style.right = "";
      el.style.bottom = "";
      el.style.transform = "";
    }
  }
}

function saveHudLayout() {
  try {
    localStorage.setItem(CUSTOM_HUD_KEY, JSON.stringify(hudLayout));
  } catch {
    // ignore quota
  }
}

function enterHudEditor() {
  isEditingHud = true;
  document.body.classList.add("hud-editing");
  if (pauseScreenEl) pauseScreenEl.classList.add("hidden");
  if (hudEl) hudEl.classList.remove("hidden");
  if (mobileControlsEl) mobileControlsEl.classList.remove("hidden");
  if (hudEditorBarEl) hudEditorBarEl.classList.remove("hidden");
  for (const id of HUD_DRAGGABLE_IDS) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hud-draggable");
  }
}

function exitHudEditor(save = true) {
  isEditingHud = false;
  document.body.classList.remove("hud-editing");
  if (hudEditorBarEl) hudEditorBarEl.classList.add("hidden");
  for (const id of HUD_DRAGGABLE_IDS) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("hud-draggable");
  }
  if (save) {
    saveHudLayout();
    showToast("HUD LAYOUT SAVED!", false, 1.4);
  }
  if (state === "paused" && pauseScreenEl) {
    pauseScreenEl.classList.remove("hidden");
  }
  updateMobileControlsVisibility();
}

// Attach smooth pointer drag handlers to every customizable HUD item
for (const id of HUD_DRAGGABLE_IDS) {
  const el = document.getElementById(id);
  if (!el) continue;
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  el.addEventListener("pointerdown", (e) => {
    if (!isEditingHud) return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    try { el.setPointerCapture(e.pointerId); } catch {}
  });

  el.addEventListener("pointermove", (e) => {
    if (!dragging || !isEditingHud) return;
    e.preventDefault();
    const maxL = Math.max(0, window.innerWidth - el.offsetWidth);
    const maxT = Math.max(0, window.innerHeight - el.offsetHeight);
    const left = Math.max(0, Math.min(maxL, e.clientX - offsetX));
    const top = Math.max(0, Math.min(maxT, e.clientY - offsetY));
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.right = "auto";
    el.style.bottom = "auto";
    el.style.transform = "none";
    hudLayout[id] = { left: Math.round(left), top: Math.round(top) };
  });

  const endDrag = () => { dragging = false; };
  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
}

if (editHudBtn) editHudBtn.addEventListener("click", enterHudEditor);
if (hudSaveBtn) hudSaveBtn.addEventListener("click", () => exitHudEditor(true));
if (hudResetBtn) {
  hudResetBtn.addEventListener("click", () => {
    hudLayout = {};
    localStorage.removeItem(CUSTOM_HUD_KEY);
    applyHudLayout();
    showToast("HUD RESET TO DEFAULT", false, 1.3);
  });
}

loadHudLayout();
