/**
 * Abhinav Jha // Portfolio Main Controller
 * Orchestrates themes, 3D card tilt, crosshair cursor, skill inspector, and interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initAudioToggle();
  initHoloCardTilt();
  initCustomCursor();
  initMobileMenu();
  initHoverSounds();
});

/* =================================================================
   1. DUAL THEME TOGGLE (VALORANT PROTOCOL <-> FOOTBALL ARENA)
   ================================================================= */
function initThemeToggle() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  const themeLabel = document.getElementById('theme-label');
  const themeIcon = document.getElementById('theme-icon');
  const footerThemeStatus = document.getElementById('footer-theme-status');
  const cardThemeSubtitle = document.getElementById('card-theme-subtitle');
  const heroNameHighlight = document.querySelector('.highlight-surname');

  let currentTheme = 'valorant';

  themeBtn.addEventListener('click', () => {
    if (currentTheme === 'valorant') {
      currentTheme = 'football';
      document.body.classList.remove('theme-valorant');
      document.body.classList.add('theme-football');
      document.documentElement.setAttribute('data-theme', 'football');

      themeLabel.textContent = 'FOOTBALL';
      themeIcon.textContent = '⚽';
      if (footerThemeStatus) footerThemeStatus.textContent = 'THEME: FOOTBALL ARENA';
      if (cardThemeSubtitle) cardThemeSubtitle.textContent = 'PITCH STRIKER // OVR 94';
      
      showToast('⚽ ARENA ACTIVE: Pitch Mode Engaged', 'football');
      if (window.tacticalAudio) {
        window.tacticalAudio.playWhoosh();
        setTimeout(() => window.tacticalAudio.playWhistle(), 150);
      }
    } else {
      currentTheme = 'valorant';
      document.body.classList.remove('theme-football');
      document.body.classList.add('theme-valorant');
      document.documentElement.setAttribute('data-theme', 'valorant');

      themeLabel.textContent = 'VALORANT';
      themeIcon.textContent = '⚡';
      if (footerThemeStatus) footerThemeStatus.textContent = 'THEME: VALORANT PROTOCOL';
      if (cardThemeSubtitle) cardThemeSubtitle.textContent = 'TACTICAL AGENT // OVR 94';

      showToast('⚡ PROTOCOL ACTIVE: Valorant HUD Engaged', 'valorant');
      if (window.tacticalAudio) {
        window.tacticalAudio.playWhoosh();
        setTimeout(() => window.tacticalAudio.playHeadshot(), 150);
      }
    }
  });
}

/* =================================================================
   2. AUDIO SFX TOGGLE
   ================================================================= */
function initAudioToggle() {
  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioOnIcon = audioBtn.querySelector('.audio-on');
  const audioOffIcon = audioBtn.querySelector('.audio-off');
  const audioLabel = audioBtn.querySelector('.audio-label');

  audioBtn.addEventListener('click', () => {
    if (!window.tacticalAudio) return;
    const isEnabled = window.tacticalAudio.toggleSound();

    if (isEnabled) {
      audioOnIcon.style.display = 'block';
      audioOffIcon.style.display = 'none';
      audioLabel.textContent = 'SFX: ON';
      window.tacticalAudio.playBlip(900, 0.08);
      showToast('AUDIO SYSTEM: Enabled');
    } else {
      audioOnIcon.style.display = 'none';
      audioOffIcon.style.display = 'block';
      audioLabel.textContent = 'SFX: OFF';
      showToast('AUDIO SYSTEM: Muted');
    }
  });
}

/* =================================================================
   3. 3D HOLOGRAPHIC CARD TILT & GLARE EFFECT
   ================================================================= */
function initHoloCardTilt() {
  const container = document.getElementById('holo-card-container');
  const card = document.getElementById('holo-card');
  const glare = card ? card.querySelector('.holo-glare') : null;

  if (!container || !card) return;

  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -14;
    const rotateY = ((x - centerX) / centerX) * 14;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;

    if (glare) {
      glare.style.opacity = '1';
      glare.style.background = `radial-gradient(circle at ${(x / rect.width) * 100}% ${(y / rect.height) * 100}%, rgba(255, 255, 255, 0.22) 0%, transparent 60%)`;
    }
  });

  container.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    if (glare) glare.style.opacity = '0';
  });
}

/* =================================================================
   4. CUSTOM TACTICAL CROSSHAIR CURSOR
   ================================================================= */
function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  if (!cursor) return;

  // Only enable on desktop/fine pointers
  if (window.matchMedia('(pointer: fine)').matches) {
    cursor.style.display = 'block';

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    });

    window.addEventListener('mousedown', () => cursor.classList.add('clicking'));
    window.addEventListener('mouseup', () => cursor.classList.remove('clicking'));

    // Target interactive items
    const targets = document.querySelectorAll('a, button, input, textarea, select, .arsenal-card, .trophy-item, .cmd-chip');
    targets.forEach(t => {
      t.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      t.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  }
}

/* =================================================================
   5. UI SOUND HOOKS ON BUTTON HOVER
   ================================================================= */
function initHoverSounds() {
  const interactive = document.querySelectorAll('.hud-btn, .tactical-btn, .nav-link, .cmd-chip, .inspect-btn');
  interactive.forEach(el => {
    el.addEventListener('mouseenter', () => {
      if (window.tacticalAudio) {
        window.tacticalAudio.playBlip(920, 0.03);
      }
    });
  });
}

