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