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