/* =================================================================
   6. MOBILE NAVIGATION DRAWER
   ================================================================= */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const hudNav = document.getElementById('hud-nav');
  if (!menuBtn || !hudNav) return;

  menuBtn.addEventListener('click', () => {
    hudNav.classList.toggle('open');
    if (window.tacticalAudio) window.tacticalAudio.playBlip(650, 0.05);
  });

  hudNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => hudNav.classList.remove('open'));
  });
}

/* =================================================================
   7. SKILL INSPECTOR SNIPPETS
   ================================================================= */
const SKILL_SNIPPETS = {
  python: `# ==========================================================
# ABHINAV JHA // TACTICAL PYTHON ALGORITHMIC ENGINE
# Newton School of Technology (Pune) - CS & AI Systems
# ==========================================================

import time
from typing import List, Dict

class CompetitorTelemetry:
    def __init__(self, agent_name: str, apex_rank: int):
        self.agent = agent_name
        self.apex_rank = apex_rank
        self.metrics: Dict[str, float] = {}

    def calculate_clutch_factor(self, reaction_ms: float, spatial_iq: float) -> float:
        """Computes high-stakes execution efficiency under pressure."""
        normalized_reaction = max(0.1, 200.0 / reaction_ms)
        clutch_score = (normalized_reaction * 0.6) + (spatial_iq * 0.4)
        return round(clutch_score, 2)

# Instantiate Abhinav's Profile
abhinav = CompetitorTelemetry("Abhinav Jha", apex_rank=2500)
clutch_rating = abhinav.calculate_clutch_factor(reaction_ms=165.0, spatial_iq=94.5)
print(f"[TACTICAL SYSTEM] Abhinav Clutch Rating: {clutch_rating} // STATUS: RADIANT")
`,

  cli: `# ==========================================================
# ABHINAV JHA // CLI & SHELL AUTOMATION PROTOCOL
# High-velocity Unix environment orchestration & pipelines
# ==========================================================

# 1. Audit active system performance and network latency
alias scout="ping -c 3 1.1.1.1 | awk -F '/' 'END {print \\"AVG PING: \\" \\$5 \\" ms\\"}'"

# 2. Automated Git commit & push pipeline with tactical tags
deploy_intel() {
    echo -e "\\033[1;32m[INITIATING REPO DEPLOYMENT]\\033[0m"
    git status -s
    git add .
    git commit -m "feat(tactical): $1 [NST-PUNE-AJ09]"
    git push origin main
    echo -e "\\033[1;36m[DEPLOYMENT SYNCHRONIZED]\\033[0m"
}

# 3. Filter high-priority match telemetry logs
cat match_history.log | grep -E "NATIONAL_TRIALS|DISTRICT_GOLD" | awk '{print $1, $4, $5}'
`,

  sql: `-- ==========================================================
-- ABHINAV JHA // RELATIONAL DATABASE ARCHITECTURE (SQL)
-- Scouting database: Football trials & Valorant leaderboard
-- ==========================================================

CREATE TABLE competitors (
    competitor_id INT PRIMARY KEY AUTO_INCREMENT,
    callsign VARCHAR(60) NOT NULL,
    institution VARCHAR(100) DEFAULT 'Newton School of Technology',
    valorant_peak_rank INT CHECK (valorant_peak_rank <= 2500),
    football_trials_selected BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Query elite multi-disciplinary athletes
SELECT 
    c.callsign,
    c.institution,
    c.valorant_peak_rank,
    t.tournament_name,
    t.finish_position
FROM competitors c
JOIN tournament_history t ON c.competitor_id = t.competitor_id
WHERE t.finish_position = '1st Place Gold'
   OR c.valorant_peak_rank <= 2500
ORDER BY t.event_date DESC;
`
};

function inspectSkill(skillKey) {
  const inspector = document.getElementById('skill-inspector');
  const title = document.getElementById('inspector-title');
  const codeContent = document.getElementById('inspector-code-content');

  if (!inspector || !SKILL_SNIPPETS[skillKey]) return;

  title.textContent = `TACTICAL SNIPPET // ${skillKey.toUpperCase()}`;
  codeContent.textContent = SKILL_SNIPPETS[skillKey];
  inspector.style.display = 'block';

  inspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  if (window.tacticalAudio) {
    window.tacticalAudio.playBlip(780, 0.08);
  }
}

function closeInspector() {
  const inspector = document.getElementById('skill-inspector');
  if (inspector) inspector.style.display = 'none';
}

window.inspectSkill = inspectSkill;
window.closeInspector = closeInspector;

/* =================================================================
   8. FORM TRANSMISSION & TOAST SYSTEM
   ================================================================= */
function handleFormSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('form-name').value;
  const email = document.getElementById('form-email').value;
  const directive = document.getElementById('form-subject').value;

  showToast(`[DISPATCH SENT] Thanks ${name}! Abhinav will respond to ${email}.`, 'success');

  if (window.tacticalAudio) {
    window.tacticalAudio.playHeadshot();
  }

  e.target.reset();
}

window.handleFormSubmit = handleFormSubmit;

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>⚡</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function copyToClipboard(text, btnElement) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btnElement.textContent;
    btnElement.textContent = 'COPIED!';
    showToast(`Copied ${text} to clipboard!`);
    if (window.tacticalAudio) window.tacticalAudio.playBlip(980, 0.05);
    setTimeout(() => { btnElement.textContent = original; }, 2000);
  }).catch(() => {
    showToast('Failed to copy', 'error');
  });
}

window.copyToClipboard = copyToClipboard;
