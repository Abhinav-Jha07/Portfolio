/**
 * Interactive Abhinav-SH Terminal
 * Provides responsive CLI experience with colored output, command history, and chip runners.
 */

(function() {
  const terminalInput = document.getElementById('terminal-input');
  const terminalHistory = document.getElementById('terminal-history');
  const terminalScreen = document.getElementById('terminal-screen');
  const quickChips = document.querySelectorAll('.cmd-chip');

  if (!terminalInput || !terminalHistory) return;

  const commandHistory = [];
  let historyIndex = -1;

  const COMMANDS = {
    help: `
<span class="term-hl">AVAILABLE SYSTEM DIRECTIVES:</span>
  <span class="prompt-user">whoami</span>       - Display Abhinav's operative profile & bio
  <span class="prompt-user">skills</span>       - Inspect technical capabilities (Python, CLI, SQL)
  <span class="prompt-user">football</span>     - Inspect football trophies, National Trials & State rank
  <span class="prompt-user">valorant</span>     - View Valorant Top 2,500 ranking & competitive intel
  <span class="prompt-user">education</span>    - Academics: Newton School of Technology & Gurukul Vapi
  <span class="prompt-user">contact</span>      - Retrieve transmission channels & scouting email
  <span class="prompt-user">sudo hire</span>    - [CLASSIFIED] Execute recruitment protocol
  <span class="prompt-user">clear</span>        - Flush terminal buffer
`,

    whoami: `
<span class="term-hl">[OPERATIVE DOSSIER // ABHINAV JHA]</span>
  Name:        Abhinav Jha
  Affiliation: Newton School of Technology (Pune, Maharashtra)
  Roots:       Shree Swaminarayan Gurukul Chala (Vapi, Gujarat)
  Role:        Competitive Software Developer & High-Performance Athlete
  Disciplines: Computational Systems, Tactical Gaming, Competitive Football
  Philosophy:  "Fast decisions under extreme pressure; uncompromising execution."
`,

    skills: `
<span class="term-hl">[COMBAT ARSENAL & TECHNICAL CAPABILITIES]</span>
  ⚡ <span class="term-hl">PYTHON</span>:       92% [====================] Radiant Tier
     • Scripting automation, algorithmic problem solving, backend data pipelines.
  💻 <span class="term-hl">CLI / SHELL</span>:  90% [=================== ] Radiant Tier
     • Bash/Zsh mastery, Unix pipes, automation scripts, environment optimization.
  🗄️ <span class="term-hl">SQL</span>:          88% [=================  ] Elite Tier
     • Relational schemas, complex joins, data indexing, database architecture.
  🧠 <span class="term-hl">MINDSET</span>:      99% [====================] Clutch Tier
     • High-stress composure, split-second reflexes, adaptive team leadership.
`,

    football: `
<span class="term-hl">[ATHLETIC HONORS // THE PITCH]</span>
  🏆 <span class="prompt-dir">1ST PLACE / GOLD</span>: District Football Championship Winner
     • Controlled high-intensity knockout matches to claim championship gold.
  ⭐ <span class="term-hl">NATIONAL TRIALS</span>: Selected for National Football Trials
     • Hand-picked for elite nationwide assessment by national talent scouts.
  🎖️ <span class="prompt-user">4TH IN STATE</span>:     State Football Championship Semi-Finalist
     • Battled through fierce state-wide tournament bracket to finish 4th.
`,

    valorant: `
<span class="term-hl">[TACTICAL ESPORTS // VALORANT PROTOCOL]</span>
  🎯 <span class="prompt-user">PEAK RANK</span>: Top 2,500 Global Leaderboard (Apex Radiant / Immortal)
  ⚡ <span class="term-hl">PERCENTILE</span>: Top 0.05% of worldwide playerbase
  🛡️ <span class="prompt-dir">ROLES</span>:     Entry Duelist / Strategic In-Game Shotcaller (IGL)
  📊 <span class="info-line">STRENGTHS</span>: Micro-crosshair precision, rapid tactical communication, clutch round discipline.
`,

    education: `
<span class="term-hl">[ACADEMIC TRAJECTORY]</span>
  1. <span class="term-hl">Newton School of Technology, Pune</span> (Current Undergrad)
     • Degree: Computer Science & Emerging Technologies / AI
     • Core: Algorithms, Python systems, Software Engineering, Relational Data.
  2. <span class="term-hl">Shree Swaminarayan Gurukul Chala, Vapi</span> (Class 12th)
     • Foundation: Gurukul discipline, academic rigor, multi-district athletics.
`,

    contact: `
<span class="term-hl">[DIRECT TRANSMISSION CHANNELS]</span>
  • Email:    <span class="term-hl">abhinavkumarjha@outlook.com</span>
  • Base:     Newton School of Technology, Pune, India
  • Directive: Open for software engineering internships, technical collaborations, and athletic/esports scrims.
`,

    'sudo hire': `
<span class="banner-line">>>> INITIALIZING EXECUTIVE HIRING PROTOCOL...</span>
<span class="term-hl">[✔] VERIFYING CANDIDATE: ABHINAV JHA</span>
[✔] TOP 2,500 REACTION TIME CONFIRMED
[✔] NATIONAL ATHLETE RESILIENCE CONFIRMED
[✔] PYTHON • CLI • SQL TECHNICAL MASTERY LOADED
<span class="prompt-dir">>>> STATUS: OFFER DISPATCH READY!</span>
Transmission frequency established: Shoot an email to <span class="term-hl">abhinavkumarjha@outlook.com</span> to finalize the contract!
`
  };

  function appendLine(content, className = '') {
    const line = document.createElement('div');
    line.className = `term-line ${className}`;
    line.innerHTML = content;
    terminalHistory.appendChild(line);
    terminalScreen.scrollTop = terminalScreen.scrollHeight;
  }

  function executeCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    
    // Echo the command prompt
    appendLine(`
      <span class="term-prompt">
        <span class="prompt-user">abhinav</span><span class="prompt-at">@</span><span class="prompt-host">nst-pune</span>:<span class="prompt-dir">~</span>$ 
      </span>
      <span>${escapeHtml(rawCmd)}</span>
    `);

    if (window.tacticalAudio) {
      window.tacticalAudio.playBlip(750, 0.04);
    }

    if (!cmd) return;

    if (cmd === 'clear') {
      terminalHistory.innerHTML = '';
      return;
    }

    if (COMMANDS[cmd]) {
      appendLine(COMMANDS[cmd]);
    } else {
      appendLine(`<span style="color: #ff5f56;">zsh: command not found: ${escapeHtml(cmd)}</span>. Type <span class="term-hl">'help'</span> for instructions.`);
    }

    appendLine('', 'spacer');
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Keyboard navigation & execution
  terminalInput.addEventListener('keydown', (e) => {
    if (window.tacticalAudio && e.key.length === 1) {
      window.tacticalAudio.playKeypress();
    }

    if (e.key === 'Enter') {
      const val = terminalInput.value;
      if (val.trim()) {
        commandHistory.push(val);
        historyIndex = commandHistory.length;
      }
      executeCommand(val);
      terminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      if (historyIndex > 0) {
        historyIndex--;
        terminalInput.value = commandHistory[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++;
        terminalInput.value = commandHistory[historyIndex];
      } else {
        historyIndex = commandHistory.length;
        terminalInput.value = '';
      }
    }
  });

  // Clicking quick chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      terminalInput.value = cmd;
      commandHistory.push(cmd);
      historyIndex = commandHistory.length;
      executeCommand(cmd);
      terminalInput.value = '';
      terminalInput.focus();
    });
  });

  // Focus terminal input when clicking inside the window
  terminalScreen.addEventListener('click', () => {
    terminalInput.focus();
  });
})();
