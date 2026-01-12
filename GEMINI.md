# GEMINI.md - Contexto do Projeto

**Data de Geração:** 

Este arquivo contém a estrutura completa e o código-fonte do projeto para análise de IA.

---

## 📂 1. Estrutura de Diretórios

```text
canpeek/
├── .gitignore
├── car_bg.png
├── car_bg.webp
├── platformio.ini
├── util_css_dashboard.html
├── data/
│   ├── index.html
│   ├── main.js
│   ├── style.css
│   ├── charts/
│   │   ├── charts.css
│   │   ├── charts.js
│   ├── dashboard/
│   │   ├── car_bg.png
│   │   ├── car_bg.webp
│   │   ├── dashboard.css
│   │   ├── dashboard.js
│   ├── lib/
│   ├── player/
│   │   ├── player.css
│   │   ├── player.js
│   ├── sheets/
│   │   ├── sheets.css
│   │   ├── sheets.js
├── include/
│   ├── README
├── lib/
│   ├── README
├── src/
│   ├── config.h
│   ├── main.cpp
│   ├── ota_updater/
│   │   ├── ota_updater.cpp
│   │   ├── ota_updater.h
├── test/
│   ├── README
```

## 📝 2. Conteúdo dos Arquivos (Source Code)

### `platformio.ini`
```
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = 115200
board_build.filesystem = littlefs
upload_protocol = espota
upload_port = 172.16.12.112
lib_deps =
    esphome/AsyncTCP-esphome @ ^2.1.3
    esphome/ESPAsyncWebServer-esphome @ ^3.1.0
    bblanchon/ArduinoJson @ ^6.21.0
    https://github.com/alanswx/ESPAsyncWiFiManager.git
    DNSServer
build_unflags = -std=gnu++11
build_flags = -std=gnu++17
```

---

### `util_css_dashboard.html`
```
<!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Simulador de Ajuste - CANPeek</title>
    <style>
      /* --- CONFIGURAÇÃO DO AMBIENTE DE TESTE --- */
      body {
        background-color: #121212;
        color: white;
        font-family: sans-serif;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20px;
      }

      .controls {
        background: #252525;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        border: 1px solid #444;
      }

      label {
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      /* ================================================================== */
      /* === AQUI COMEÇA O CSS QUE VOCÊ VAI COPIAR PARA O DASHBOARD.CSS === */
      /* ================================================================== */

      :root {
        --card: #1e1e1e;
        --accent: #00e676;
        --danger: #ff5252;
        --warn: #ffb74d;
      }

      /* O Card para dar contexto */
      .dash-card {
        background: var(--card);
        padding: 20px;
        border-radius: 12px;
        border: 1px solid #333;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 350px; /* Largura fixa para teste */
        min-height: 450px;
        position: relative;
      }

      /* --- VISUALIZAÇÃO DO CARRO --- */
      .car-wrapper {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 10px 0;
        width: 100%;
        flex-grow: 1;
      }

      .car-container {
        position: relative;
        width: 180px;
        height: 330px;
        /* IMPORTANTE: Garanta que a imagem está na mesma pasta deste HTML */
        background-image: url("car_bg.png");
        background-size: contain;
        background-repeat: no-repeat;
        background-position: center;
        /* Borda temporária para você ver a área do container (remova depois) */
        /* border: 1px dashed #444; */
      }

      /* --- PORTAS --- */
      .door {
        position: absolute;
        background: var(--danger);
        width: 4px;
        height: 38px;
        display: none; /* O JS vai mudar isso para block */
        box-shadow: 0 0 5px var(--danger);
        border-radius: 4px;
        transition: 0.2s;
      }

      /* CLASSE AUXILIAR PARA O TESTE (Simula porta aberta) */
      .door.open {
        display: block;
      }

      /* --- AJUSTE AQUI AS POSIÇÕES (BRINQUE COM OS VALORES) --- */

      /* Porta Dianteira Esquerda */
      .d-fl {
        top: 38%; /* Altura vertical */
        left: 40px; /* Distância da esquerda (Empurra pra dentro) */
        /* transform: rotate(1deg); */
      }

      /* Porta Dianteira Direita */
      .d-fr {
        top: 38%;
        right: 40px; /* Distância da direita */
        transform: rotate(0deg);
      }

      /* Porta Traseira Esquerda */
      .d-rl {
        top: 53%;
        left: 40px;
        transform: rotate(-1deg);
      }

      /* Porta Traseira Direita */
      .d-rr {
        top: 53%;
        right: 38.9px;
        transform: rotate(1deg);
      }

      /* --- LUZES --- */

      /* Faróis Dianteiros (Estilo Cone) */
      .lights-front {
        position: absolute;
        top: -80px;
        left: 50%;
        transform: translateX(-50%);
        width: 200px;
        height: 150px;
        opacity: 0;
        transition: opacity 0.3s;
        pointer-events: none;

        background: conic-gradient(
          from 160deg at 50% 100%,
          rgba(255, 255, 200, 0) 0deg,
          rgba(255, 255, 220, 0.4) 10deg,
          rgba(255, 255, 255, 0.6) 20deg,
          rgba(255, 255, 220, 0.4) 30deg,
          rgba(255, 255, 200, 0) 40deg
        );

        -webkit-mask-image: linear-gradient(
          to top,
          black 20%,
          transparent 100%
        );
        mask-image: linear-gradient(to top, black 20%, transparent 100%);
      }

      .lights-front::before,
      .lights-front::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: 60px;
        height: 100%;
        background: linear-gradient(
          to top,
          rgba(255, 255, 200, 0.6),
          transparent
        );
        filter: blur(8px);
        transform-origin: bottom center;
      }
      .lights-front::before {
        left: 45px;
        transform: rotate(-15deg);
      }
      .lights-front::after {
        right: 45px;
        transform: rotate(15deg);
      }
      .lights-front.on {
        opacity: 1;
      }

      /* Luzes de Freio (Estilo Neon/Difuso) */
      .lights-rear {
        position: absolute;
        /* Ajuste vertical: Deve ficar exatamente sobre a linha do desenho */
        bottom: 59px;
        left: 50.7%;
        transform: translateX(-50%); /* Centraliza */

        /* Largura um pouco menor que o carro para encaixar nas lanternas */
        width: 85px;
        height: 30px;

        /* A MÁGICA: Borda arredondada embaixo + Borda sólida */
        border-radius: 0 0 50% 50%; /* Faz a curva "sorriso" */
        border-bottom: 5px solid rgba(255, 30, 30, 0.9); /* A linha física vermelha */

        /* O Brilho (Neon) */
        box-shadow: 0 5px 15px rgba(255, 0, 0, 0.8),
          inset 0 -5px 10px rgba(255, 0, 0, 0.5);

        background: transparent;
        opacity: 0;
        transition: opacity 0.0s;
      }

      .lights-rear.on {
        opacity: 1;
      }

      /* Ícones de baixo (Apenas visual) */
      .status-row {
        display: flex;
        gap: 30px;
        margin-top: auto;
        padding-bottom: 20px;
      }
      .status-icon {
        font-size: 2rem;
        color: #444;
      }
    </style>
  </head>
  <body>
    <div class="controls">
      <label
        ><input type="checkbox" onclick="toggle('lights-front', 'on')" /> 💡
        Faróis</label
      >
      <label
        ><input type="checkbox" onclick="toggle('lights-rear', 'on')" /> 🛑
        Freio</label
      >
      <hr style="grid-column: span 2; width: 100%; border-color: #555" />
      <label
        ><input type="checkbox" onclick="toggle('d-fl', 'open')" /> 🚪 Porta
        FL</label
      >
      <label
        ><input type="checkbox" onclick="toggle('d-fr', 'open')" /> 🚪 Porta
        FR</label
      >
      <label
        ><input type="checkbox" onclick="toggle('d-rl', 'open')" /> 🚪 Porta
        RL</label
      >
      <label
        ><input type="checkbox" onclick="toggle('d-rr', 'open')" /> 🚪 Porta
        RR</label
      >
    </div>

    <div class="dash-card">
      <div
        style="
          font-size: 0.9em;
          color: #888;
          position: absolute;
          top: 10px;
          left: 15px;
        "
      >
        CARROCERIA
      </div>

      <div class="car-wrapper">
        <div class="car-container">
          <div id="dash-lights" class="lights-front"></div>
          <div id="dash-brake" class="lights-rear"></div>

          <div id="door-fl" class="door d-fl"></div>
          <div id="door-fr" class="door d-fr"></div>
          <div id="door-rl" class="door d-rl"></div>
          <div id="door-rr" class="door d-rr"></div>
        </div>
      </div>

      <div class="status-row">
        <div class="status-icon">🔑</div>
        <div class="status-icon">❗</div>
        <div class="status-icon">⬅️</div>
        <div class="status-icon">➡️</div>
      </div>
    </div>

    <script>
      // Script simples apenas para simular o ESP32 ativando as classes
      function toggle(className, activeClass) {
        const el = document.querySelector("." + className);
        if (el) el.classList.toggle(activeClass);
      }
    </script>
  </body>
</html>

```

