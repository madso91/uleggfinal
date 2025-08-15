const utleggContainer = document.getElementById('utleggContainer');
const leggTilUtleggBtn = document.getElementById('leggTilUtleggBtn');
const totalSumEl = document.getElementById('totalSum');
const lastNedPdfBtn = document.getElementById('lastNedPdfBtn');

function updateTotal() {
  let sum = 0;
  utleggContainer.querySelectorAll('input[name="belop"]').forEach(inp => sum += parseFloat(inp.value) || 0);
  totalSumEl.textContent = sum.toFixed(2);
}

function makeUtleggItem() {
  const wrap = document.createElement('div');
  wrap.className = 'utleggItem';
  wrap.innerHTML = `
    <label>Formål</label>
    <input type="text" name="formal" required/>
    <label>Beløp (kr)</label>
    <input type="number" name="belop" min="0" step="0.01" required/>
    <label>Dato for utlegg</label>
    <input type="date" name="datoUtlegg" value="2025-08-15" required/>
    <input type="file" name="bilde" accept="image/*"/>
    <button type="button" class="removeBtn">Slett</button>
  `;
  wrap.querySelector('.removeBtn').addEventListener('click', () => { wrap.remove(); updateTotal(); });
  wrap.querySelector('input[name="belop"]').addEventListener('input', updateTotal);
  return wrap;
}

leggTilUtleggBtn.addEventListener('click', () => utleggContainer.appendChild(makeUtleggItem()));
utleggContainer.appendChild(makeUtleggItem());

async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  try {
    const resp = await fetch('nidaros-logo.png');
    if (resp.ok) {
      const blob = await resp.blob();
      const reader = new FileReader();
      const logoData = await new Promise(res => { reader.onload = () => res(reader.result); reader.readAsDataURL(blob); });
      doc.addImage(logoData, 'PNG', 10, 10, 40, 40);
    }
  } catch {};

  let y = 20;
  doc.setFontSize(18);
  doc.text('Utleggsskjema - Nidaros Hockey', 60, y); y += 10;
  doc.setFontSize(12);
  doc.text('Navn: ' + document.getElementById('navn').value, 10, y); y += 7;
  doc.text('Adresse: ' + document.getElementById('adresse').value, 10, y); y += 7;
  doc.text('Telefon: ' + document.getElementById('telefon').value, 10, y); y += 7;
  doc.text('Kontonummer: ' + document.getElementById('kontonummer').value, 10, y); y += 7;
  doc.text('Emne: ' + document.getElementById('emne').value, 10, y); y += 10;
  doc.text('Total: ' + totalSumEl.textContent + ' kr', 10, y); y += 10;

  [...utleggContainer.querySelectorAll('.utleggItem')].forEach((item, i) => {
    doc.addPage();
    let uy = 20;
    doc.text(`Utlegg ${i+1}`, 10, uy); uy += 10;
    doc.text('Formål: ' + item.querySelector('input[name="formal"]').value, 10, uy); uy += 7;
    doc.text('Beløp: ' + item.querySelector('input[name="belop"]').value + ' kr', 10, uy); uy += 7;
    doc.text('Dato: ' + item.querySelector('input[name="datoUtlegg"]').value, 10, uy);
  });

  doc.save('utlegg.pdf');
}

lastNedPdfBtn.addEventListener('click', generatePDF);
