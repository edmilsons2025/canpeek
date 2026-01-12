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