---

### `data\index.html`
```
<!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CANPeek | Analyzer</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    <link rel="stylesheet" href="style.css" />
    <link rel="stylesheet" href="dashboard/dashboard.css" />
    <link rel="stylesheet" href="sheets/sheets.css" />
    <link rel="stylesheet" href="charts/charts.css" />
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  </head>
  <body>
    <nav class="navbar">
      <div class="brand">
        <i class="fa-solid fa-microchip"></i> CANPeek
      </div>
      <div class="nav-controls">
        <button class="nav-btn" data-target="dashboard">
          <i class="fa-solid fa-gauge-high"></i> Painel
        </button>
        <button class="nav-btn active" data-target="sheets">
          <i class="fa-solid fa-list"></i> Tabela
        </button>
        <button class="nav-btn" data-target="charts">
          <i class="fa-solid fa-chart-line"></i> Gráficos
        </button>
        <button class="nav-btn" data-target="player">
          <i class="fa-solid fa-file-csv"></i> Player
        </button>
      </div>
      <span id="connectionStatus" class="status-offline">OFFLINE</span>
    </nav>

    <div class="session-bar">
      <input type="text" id="sessionName" class="session-input" placeholder="Nome da Sessão..." />
      <button id="btnRec" class="btn-action btn-record" onclick="window.toggleRec()">
        <i class="fa-solid fa-circle"></i> GRAVAR
      </button>
      <span id="recStatus" style="display: none; color: var(--danger); font-weight: bold; margin-left: 10px;">
        GRAVANDO: <span id="recCount">0</span>
      </span>
      <div style="flex-grow: 1"></div>
      <button class="nav-btn" id="btnClear" title="Limpar Dados">
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>

    <div id="app-container"></div>

    <div id="labelModal" class="modal">
      <div class="modal-content">
        <h3>Nomear ID</h3>
        <p id="modalIdDisplay">ID: --</p>
        <input type="hidden" id="modalIdHidden" />
        <input type="text" id="modalLabelInput" class="session-input" style="width: 90%" />
        <div class="modal-actions">
            <button class="btn-action" id="btnModalCancel" style="background: #555">Cancelar</button>
            <button class="btn-action btn-record" id="btnModalSave">Salvar</button>
        </div>
      </div>
    </div>

    <script type="module" src="main.js"></script>
  </body>
</html>
```

---

### `data\main.js`
```
import { dashboardTemplate, updateDashboard } from './dashboard/dashboard.js';
import { sheetsTemplate, createSheetRow, updateSheetRow } from './sheets/sheets.js';
import { chartsTemplate, createCard, updateCard } from './charts/charts.js';
import { playerTemplate, initPlayer } from './player/player.js';

// Estado Global
let websocket;
let canData = {}; // Estrutura: { data: [], meta: {name, desc, signals[]}, lastTime... }
let currentView = 'sheets'; // Padrão
let isRecording = false;
let sessionLogs = [];
let msgCount = 0;
let sessionStartTime = 0;

// Elementos UI Globais
const appContainer = document.getElementById('app-container');
const connectionStatus = document.getElementById('connectionStatus');

// --- Inicialização ---
function init() {
    initWebSocket();
    renderView('sheets');
    setupGlobalEvents();
}

function initWebSocket() {
    const gateway = `ws://${window.location.hostname}/ws`;
    websocket = new WebSocket(gateway);
    websocket.onopen = () => {
        connectionStatus.innerText = "ONLINE";
        connectionStatus.className = "status-online";
    };
    websocket.onclose = () => {
        connectionStatus.innerText = "OFFLINE";
        connectionStatus.className = "status-offline";
        setTimeout(initWebSocket, 2000);
    };
    websocket.onmessage = onMessage;
}

// --- Roteamento de Views ---
function renderView(viewName) {
    currentView = viewName;
    appContainer.innerHTML = ''; 

    if (viewName === 'dashboard') appContainer.innerHTML = dashboardTemplate;
    
    if (viewName === 'sheets') {
        appContainer.innerHTML = sheetsTemplate;
        Object.keys(canData).forEach(id => {
             // Passa o nome do metadado para a tabela (compatibilidade)
             const lbl = canData[id].meta ? canData[id].meta.name : "";
             createSheetRow(id, canData[id].data, lbl, openLabelModal);
        });
    }
    
    if (viewName === 'charts') {
        appContainer.innerHTML = chartsTemplate;
        Object.keys(canData).forEach(id => {
             const rawD = canData[id].data.map(h => parseInt(h, 16));
             const val = (rawD[0] || 0) << 8 | (rawD[1] || 0);
             const lbl = canData[id].meta ? canData[id].meta.name : "";
             
             createCard(id, canData[id].data, lbl, openLabelModal);
             updateCard(id, canData[id].data, val, lbl);
        });
    }
    
    if (viewName === 'player') {
        appContainer.innerHTML = playerTemplate;
        initPlayer();
    }

    document.querySelectorAll('.nav-btn[data-target]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.target === viewName);
    });
}

// --- Processamento de Dados (Loop Principal) ---
function onMessage(event) {
    let batch;
    try { batch = JSON.parse(event.data); } catch (e) { return; }
    
    const now = Date.now();
    msgCount += batch.length;

    batch.forEach(msg => {
        const id = msg.id;
        const idHex = id.toString(16).toUpperCase();
        const rawD = msg.d;
        const bytes = rawD.map(b => b.toString(16).toUpperCase().padStart(2, "0"));
        
        // Processa Metadados (Objeto "meta" ou "m")
        // O ESP32 envia "m" contendo o JSON string ou objeto
        let newMeta = null;
        if (msg.m) {
            try {
                // Se vier como string serializada, faz parse
                newMeta = (typeof msg.m === 'string') ? JSON.parse(msg.m) : msg.m;
            } catch(e) {}
        }

        // Recupera Label Simples para views legadas (Sheets/Charts)
        let simpleLabel = "";
        if (newMeta && newMeta.name) simpleLabel = newMeta.name;
        // Fallback para estado anterior se não vier nada no pacote atual
        if (simpleLabel === "" && canData[idHex] && canData[idHex].meta) {
            simpleLabel = canData[idHex].meta.name;
        }

        // 1. Gravação (Log)
        if (isRecording) {
            sessionLogs.push({ time: now - sessionStartTime, id: idHex, label: simpleLabel, data: bytes });
        }

        // 2. Atualiza Estado Global
        if (!canData[idHex]) {
            // Nova entrada
            canData[idHex] = { 
                data: bytes, 
                meta: newMeta || { name: "", desc: "", signals: [] },
                lastTime: now, 
                history: [] 
            };
            
            // UI Create
            if (currentView === 'sheets') createSheetRow(idHex, bytes, simpleLabel, openLabelModal);
            if (currentView === 'charts') createCard(idHex, bytes, simpleLabel, openLabelModal);
        } else {
            // Update entrada
            const delta = now - canData[idHex].lastTime;
            const freq = delta > 0 ? Math.round(1000 / delta) : 0;
            
            canData[idHex].lastTime = now;
            canData[idHex].data = bytes;
            if (newMeta) canData[idHex].meta = newMeta;
            
            // Histórico simples (raw 16-bit)
            let val = (rawD[0] || 0) << 8 | (rawD[1] || 0);
            canData[idHex].history.push(val);
            if (canData[idHex].history.length > 40) canData[idHex].history.shift();

            // 3. UI Update
            if (currentView === 'dashboard') updateDashboard(id, rawD);
            if (currentView === 'sheets') updateSheetRow(idHex, bytes, freq, simpleLabel);
            if (currentView === 'charts') updateCard(idHex, bytes, val, simpleLabel);
        }
    });

    if (isRecording) document.getElementById("recCount").innerText = sessionLogs.length;
    
    const fpsEl = document.getElementById("dash-fps");
    if (fpsEl) fpsEl.innerText = msgCount; 
}

setInterval(() => { msgCount = 0; }, 1000);

// --- Eventos Globais ---
function setupGlobalEvents() {
    document.querySelectorAll('.nav-btn[data-target]').forEach(btn => {
        btn.onclick = () => renderView(btn.dataset.target);
    });

    document.getElementById('btnClear').onclick = () => {
        canData = {};
        if (currentView === 'sheets') document.querySelector("tbody").innerHTML = "";
        if (currentView === 'charts') document.getElementById("chartsContainer").innerHTML = "";
    };

    // Modal simples da Tabela (Mantido para compatibilidade rápida)
    document.getElementById('btnModalCancel').onclick = () => document.getElementById('labelModal').style.display = 'none';
    
    document.getElementById('btnModalSave').onclick = () => {
        const idHex = document.getElementById("modalIdHidden").value;
        const l = document.getElementById("modalLabelInput").value;
        
        // Cria um objeto meta básico preservando o existente se houver
        let currentMeta = canData[idHex]?.meta || { signals: [] };
        currentMeta.name = l; // Atualiza só o nome
        
        window.saveLabelGlobal(idHex, currentMeta);
        document.getElementById("labelModal").style.display = "none";
    };
}

