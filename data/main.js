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