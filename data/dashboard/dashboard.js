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