// --- API GLOBAL (Interface para Player.js e outros módulos) ---

// 1. Acesso aos Dados Completos
window.getCanDataGlobal = function(idHex) {
    return canData[idHex];
};

// 2. Função de Salvar Genérica (Aceita Objeto Meta completo)
window.saveLabelGlobal = function(idHex, metaObj) {
    const idInt = parseInt(idHex, 16);
    
    // Envia ao Backend (ESP32)
    if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.send(JSON.stringify({ 
            type: "save_label", 
            id: idInt, 
            meta: metaObj 
        }));
    } else {
        console.warn("Offline: Label salva apenas localmente.");
    }
    
    // --- CORREÇÃO AQUI ---
    // Se o ID não existe na memória (ex: carregando CSV offline), criamos ele agora!
    if (!canData[idHex]) {
        canData[idHex] = {
            data: ["00","00","00","00","00","00","00","00"], // Dados zerados
            meta: metaObj,
            lastTime: 0,
            history: []
        };
    } else {
        // Se já existe, apenas atualiza o meta
        canData[idHex].meta = metaObj;
    }
    
    // Atualiza views legadas e Player
    const labelName = metaObj.name;
    const currentData = canData[idHex].data; // Garante que pega o dado (zerado ou real)
    
    // Recalcula valor para cards (prevenção de erro se data for vazio)
    const rawD = currentData.map(h => parseInt(h, 16));
    const val = (rawD[0] || 0) << 8 | (rawD[1] || 0);

    // Força atualização visual
    if (currentView === 'sheets') updateSheetRow(idHex, currentData, 0, labelName);
    if (currentView === 'charts') updateCard(idHex, currentData, val, labelName);
    
    // Se estiver no Player e tivermos um card para este ID, forçamos o refresh do label dele
    const playerLabel = document.getElementById(`p-lbl-${idHex}`);
    if (playerLabel) {
        const hasSignals = metaObj.signals && metaObj.signals.length > 0;
        playerLabel.innerHTML = `${labelName} ${hasSignals ? '<i class="fa-solid fa-layer-group" style="font-size:0.7em"></i>' : ''}`;
        if(hasSignals) playerLabel.style.color = '#2979ff';
    }
};

// --- Funções Auxiliares Exportadas (CSV / Rec) ---
window.toggleRec = function() {
    const btnRec = document.getElementById("btnRec");
    const recStatus = document.getElementById("recStatus");
    
    if (!isRecording) {
        if (!document.getElementById("sessionName").value) return alert("Digite um nome!");
        isRecording = true;
        sessionLogs = [];
        sessionStartTime = Date.now();
        
        btnRec.innerHTML = '<i class="fa-solid fa-stop"></i> PARAR';
        btnRec.classList.remove('btn-record');
        btnRec.classList.add('btn-stop');
        btnRec.style.backgroundColor = 'var(--danger)';
        recStatus.style.display = "inline";
    } else {
        isRecording = false;
        btnRec.innerHTML = '<i class="fa-solid fa-circle"></i> GRAVAR';
        btnRec.classList.remove('btn-stop'); 
        btnRec.classList.add('btn-record');
        btnRec.style.backgroundColor = ''; 
        recStatus.style.display = "none";
        downloadCSV();
    }
};

function downloadCSV() {
    let csv = "Time,ID,Label,B0,B1,B2,B3,B4,B5,B6,B7\n";
    sessionLogs.forEach(r => csv += `${r.time},${r.id},${r.label},${r.data.join(",")}\n`);
    
    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURI(csv);
    link.download = (document.getElementById("sessionName").value || "log") + ".csv";
    link.click();
}

function openLabelModal(idHex) {
    // Abre o modal simples (usado na Tabela e Charts)
    document.getElementById("labelModal").style.display = "flex";
    document.getElementById("modalIdHidden").value = idHex;
    document.getElementById("modalIdDisplay").innerText = "ID: 0x" + idHex;
    
    // Tenta pegar o nome do meta
    const currentName = canData[idHex]?.meta?.name || "";
    document.getElementById("modalLabelInput").value = currentName;
}

init();
```

---

### `data\style.css`
```
:root {
  --bg: #121212;
  --card: #1e1e1e;
  --text: #e0e0e0;
  --accent: #00e676;
  --danger: #ff5252;
  --warn: #ffb74d;
  --highlight: #ff4081;
}
body {
  margin: 0;
  font-family: "Segoe UI", monospace;
  background: var(--bg);
  color: var(--text);
  padding-top: 130px;
}
/* Navbar & Session */
.navbar {
  position: fixed; top: 0; width: 100%; height: 60px;
  background: var(--card); border-bottom: 1px solid #333;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px; z-index: 1000; box-sizing: border-box;
}
.brand { color: var(--accent); font-weight: bold; font-size: 1.2rem; }
.session-bar {
  position: fixed; top: 60px; width: 100%; height: 60px;
  background: #181818; border-bottom: 2px solid var(--accent);
  display: flex; align-items: center; padding: 0 20px; gap: 15px;
  z-index: 999; box-sizing: border-box;
}
/* Botões e Inputs */
.nav-btn {
  background: none; border: none; color: #888; cursor: pointer;
  font-size: 1rem; padding: 8px; border-radius: 4px; transition: 0.2s;
}
.nav-btn:hover { background: #333; }
.nav-btn.active { color: var(--accent); background: #252525; }
.session-input {
  background: #252525; border: 1px solid #444; color: white;
  padding: 8px; border-radius: 4px;
}
.btn-action { padding: 8px 15px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; color: white; }
.btn-record { background: var(--accent); color: black; }
.modal {
  display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0, 0, 0, 0.8); z-index: 2000;
  align-items: center; justify-content: center;
}
.modal-content {
  background: var(--card); padding: 20px; border-radius: 8px;
  text-align: center; border: 1px solid var(--accent); width: 300px;
}
.status-offline { color: red; font-size: 0.8em; font-weight: bold; }
.status-online { color: var(--accent); font-size: 0.8em; font-weight: bold; }
```

---

### `data\charts\charts.css`
```
/* data/charts/charts.css */

.cards-grid {
  display: grid;
  /* Cria colunas automaticamente: mínimo de 300px, máximo o que der */
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
  padding: 20px;
}

/* Caso queira um ajuste específico para os cards APENAS nesta aba,
   você pode sobrescrever aqui. Por enquanto, vamos manter simples. */
   
/* Exemplo de ajuste fino para a fonte dos bytes nos cards */
.cards-grid .dash-card div[id^="ctxt-"] {
    font-size: 1.1em;
    letter-spacing: 2px; /* Espaça mais os bytes para leitura fácil */
}
```

---

### `data\charts\charts.js`
```
// data/charts/charts.js

// Template: Área do Gráfico Principal + Grid de Cards
export const chartsTemplate = `
<div style="padding: 20px; display: flex; flex-direction: column; height: calc(100vh - 140px);">
    <div style="flex: 0 0 35vh; min-height: 250px; background: #1e1e1e; border: 1px solid #333; border-radius: 8px; padding: 10px; margin-bottom: 20px; position: relative;">
        <canvas id="mainChart"></canvas>
    </div>

    <h4 style="margin: 0 0 10px 0; color: #888;">Selecione os IDs para monitorar:</h4>
    <div id="chartsContainer" class="cards-grid" style="flex: 1; overflow-y: auto;"></div>
</div>
`;

let chartInstance = null;
const activeIds = new Set(); // IDs que estão sendo plotados
const MAX_POINTS = 100; // Quantos pontos manter no histórico visual

// Inicializa o Gráfico (chamado quando a view renderiza)
function initChart() {
    const ctx = document.getElementById('mainChart');
    if (!ctx) return;

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: [], datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false, // Desativa animação para performance
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { labels: { color: '#ccc' } }
            },
            scales: {
                x: { display: false }, // Esconde tempo para limpar visual
                y: { grid: { color: '#333' }, ticks: { color: '#888' } }
            }
        }
    });

    // Pré-carrega labels vazias para o eixo X
    for (let i = 0; i < MAX_POINTS; i++) {
        chartInstance.data.labels.push('');
    }
}

// Cores para as linhas (ciclo)
const lineColors = ['#00e676', '#ff4081', '#2979ff', '#ffb74d', '#ea80fc'];

export function createCard(idHex, bytes, label, openModalCallback) {
    if (document.getElementById(`card-${idHex}`)) return;
    
    // Se o gráfico ainda não existe (primeira carga), cria ele
    if (!chartInstance) initChart();

    const container = document.getElementById("chartsContainer");
    if (!container) return;

    const div = document.createElement("div");
    div.className = "dash-card";
    div.id = `card-${idHex}`;
    div.style.cursor = "pointer";
    div.style.borderLeft = "5px solid transparent"; // Indicador de ativo
    
    // Clique no Card: Toggle no Gráfico
    div.onclick = () => toggleIdOnChart(idHex, label);

    div.innerHTML = `
        <div style="width:100%; display:flex; justify-content:space-between; color:var(--accent); font-weight:bold;">
            <span id="clbl-${idHex}">${label || "0x" + idHex}</span>
            <span id="cfr-${idHex}" style="color:#888;">0</span>
        </div>
        <div style="width:100%; margin-top:10px; font-family:monospace; color:#ccc;" id="ctxt-${idHex}">
            ${bytes.join(" ")}
        </div>
        <div style="font-size: 0.7em; color: #555; margin-top: 5px;">Clique para plotar</div>`;
    container.appendChild(div);
}

export function updateCard(idHex, bytes, historyVal, label) {
    // 1. Inicia gráfico se necessário
    if (!chartInstance && document.getElementById('mainChart')) initChart();

    // 2. Atualiza Card Visual
    const card = document.getElementById(`card-${idHex}`);
    if (!card) return;
    
    document.getElementById(`ctxt-${idHex}`).innerText = bytes.join(" ");
    document.getElementById(`cfr-${idHex}`).innerText = historyVal; // historyVal já é (B0<<8)|B1 calculado no main.js
    if (label) document.getElementById(`clbl-${idHex}`).innerText = label;

    // 3. Atualiza Gráfico (se este ID estiver ativo)
    if (activeIds.has(idHex) && chartInstance) {
        const dataset = chartInstance.data.datasets.find(d => d.label.includes(idHex));
        if (dataset) {
            // Empurra novo valor
            dataset.data.push(historyVal);
            // Remove o antigo
            if (dataset.data.length > MAX_POINTS) dataset.data.shift();
            
            // Força renderização (Limitada para não travar? O ideal seria requestAnimationFrame, mas direto funciona ok pra poucos IDs)
            chartInstance.update('none'); 
        }
    }
}

function toggleIdOnChart(idHex, label) {
    if (!chartInstance) return;

    const card = document.getElementById(`card-${idHex}`);
    const finalLabel = label || `0x${idHex}`;

    if (activeIds.has(idHex)) {
        // REMOVER
        activeIds.delete(idHex);
        card.style.borderLeftColor = "transparent";
        card.style.background = "var(--card)";
        
        const idx = chartInstance.data.datasets.findIndex(d => d.label.includes(idHex));
        if (idx > -1) {
            chartInstance.data.datasets.splice(idx, 1);
            chartInstance.update();
        }

    } else {
        // ADICIONAR
        activeIds.add(idHex);
        const color = lineColors[activeIds.size % lineColors.length];
        card.style.borderLeftColor = color;
        card.style.background = "#2a2a2a";

        // Cria array inicial preenchido com o valor atual ou zeros
        const initialData = new Array(MAX_POINTS).fill(null); 
        
        chartInstance.data.datasets.push({
            label: finalLabel,
            data: initialData,
            borderColor: color,
            borderWidth: 2,
            tension: 0.4, // Curva suave
            pointRadius: 0
        });
        chartInstance.update();
    }
}
```

---

### `data\dashboard\dashboard.css`
```
/* GRID PRINCIPAL */
.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  font-family: sans-serif;
}

/* CARDS */
.dash-card {
  background: var(--card);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #333;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  position: relative;
}

/* TEXTOS */
.gear-display {
  font-size: 5rem;
  font-weight: bold;
  color: var(--accent);
  text-shadow: 0 0 10px rgba(0, 230, 118, 0.5);
}
.rpm-display {
  font-size: 2.5rem;
  font-weight: bold;
}
.rpm-label {
  color: #888;
  margin-top: -5px;
}

/* BARRA DE PEDAL */
.pedal-bar-bg {
  width: 100%;
  height: 10px;
  background: #333;
  border-radius: 5px;
  margin-top: 10px;
  overflow: hidden;
}
.pedal-bar-fill {
  height: 100%;
  background: var(--accent);
  width: 0%;
  transition: width 0.1s, background-color 0.2s;
}

/* --- VISUALIZAÇÃO DO CARRO --- */

.car-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 0;
  width: 100%;
  flex-grow: 1;
}

.car-container {
  position: relative;
  width: 180px;
  height: 330px;
  background-image: url("car_bg.webp");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  border: none;
}

/* PORTAS */
.door {
  position: absolute;
  background: var(--danger);
  width: 4px;
  height: 45px;
  display: none;
  box-shadow: 0 0 5px var(--danger);
  border-radius: 4px;
}

/* Porta Dianteira Esquerda */
.d-fl {
  top: 38%;
  left: 40px; 
}

/* Porta Dianteira Direita */
.d-fr {
  top: 38%;
  right: 40px;
  transform: rotate(0deg);
}

/* Porta Traseira Esquerda */
.d-rl {
  top: 53%;
  left: 40px;
  transform: rotate(-1deg);
}

/* Porta Traseira Direita */
.d-rr {
  top: 53%;
  right: 38.9px;
  transform: rotate(1deg);
}

/* --- LUZES --- */

/* Faróis Dianteiros*/
.lights-front {
  position: absolute;
  top: -80px;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 150px;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;

  background: conic-gradient(
    from 160deg at 50% 100%,
    rgba(255, 255, 200, 0) 0deg,
    rgba(255, 255, 220, 0.4) 10deg,
    rgba(255, 255, 255, 0.6) 20deg,
    rgba(255, 255, 220, 0.4) 30deg,
    rgba(255, 255, 200, 0) 40deg
  );

  -webkit-mask-image: linear-gradient(to top, black 20%, transparent 100%);
  mask-image: linear-gradient(to top, black 20%, transparent 100%);
}

.lights-front::before,
.lights-front::after {
  content: "";
  position: absolute;
  bottom: 0;
  width: 60px;
  height: 100%;
  background: linear-gradient(to top, rgba(255, 255, 200, 0.6), transparent);
  filter: blur(8px);
  transform-origin: bottom center;
}
.lights-front::before {
  left: 45px;
  transform: rotate(-15deg);
}
.lights-front::after {
  right: 45px;
  transform: rotate(15deg);
}
.lights-front.on {
  opacity: 1;
}

/* --- LUZES TRASEIRAS (NOVO ESTILO "LINHA DO PARA-CHOQUE") --- */
.lights-rear {
  position: absolute;
  bottom: 59px;
  left: 50.7%;
  transform: translateX(-50%);
  width: 85px;
  height: 30px;
  border-radius: 0 0 50% 50%; /* Faz a curva "sorriso" */
  border-bottom: 5px solid rgba(255, 30, 30, 0.9);

  /* O Brilho (Neon) */
  box-shadow: 0 5px 15px rgba(255, 0, 0, 0.8),
    inset 0 -5px 10px rgba(255, 0, 0, 0.5);

  background: transparent;
  opacity: 0;
  transition: opacity 0.1s;
}

.lights-rear.on {
  opacity: 1;
}

/* ÍCONES DE STATUS */
.status-row {
  display: flex;
  gap: 30px;
  margin-top: 15px;
  margin-bottom: 10px;
}
.status-icon {
  font-size: 2rem;
  color: #444;
  transition: 0.3s;
}
.status-icon.active {
  color: var(--accent);
  text-shadow: 0 0 8px var(--accent);
}
.status-icon.warn {
  color: var(--warn);
  text-shadow: 0 0 8px var(--warn);
}
.status-icon.danger {
  color: var(--danger);
  text-shadow: 0 0 8px var(--danger);
}
.dash-column {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 30%;
}
.dash-card-row {
  display: flex;
  gap: 10px;
}
.mini-card {
  flex: 1;
  text-align: center;
  padding: 10px;
}
.value-text {
  font-size: 1.5em;
  font-weight: bold;
  color: var(--accent);
  margin-top: 5px;
}
.speed-overlay {
  position: absolute;
  top: 10px;
  right: 20px;
  font-size: 3em;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.2);
  font-family: "Segoe UI", sans-serif;
}
.active-blue {
  color: #2979ff !important;
  text-shadow: 0 0 10px #2979ff;
}
.dash-grid-3col {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 15px;
  height: calc(100vh - 80px); 
  padding: 10px;
}

/* Responsividade: Vira coluna única no celular */
@media (max-width: 900px) {
  .dash-grid-3col {
    grid-template-columns: 1fr;
    height: auto;
  }
  .dash-column {
    width: 100%;
  }
}

/* Centralização do Volante */
.steering-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

```

---

### `data\dashboard\dashboard.js`
```
// data/dashboard/dashboard.js

// Variáveis de estado local (Substituem o window.lastPedalPct global)
// Elas mantêm o valor entre as chamadas da função updateDashboard
let lastPedalPct = 0;
let lastSteerPct = 0;

// O Template HTML exato da aba Dashboard
export const dashboardTemplate = `
<div class="dash-grid">
    <div class="dash-card">
        <div style="font-size: 0.9em; color: #888; position: absolute; top: 10px; left: 15px;">
            CÂMBIO
        </div>
        <div id="dash-gear" class="gear-display">P</div>
    </div>

    <div class="dash-card">
        <div style="font-size: 0.9em; color: #888; position: absolute; top: 10px; left: 15px;">
            MOTOR
        </div>
        <div id="dash-rpm" class="rpm-display">0</div>
        <div class="rpm-label">RPM</div>
        <div style="width: 100%; margin-top: 15px">
            <span style="font-size: 0.8em; color: #888">Acelerador</span>
            <div class="pedal-bar-bg">
                <div id="dash-pedal" class="pedal-bar-fill"></div>
            </div>
        </div>
    </div>

    <div class="dash-card" style="grid-row: span 2">
        <div style="font-size: 0.9em; color: #888; position: absolute; top: 10px; left: 15px;">
            CARROCERIA
        </div>
        
        <div class="car-wrapper">
            <div class="car-container">
                <div id="dash-lights" class="lights-front"></div>
                <div id="dash-brake" class="lights-rear"></div>
                
                <div id="door-fl" class="door d-fl"></div>
                <div id="door-fr" class="door d-fr"></div>
                <div id="door-rl" class="door d-rl"></div>
                <div id="door-rr" class="door d-rr"></div>

                </div>
        </div>

        <div class="status-row">
            <i id="icon-key" class="fa-solid fa-key status-icon"></i>
            <i id="icon-brake-hand" class="fa-solid fa-circle-exclamation status-icon"></i>
            <i id="icon-turn-left" class="fa-solid fa-arrow-left status-icon"></i>
            <i id="icon-turn-right" class="fa-solid fa-arrow-right status-icon"></i>
        </div>
    </div>

    <div class="dash-card">
        <div style="font-size: 0.9em; color: #888; position: absolute; top: 10px; left: 15px;">
            DIAGNÓSTICO
        </div>
        <div style="text-align: left; width: 100%; font-family: monospace; font-size: 0.9em;">
            <div>
                IGN: <span id="dash-ign" style="color: var(--accent)">--</span>
            </div>
            <div>BCM: <span id="dash-bcm-raw">--</span></div>
            <div>MSG: <span id="dash-fps">0</span></div>
        </div>
    </div>
</div>
`;

// Função auxiliar interna para portas (não precisa exportar)
function setDoor(eid, open) {
    const el = document.getElementById(eid);
    if (el) el.style.display = open ? "block" : "none";
}

// A Função Principal de lógica
export function updateDashboard(id, d) {
    // Verificação de segurança: Se o elemento RPM não existe, 
    // significa que a aba Dashboard não está renderizada. Não fazemos nada.
    if (!document.getElementById('dash-rpm')) return;

    // --- ID 0x421: CÂMBIO (CVT) + OVERDRIVE ---
    if (id === 0x421) {
        const gearByte = d[0];
        let gear = "--";
        let color = "#00e676"; // Verde Padrão

        if (gearByte === 0x08) gear = "P";
        else if (gearByte === 0x10) {
            gear = "R";
            color = "#ff5252"; // Vermelho
        } 
        else if (gearByte === 0x18) {
            gear = "N";
            color = "#ffb74d"; // Laranja
        } 
        else if (gearByte === 0x20) gear = "D";
        else if (gearByte === 0x30) gear = "L";
        // Lógica do Overdrive (O/D OFF)
        else if (gearByte === 0x25) {
            gear = "D";
            color = "#ffb74d"; // Laranja (Aviso)
        }

        const el = document.getElementById("dash-gear");
        if (el) {
            el.innerText = gear;
            el.style.color = color;
        }
    }

    // --- ID 0x180: RPM ---
    if (id === 0x180) {
        // Fórmula: ((B0 * 256) + B1) / 8
        const rawVal = (d[0] << 8) | d[1];
        const rpm = Math.round(rawVal / 8);
        document.getElementById("dash-rpm").innerText = rpm;
    }

    // --- ID 0x160: TBI / PEDAL (Com Suavização) ---
    if (id === 0x160) {
        // 1. Leitura 16-bit Bruta
        const rawVal = (d[0] << 8) | d[1];

        // 2. Calibração (Baseada nos seus CSVs)
        const min = 13100;
        const max = 17600;

        // 3. Porcentagem Alvo (Instantânea)
        let targetPct = ((rawVal - min) / (max - min)) * 100;
        targetPct = Math.max(0, Math.min(100, targetPct)); // Trava 0-100

        // 4. Filtro de Suavização (Weighted Average)
        lastPedalPct = targetPct * 0.3 + lastPedalPct * 0.7;

        const bar = document.getElementById("dash-pedal");
        if (bar) {
            bar.style.width = lastPedalPct + "%";

            // 5. Visual do Kickdown (Byte 2 == 0x5B ou pedal > 98%)
            if (d[2] === 0x5b || lastPedalPct > 98) {
                bar.style.backgroundColor = "#ff4081"; // Rosa Neon
                bar.style.boxShadow = "0 0 10px #ff4081";
            } else {
                bar.style.backgroundColor = "#00e676"; // Verde
                bar.style.boxShadow = "none";
            }
        }
    }

    // --- ID 0x300: ESFORÇO DE DIREÇÃO ---
    if (id === 0x300) {
        // Byte 0 vai de 0x00 (repouso) a ~0x20 (esforço máximo)
        const val = d[0];
        let pct = (val / 32) * 100;

        // Suavização
        lastSteerPct = pct * 0.2 + lastSteerPct * 0.8;

        // Aplica brilho no container do carro
        const carContainer = document.querySelector(".car-container");
        if (carContainer) {
            if (lastSteerPct > 10) {
                carContainer.style.boxShadow = `0 0 ${lastSteerPct}px rgba(255, 183, 77, 0.5)`;
            } else {
                carContainer.style.boxShadow = "none";
            }
        }
    }

    // --- ID 0x60D: BCM (PORTAS, LUZES, SETAS) ---
    // --- ID 0x60D: BCM (PORTAS, LUZES, SETAS) ---
    if (id === 0x60d) {
        const b0 = d[0];
        const b1 = d[1];

        // Portas (Lógica Mantida)
        setDoor("door-fl", b0 & 0x08);
        setDoor("door-fr", b0 & 0x10);
        setDoor("door-rl", b0 & 0x20);
        setDoor("door-rr", b0 & 0x40);

        // Luzes (Meia Luz = 0x04)
        const lightsFront = document.querySelector(".lights-front");
        const lightsRear = document.querySelector(".lights-rear");
        
        if (b0 & 0x04) {
            if(lightsFront) lightsFront.classList.add("on");
        } else {
            if(lightsFront) lightsFront.classList.remove("on");
        }

        // 0x20 = Esquerda | 0x40 = Direita
        const arrowLeft = document.getElementById("icon-turn-left");
        const arrowRight = document.getElementById("icon-turn-right");

        if (arrowLeft && arrowRight) {
            // Verifica bit 0x20 (32) - Esquerda
            if (b1 & 0x20) arrowLeft.classList.add("active");
            else arrowLeft.classList.remove("active");

            // Verifica bit 0x40 (64) - Direita
            if (b1 & 0x40) arrowRight.classList.add("active");
            else arrowRight.classList.remove("active");
        }

        // Debug no painel (opcional)
        const bcmRaw = document.getElementById("dash-bcm-raw");
        if(bcmRaw) bcmRaw.innerText = "L:" + b0.toString(16).toUpperCase() + " S:" + b1.toString(16).toUpperCase();
    }

    // --- ID 0x35D: FREIO ---
    if (id === 0x35d) {
        const b = document.getElementById("dash-brake");
        if (b) {
            // B4 muda para 0x10 quando pisa no freio
            if (d[4] === 0x10) b.classList.add("on");
            else b.classList.remove("on");
        }
    }

    // --- ID 0x358: CHAVE ---
    if (id === 0x358) {
        const k = document.getElementById("icon-key");
        if (k) {
            if (d[0] === 0x01) k.classList.add("warn");
            else k.classList.remove("warn");
        }
    }

    // --- ID 0x355: FREIO DE MÃO ---
    if (id === 0x355) {
        const hb = document.getElementById("icon-brake-hand");
        if (hb) {
            if (d[2] & 0x01) hb.classList.add("danger");
            else hb.classList.remove("danger");
        }
    }

    // --- ID 0x215: IGNIÇÃO ---
    if (id === 0x215) {
        const ign = document.getElementById("dash-ign");
        if(ign) ign.innerText = d[0].toString(16).toUpperCase();
    }
}
```

---

### `data\player\player.css`
```
/* data/player/player.css */

/* Barra de Controles */
.player-controls {
  display: flex;
  gap: 15px;
  padding: 15px 20px;
  background: #1e1e1e;
  border-bottom: 1px solid #333;
  align-items: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.file-upload-label {
  background: var(--accent);
  color: #000;
  font-weight: bold;
  padding: 8px 20px;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}
.file-upload-label:hover {
  filter: brightness(1.1);
}

/* Grid de Sparklines */
.player-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 15px;
  padding: 20px;
  height: calc(100vh - 140px);
  overflow-y: auto;
}

/* Card Individual */
.spark-card {
  background: #252525;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  flex-direction: column;
  height: 140px;
}
.spark-card:hover {
  background: #333;
  border-color: var(--accent);
  transform: translateY(-2px);
}

.spark-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.9em;
  color: var(--accent);
  font-weight: bold;
  margin-bottom: 5px;
}
.spark-stats {
  font-size: 0.75em;
  color: #888;
  font-family: monospace;
  margin-bottom: 5px;
}

/* Canvas do Mini-Gráfico */
.spark-canvas {
  width: 100%;
  height: 100%;
  border-bottom: 1px solid #444;
  background: rgba(0, 0, 0, 0.2);
}

/* MODAL DE DETALHES */
.chart-modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  z-index: 2000;
  align-items: center;
  justify-content: center;
}
.chart-modal-content {
  background: #1e1e1e;
  width: 90%;
  height: 80%;
  border-radius: 12px;
  border: 1px solid #444;
  display: flex;
  flex-direction: column;
  padding: 20px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 1px solid #333;
  padding-bottom: 10px;
}
.btn-close {
  background: transparent;
  border: 1px solid #555;
  color: white;
  padding: 5px 15px;
  border-radius: 4px;
  cursor: pointer;
}
.btn-close:hover {
  background: var(--danger);
  border-color: var(--danger);
}
/* Área de Edição no Modal */
.meta-editor {
  display: flex;
  gap: 15px;
  background: #252525;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
  border: 1px solid #333;
  align-items: flex-start;
}

.input-group {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.input-group label {
  font-size: 0.8em;
  color: #888;
  margin-bottom: 5px;
}

.meta-input {
  background: #181818;
  border: 1px solid #444;
  color: white;
  padding: 8px;
  border-radius: 4px;
  font-family: inherit;
}
.meta-input:focus {
  border-color: var(--accent);
  outline: none;
}

textarea.meta-input {
  resize: vertical;
  min-height: 38px;
}

```

---

### `data\player\player.js`
```
// data/player/player.js

export const playerTemplate = `
<link rel="stylesheet" href="player/player.css">
<style>
/* Estilos Específicos para o Editor de Sinais */
.signals-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85em; }
.signals-table th { text-align: left; color: #888; border-bottom: 1px solid #444; padding: 5px; }
.signals-table td { padding: 5px; border-bottom: 1px solid #333; }
.sig-input { background: #111; border: 1px solid #444; color: white; width: 100%; padding: 4px; border-radius: 3px; }
.btn-add-sig { background: #333; width: 100%; border: 1px dashed #555; color: #888; cursor: pointer; padding: 5px; margin-top: 5px;}
.btn-add-sig:hover { background: #444; color: white; }
.btn-del-sig { color: #ff5252; cursor: pointer; background: none; border: none; }
</style>

<div class="player-controls">
    <label class="file-upload-label">
        <i class="fa-solid fa-folder-open"></i> Carregar CSV
        <input type="file" id="csvInput" accept=".csv" style="display: none;">
    </label>
    <div id="fileInfo" style="color: #bbb; font-size: 0.9em;">Nenhum arquivo carregado</div>
</div>

<div id="playerGrid" class="player-grid">
    <div style="grid-column: 1/-1; text-align: center; color: #555; margin-top: 50px;">
        <i class="fa-solid fa-chart-line" style="font-size: 3em; margin-bottom: 15px;"></i><br>
        Carregue um arquivo .CSV para iniciar a análise.
    </div>
</div>

<div id="chartModal" class="chart-modal">
    <div class="chart-modal-content">
        <div class="modal-header">
            <h3 id="modalTitle" style="margin:0; color:var(--accent)">Detalhes do ID</h3>
            <button id="btnCloseModal" class="btn-close">FECHAR</button>
        </div>

        <div style="display: flex; height: 100%; gap: 20px;">
            <div style="width: 320px; display: flex; flex-direction: column; overflow-y: auto;">
                
                <div class="meta-editor" style="flex-direction: column; gap: 10px;">
                    <div class="input-group" style="width:100%">
                        <label>Nome da Mensagem (ID)</label>
                        <input type="text" id="p-label" class="meta-input" placeholder="Ex: ABS_Wheels">
                    </div>
                    <div class="input-group" style="width:100%">
                        <label>Descrição</label>
                        <textarea id="p-desc" class="meta-input" rows="2"></textarea>
                    </div>
                </div>

                <div style="background: #252525; padding: 10px; border-radius: 8px; border: 1px solid #333; flex: 1;">
                    <div style="font-weight: bold; color: var(--accent); margin-bottom: 5px;">Sinais (Bytes)</div>
                    <table class="signals-table">
                        <thead>
                            <tr>
                                <th width="10%">Cor</th>
                                <th width="50%">Nome</th>
                                <th width="15%">Start</th>
                                <th width="15%">Len</th>
                                <th width="10%"></th>
                            </tr>
                        </thead>
                        <tbody id="signalsList"></tbody>
                    </table>
                    <button id="btnAddSignal" class="btn-add-sig">+ Adicionar Sinal</button>
                </div>

                <button id="btnPlayerSave" class="btn-action btn-record" style="margin-top: 15px;">SALVAR ALTERAÇÕES</button>
            </div>

            <div style="flex: 1; position: relative; background: #121212; border-radius: 8px; border: 1px solid #333;">
                <canvas id="detailedChart"></canvas>
            </div>
        </div>
    </div>
</div>
`;

let parsedData = {}; 
let detailedChartInstance = null;
let currentDetailId = null;
// Estrutura temporária dos sinais sendo editados
let currentSignals = [];

// Cores padrão para sinais
const signalColors = ['#00e676', '#ff4081', '#2979ff', '#ffb74d', '#ea80fc'];

export function initPlayer() {
    const input = document.getElementById('csvInput');
    if(input) input.addEventListener('change', handleFileSelect, false);

    document.getElementById('btnCloseModal').onclick = () => {
        document.getElementById('chartModal').style.display = 'none';
        if(detailedChartInstance) detailedChartInstance.destroy();
    };

    document.getElementById('btnAddSignal').onclick = addSignalRow;
    document.getElementById('btnPlayerSave').onclick = saveAll;
}

// --- Lógica Principal de Arquivo --- (Igual ao anterior)
function handleFileSelect(evt) {
    const file = evt.target.files[0];
    if (!file) return;
    document.getElementById('fileInfo').innerText = `Processando...`;
    const reader = new FileReader();
    reader.onload = (e) => {
        processCSV(e.target.result);
        document.getElementById('fileInfo').innerText = `Arquivo: ${file.name} | IDs: ${Object.keys(parsedData).length}`;
    };
    reader.readAsText(file);
}

function processCSV(text) {
    const lines = text.split('\n');
    parsedData = {}; 
    const labelsMap = {};

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const parts = line.split(',');
        if (parts.length < 5) continue;

        const time = parseInt(parts[0]);
        const id = parts[1];
        const label = parts[2];
        
        // Agora guardamos os bytes RAW, não o valor combinado
        // Parts[3] = B0, Parts[4] = B1... até B10
        const bytes = [];
        for(let j=0; j<8; j++) {
            const val = parts[3+j];
            bytes.push(val ? parseInt(val) : 0);
        }

        if (!parsedData[id]) parsedData[id] = [];
        
        // Guardamos { t: tempo, b: [b0, b1, b2...] }
        parsedData[id].push({ t: time, b: bytes });
        
        if (label && label !== "") labelsMap[id] = label;
    }
    renderGrid(labelsMap);
}

function renderGrid(labelsMap) {
    const container = document.getElementById('playerGrid');
    container.innerHTML = "";
    const sortedIds = Object.keys(parsedData).sort((a,b) => parseInt(a,16) - parseInt(b,16));

    sortedIds.forEach(id => {
        const dataPoints = parsedData[id];
        let displayLabel = labelsMap[id] || "";
        
        // Busca do Global (com suporte ao novo formato "meta")
        let hasSignals = false;
        if (window.getCanDataGlobal) {
            const gData = window.getCanDataGlobal(id);
            if (gData && gData.meta) {
                if(gData.meta.name) displayLabel = gData.meta.name;
                // Verifica se tem sinais definidos para mostrar "Multisignal"
                if(gData.meta.signals && gData.meta.signals.length > 0) hasSignals = true;
            }
        }

        const card = document.createElement('div');
        card.className = 'spark-card';
        card.id = `p-card-${id}`; 
        card.onclick = () => openDetailModal(id, displayLabel);

        // Prepara dados simples (Byte 0+1) para a sparkline do grid
        const sparkValues = dataPoints.map(p => (p.b[0]<<8) | p.b[1]);
        const min = Math.min(...sparkValues);
        const max = Math.max(...sparkValues);

        card.innerHTML = `
            <div class="spark-header">
                <span id="p-lbl-${id}" style="font-weight:bold; color:${hasSignals ? '#2979ff' : 'var(--accent)'}">
                    ${displayLabel} ${hasSignals ? '<i class="fa-solid fa-layer-group" style="font-size:0.7em"></i>' : ''}
                </span>
                <span style="font-family:monospace; opacity:0.7">0x${id}</span>
            </div>
            <div class="spark-stats">Pts: ${sparkValues.length}</div>
            <canvas class="spark-canvas" width="300" height="80"></canvas>
        `;
        container.appendChild(card);
        drawSparkline(card.querySelector('canvas'), sparkValues, min, max);
    });
}

// --- Modal & Editor ---

function openDetailModal(id, label) {
    currentDetailId = id;
    const modal = document.getElementById('chartModal');
    modal.style.display = "flex";
    
    // 1. Carrega Metadados Atuais
    let meta = { name: label || "", desc: "", signals: [] };
    
    if (window.getCanDataGlobal) {
        const gData = window.getCanDataGlobal(id);
        if (gData && gData.meta) {
            meta = { ...meta, ...gData.meta }; // Merge
        }
    }

    // 2. Preenche UI
    document.getElementById('modalTitle').innerText = `ID: 0x${id}`;
    document.getElementById('p-label').value = meta.name;
    document.getElementById('p-desc').value = meta.desc;
    
    // 3. Prepara Sinais
    currentSignals = meta.signals || [];
    if(currentSignals.length === 0) {
        // Se não tiver sinais, cria um padrão (Raw 16-bit)
        currentSignals.push({ name: "Raw Value", start: 0, len: 2, color: signalColors[0] });
    }
    
    renderSignalsList();
    updateChart(); // Plota gráfico baseado nos sinais
}

function renderSignalsList() {
    const tbody = document.getElementById('signalsList');
    tbody.innerHTML = "";
    
    currentSignals.forEach((sig, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><div style="width:15px; height:15px; background:${sig.color}; border-radius:50%"></div></td>
            <td><input type="text" class="sig-input" value="${sig.name}" onchange="window.updateSig(${index}, 'name', this.value)"></td>
            <td><input type="number" class="sig-input" value="${sig.start}" min="0" max="7" onchange="window.updateSig(${index}, 'start', this.value)"></td>
            <td><input type="number" class="sig-input" value="${sig.len}" min="1" max="8" onchange="window.updateSig(${index}, 'len', this.value)"></td>
            <td style="text-align:center"><button class="btn-del-sig" onclick="window.removeSig(${index})"><i class="fa-solid fa-trash"></i></button></td>
        `;
        tbody.appendChild(tr);
    });
}

function addSignalRow() {
    const nextColor = signalColors[currentSignals.length % signalColors.length];
    currentSignals.push({ name: "New Signal", start: 0, len: 1, color: nextColor });
    renderSignalsList();
    updateChart();
}

// Funções globais para os inputs da tabela chamarem
window.updateSig = function(idx, field, val) {
    if(field === 'start' || field === 'len') val = parseInt(val);
    currentSignals[idx][field] = val;
    updateChart(); // Live update do gráfico
};
window.removeSig = function(idx) {
    currentSignals.splice(idx, 1);
    renderSignalsList();
    updateChart();
};

function updateChart() {
    const ctx = document.getElementById('detailedChart');
    if (detailedChartInstance) detailedChartInstance.destroy();

    const rawData = parsedData[currentDetailId]; // Array de {t, b[]}

    // Cria um Dataset para cada Sinal
    const datasets = currentSignals.map(sig => {
        const data = rawData.map(row => {
            // Decodificador Genérico de Bytes
            let val = 0;
            // Big Endian Simples
            for(let i=0; i < sig.len; i++) {
                const byteIdx = sig.start + i;
                if(byteIdx < 8) {
                    val = (val << 8) | row.b[byteIdx];
                }
            }
            return { x: row.t, y: val };
        });

        return {
            label: sig.name,
            data: data,
            borderColor: sig.color,
            backgroundColor: sig.color + '20', // Transparente
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.1
        };
    });

    detailedChartInstance = new Chart(ctx, {
        type: 'line',
        data: { datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                x: { type: 'linear', grid: { color: '#333' } },
                y: { grid: { color: '#333' } }
            }
        }
    });
}

function saveAll() {
    if(!currentDetailId) return;
    
    const meta = {
        name: document.getElementById('p-label').value,
        desc: document.getElementById('p-desc').value,
        signals: currentSignals
    };

    if(window.saveLabelGlobal) {
        window.saveLabelGlobal(currentDetailId, meta);
        
        // Atualiza Grid
        const lbl = document.getElementById(`p-lbl-${currentDetailId}`);
        if(lbl) {
            lbl.innerHTML = `${meta.name} <i class="fa-solid fa-layer-group" style="font-size:0.7em; color:#2979ff"></i>`;
            lbl.style.color = '#2979ff';
        }
        
        const btn = document.getElementById('btnPlayerSave');
        btn.innerText = "SALVO!";
        setTimeout(() => btn.innerText = "SALVAR ALTERAÇÕES", 1000);
    }
}

function drawSparkline(canvas, data, min, max) {
    // (Igual ao anterior)
    const ctx = canvas.getContext('2d');
    const w = canvas.width; const h = canvas.height; const range = max - min;
    ctx.clearRect(0, 0, w, h); ctx.beginPath(); ctx.strokeStyle = '#555'; ctx.lineWidth = 1;
    // ... Desenho simples ...
    const step = Math.max(1, Math.floor(data.length / w));
    if(data.length > 0) ctx.moveTo(0, h - ((data[0] - min) / (range||1)) * h);
    for (let i = 0; i < data.length; i += step) {
        const normalizedY = range === 0 ? 0.5 : (data[i] - min) / range;
        ctx.lineTo((i/data.length)*w, h - (normalizedY * (h - 10)) - 5);
    }
    ctx.stroke();
}
```

---

### `data\sheets\sheets.css`
```
/* data/sheets/sheets.css */

/* Container da Tabela */
.data-table {
  width: 100%;
  border-collapse: collapse;
  /* Fonte monoespaçada ajuda a alinhar os bytes hexadecimais */
  font-family: "Courier New", monospace;
  font-size: 1.1em;
  margin-bottom: 50px; /* Espaço extra no final */
}

.data-table th,
.data-table td {
  border: 1px solid #333;
  padding: 8px;
  text-align: center;
}

/* Cabeçalho Fixo (Sticky Header) */
.data-table th {
  background: #252525;
  color: var(--accent);
  position: sticky;
  /* 60px da Navbar + 60px da SessionBar = 120px */
  top: 120px; 
  z-index: 10;
  box-shadow: 0 2px 5px rgba(0,0,0,0.5);
}

/* Células de Byte (Interativas) */
.byte-cell {
  cursor: pointer;
  width: 40px;
  transition: background 0.1s;
}
.byte-cell:hover {
  border: 1px solid var(--accent);
  background-color: #333;
}

/* Coluna de ID (Alinhada à esquerda e clicável) */
.id-cell {
  text-align: left !important;
  padding-left: 15px !important;
  color: var(--accent);
  font-weight: bold;
  cursor: pointer;
  width: 200px;
}
.id-cell:hover {
  text-decoration: underline;
  color: white;
}

/* Classe para piscar quando o valor muda */
.changed {
  background-color: var(--highlight);
  color: white;
  font-weight: bold;
  transition: background-color 0s; /* Muda instantaneamente... */
}
/* ...o JS remove a classe depois, criando o efeito de fade-out */
```

---

### `data\sheets\sheets.js`
```
// data/sheets/sheets.js

export const sheetsTemplate = `
<div style="padding: 20px">
  <table class="data-table" id="canTable">
    <thead>
      <tr>
        <th>ID (Nome)</th>
        <th>B0</th><th>B1</th><th>B2</th><th>B3</th>
        <th>B4</th><th>B5</th><th>B6</th><th>B7</th>
        <th>Freq</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>
</div>
`;

// Cria a linha se não existir
export function createSheetRow(idHex, bytes, label, openModalCallback) {
    if (document.getElementById(`row-${idHex}`)) return;
    
    const tbody = document.querySelector("#canTable tbody");
    if (!tbody) return;

    const row = tbody.insertRow();
    row.id = `row-${idHex}`;

    let display = label ? `${label} (0x${idHex})` : `0x${idHex}`;
    let c0 = row.insertCell(0);
    c0.innerText = display;
    c0.id = `lbl-${idHex}`;
    c0.className = "id-cell";
    c0.onclick = () => openModalCallback(idHex);

    for (let i = 0; i < 8; i++) {
        let c = row.insertCell(i + 1);
        c.id = `c-${idHex}-${i}`;
        c.className = "byte-cell";
        c.innerText = bytes[i] || "";
    }
    let c9 = row.insertCell(9);
    c9.id = `fr-${idHex}`;
    c9.innerText = "0";
}

// Atualiza a linha existente
export function updateSheetRow(idHex, bytes, freq, label) {
    if (!document.getElementById(`row-${idHex}`)) return;
    
    document.getElementById(`fr-${idHex}`).innerText = freq;
    if (label) document.getElementById(`lbl-${idHex}`).innerText = `${label} (0x${idHex})`;

    for (let i = 0; i < 8; i++) {
        let el = document.getElementById(`c-${idHex}-${i}`);
        if (el && el.innerText !== bytes[i]) {
            el.innerText = bytes[i];
            el.classList.add("changed");
            setTimeout(() => el.classList.remove("changed"), 300);
        }
    }
}
```

---

### `src\config.h`
```
#ifndef CONFIG_H
#define CONFIG_H

// Configurações de Rede
#define MDNS_HOSTNAME "canpeek" // Nome que aparecerá na rede para OTA

// Configurações CAN
#define CAN_RX_PIN 16
#define CAN_TX_PIN 17
#define CAN_SPEED 500000

#endif
```

---

### `src\main.cpp`
```
#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <AsyncTCP.h>
#include "driver/twai.h"
#include <ArduinoJson.h>
#include "LittleFS.h"
#include <map>

// --- ALTERAÇÃO: Includes da Versão Async ---
#include <DNSServer.h>
#include <ESPAsyncWiFiManager.h>
// ------------------------------------------

// --- CONFIGURAÇÕES ---
#include "config.h" 
#include "ota_updater/ota_updater.h" 

// --- ESTRUTURAS DE DADOS ---
struct CanData {
  uint8_t len;
  uint8_t data[8];
  bool updated; 
};

// Mapa de DADOS (Valores em Tempo Real)
std::map<uint32_t, CanData> canCache;

// Mapa de METADADOS 
std::map<uint32_t, String> canMeta; 

SemaphoreHandle_t xMutex; 
AsyncWebServer server(80);
AsyncWebSocket ws("/ws");
DNSServer dns; // Necessário para o Portal Captivo Async

const char* LABELS_FILE = "/labels.json";

// --- SISTEMA DE ARQUIVOS (PERSISTÊNCIA) ---
void loadLabels() {
  if (!LittleFS.exists(LABELS_FILE)) return;
  File file = LittleFS.open(LABELS_FILE, "r");
  if (!file) return;

  DynamicJsonDocument doc(20480); 
  DeserializationError error = deserializeJson(doc, file);
  
  if (!error) {
    JsonObject root = doc.as<JsonObject>();
    for (JsonPair kv : root) {
      uint32_t id = strtoul(kv.key().c_str(), NULL, 10);
      String jsonVal;
      serializeJson(kv.value(), jsonVal);
      canMeta[id] = jsonVal;
    }
    Serial.println("Metadados (DBC) carregados.");
  }
  file.close();
}

void saveLabel(uint32_t id, JsonObject metaObj) {
  xSemaphoreTake(xMutex, portMAX_DELAY);
  
  String jsonVal;
  serializeJson(metaObj, jsonVal);
  canMeta[id] = jsonVal;
  
  xSemaphoreGive(xMutex);

  File rFile = LittleFS.open(LABELS_FILE, "r");
  DynamicJsonDocument doc(20480);
  if(rFile) {
      deserializeJson(doc, rFile);
      rFile.close();
  }
  
  doc[String(id)] = metaObj;
  
  File wFile = LittleFS.open(LABELS_FILE, "w");
  if (wFile) {
    serializeJson(doc, wFile);
    wFile.close();
  }
}

// --- WEBSOCKET EVENTOS ---
void onWsEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  if (type == WS_EVT_DATA) {
    AwsFrameInfo *info = (AwsFrameInfo*)arg;
    if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
      DynamicJsonDocument doc(4096);
      deserializeJson(doc, data);
      
      if (doc["type"] == "save_label") {
        uint32_t id = doc["id"];
        JsonObject meta = doc["meta"];
        saveLabel(id, meta);
      }
    }
  }
}

// --- TAREFA CAN (CORE 0 - SNIFFER) ---
void TaskCAN(void *pvParameters) {
  twai_general_config_t g_config = TWAI_GENERAL_CONFIG_DEFAULT((gpio_num_t)CAN_TX_PIN, (gpio_num_t)CAN_RX_PIN, TWAI_MODE_LISTEN_ONLY);
  twai_timing_config_t t_config = TWAI_TIMING_CONFIG_500KBITS();
  twai_filter_config_t f_config = TWAI_FILTER_CONFIG_ACCEPT_ALL();

  twai_driver_install(&g_config, &t_config, &f_config);
  twai_start();

  twai_message_t message;
  
  for(;;) {
    while (twai_receive(&message, 0) == ESP_OK) {
      if (xSemaphoreTake(xMutex, 10) == pdTRUE) {
        CanData &entry = canCache[message.identifier];
        entry.len = message.data_length_code;
        memcpy(entry.data, message.data, 8);
        entry.updated = true; 
        xSemaphoreGive(xMutex);
      }
    }
    vTaskDelay(1); 
  }
}

// --- SETUP ---
void setup() {
  Serial.begin(115200);
  xMutex = xSemaphoreCreateMutex();

  if(!LittleFS.begin(true)){ Serial.println("Erro LittleFS"); return; }
  loadLabels();

  // --- WiFi Async Manager ---
  // Passamos o ponteiro do servidor e do DNS que criamos lá em cima
  AsyncWiFiManager wm(&server, &dns);
  
  // Se precisar resetar para testes:
  wm.resetSettings();

  // Timeout caso o usuario não conecte
  wm.setConfigPortalTimeout(180); 

  // Tenta conectar ou cria o AP "CANPeek-Config"
  bool res = wm.autoConnect("CANPeek-Config");

  if(!res) {
      Serial.println("Falha ao conectar ou timeout expirou");
      ESP.restart();
  }

  Serial.println("");
  Serial.println("Conectado na Rede Local!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
  
  ota_updater::setupOTA();

  ws.onEvent(onWsEvent);
  server.addHandler(&ws);
  server.serveStatic("/", LittleFS, "/").setDefaultFile("index.html");
  server.begin();

  xTaskCreatePinnedToCore(TaskCAN, "TaskCAN", 4096, NULL, 1, NULL, 0);
}

// --- LOOP (CORE 1 - ENVIO WIFI) ---
unsigned long lastSendTime = 0;
const int SEND_INTERVAL = 50; 

void loop() {
  ota_updater::handleOTA();
  ws.cleanupClients();

  if (millis() - lastSendTime > SEND_INTERVAL) {
    lastSendTime = millis();

    if (ws.count() > 0) {
      DynamicJsonDocument doc(16384); 
      JsonArray arr = doc.to<JsonArray>();
      bool hasUpdates = false;

      if (xSemaphoreTake(xMutex, 10) == pdTRUE) {
        for (auto &kv : canCache) {
          if (kv.second.updated) {
            JsonObject frame = arr.createNestedObject();
            frame["id"] = kv.first;
            JsonArray dataArr = frame.createNestedArray("d");
            for(int i=0; i<kv.second.len; i++) dataArr.add(kv.second.data[i]);
            
            if (canMeta.count(kv.first)) {
               frame["m"] = serialized(canMeta[kv.first]);
            }

            kv.second.updated = false; 
            hasUpdates = true;
          }
        }
        xSemaphoreGive(xMutex);
      }

      if (hasUpdates) {
        String output;
        serializeJson(arr, output);
        ws.textAll(output);
      }
    }
  }
}
```

---

### `src\ota_updater\ota_updater.cpp`
```
#include "ota_updater.h"
#include "../config.h"
#include <ArduinoOTA.h>
#include <WiFi.h>

namespace ota_updater {

    void setupOTA() {
        // Configura o hostname
        ArduinoOTA.setHostname(MDNS_HOSTNAME);

        // Callbacks
        ArduinoOTA.onStart([]() {
            String type;
            if (ArduinoOTA.getCommand() == U_FLASH) {
                type = "sketch";
            } else { // U_SPIFFS / U_LITTLEFS
                type = "filesystem";
            }
            Serial.println("\n[OTA] Iniciando update de " + type);
            // IMPORTANTE: Em projetos CAN, é boa prática parar o driver durante o update
            // para evitar interrupções que corrompam a gravação flash
        });

        ArduinoOTA.onEnd([]() {
            Serial.println("\n[OTA] Concluído! Reiniciando...");
        });

        ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
            Serial.printf("[OTA] Progresso: %u%%\r", (progress / (total / 100)));
        });

        ArduinoOTA.onError([](ota_error_t error) {
            Serial.printf("[ERRO OTA] [%u]: ", error);
            if (error == OTA_AUTH_ERROR) Serial.println("Falha na autenticação");
            else if (error == OTA_BEGIN_ERROR) Serial.println("Falha ao iniciar");
            else if (error == OTA_CONNECT_ERROR) Serial.println("Falha na conexão");
            else if (error == OTA_RECEIVE_ERROR) Serial.println("Falha ao receber");
            else if (error == OTA_END_ERROR) Serial.println("Falha ao finalizar");
        });

        ArduinoOTA.begin();
        Serial.println("[OTA] Serviço iniciado. Hostname: " + String(MDNS_HOSTNAME));
    }

    void handleOTA() {
        ArduinoOTA.handle();
    }
}
```

---

### `src\ota_updater\ota_updater.h`
```
#ifndef OTA_UPDATER_H
#define OTA_UPDATER_H

namespace ota_updater {
    void setupOTA();
    void handleOTA();
}

#endif // OTA_UPDATER_H
```

---

