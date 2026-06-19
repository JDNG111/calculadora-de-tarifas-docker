document.addEventListener('DOMContentLoaded', () => {
  // Animaciones GSAP
  gsap.from('#calcCard', { duration: 0.8, y: 40, opacity: 0, ease: 'back.out' });
  
  // Elementos DOM
  const projectType = document.getElementById('projectType');
  const hoursInput = document.getElementById('hours');
  const rateInput = document.getElementById('rate');
  const calcBtn = document.getElementById('calcBtn');
  const resultContainer = document.getElementById('resultContainer');
  const feeAmountSpan = document.getElementById('feeAmount');
  const feeBreakdown = document.getElementById('feeBreakdown');
  const saveQuoteBtn = document.getElementById('saveQuoteBtn');
  const quotesListDiv = document.getElementById('quotesList');
  
  let currentCalculation = null; // guarda último cálculo para poder guardarlo

  // Función de cálculo
  function calculate() {
    let hours = parseFloat(hoursInput.value) || 0;
    let rate = parseFloat(rateInput.value) || 0;
    let multiplier = parseFloat(projectType.value);
    let total = hours * rate * multiplier;
    let formatted = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(total);
    feeAmountSpan.innerText = formatted;
    let typeName = multiplier === 1.0 ? 'Básico' : (multiplier === 1.5 ? 'Estándar' : 'Premium');
    feeBreakdown.innerHTML = `${hours} h × ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(rate)}/h × ${multiplier} (${typeName})`;
    
    currentCalculation = {
      projectType: projectType.options[projectType.selectedIndex].text,
      hours,
      rate,
      multiplier,
      total
    };
    
    if (resultContainer.classList.contains('d-none')) {
      resultContainer.classList.remove('d-none');
      gsap.fromTo('#resultContainer', { scale: 0.9, opacity: 0 }, { duration: 0.5, scale: 1, opacity: 1 });
    }
  }
  
  calcBtn.addEventListener('click', () => {
    gsap.to(calcBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
    calculate();
  });
  
  // Guardar cotización actual
saveQuoteBtn.addEventListener('click', async () => {
  if (!currentCalculation) return;
  try {
    const response = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentCalculation)
    });
    console.log('Status:', response.status); // ← agrega esto
    const data = await response.json();
    console.log('Respuesta:', data);          // ← y esto
    if (response.ok) {
      await loadQuotes();
      gsap.to(saveQuoteBtn, { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1 });
    }
  } catch (err) {
    console.error('Error guardando:', err);
  }
});
  
  // Cargar y mostrar todas las cotizaciones
  async function loadQuotes() {
    try {
      const res = await fetch('/api/quotes');
      const quotes = await res.json();
      if (quotes.length === 0) {
        quotesListDiv.innerHTML = '<p class="text-muted text-center">Aún no has guardado cotizaciones. ¡Prueba la calculadora!</p>';
        return;
      }
      let html = `<div class="list-group">`;
      quotes.forEach(q => {
        let totalFormatted = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(q.total);
        let typeLabel = '';
        if (q.multiplier === 1.0) typeLabel = 'Básico';
        else if (q.multiplier === 1.5) typeLabel = 'Estándar';
        else typeLabel = 'Premium';
        html += `
          <div class="list-group-item list-group-item-action d-flex justify-content-between align-items-center" data-id="${q.id}">
            <div>
              <strong>${typeLabel}</strong><br>
              <small>${q.hours} h × ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(q.rate)}/h</small>
              <div class="fw-bold text-primary">${totalFormatted}</div>
              <small class="text-muted">${new Date(q.created_at).toLocaleString()}</small>
            </div>
            <div>
              <button class="btn btn-sm btn-outline-secondary edit-quote me-1" data-id="${q.id}" data-project="${q.multiplier}" data-hours="${q.hours}" data-rate="${q.rate}" data-multiplier="${q.multiplier}" data-total="${q.total}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger delete-quote" data-id="${q.id}"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        `;
      });
      html += `</div>`;
      quotesListDiv.innerHTML = html;
      
      // Agregar event listeners a botones de editar y eliminar
      document.querySelectorAll('.edit-quote').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = btn.dataset.id;
          const project = btn.dataset.project;
          const hours = btn.dataset.hours;
          const rate = btn.dataset.rate;
          // Mostrar modal con datos
          document.getElementById('editId').value = id;
          document.getElementById('editProjectType').value = project;
          document.getElementById('editHours').value = hours;
          document.getElementById('editRate').value = rate;
          new bootstrap.Modal(document.getElementById('editModal')).show();
        });
      });
      
      document.querySelectorAll('.delete-quote').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          if (confirm('¿Eliminar esta cotización?')) {
            const id = btn.dataset.id;
            await fetch(`/api/quotes/${id}`, { method: 'DELETE' });
            await loadQuotes();
          }
        });
      });
    } catch (err) {
      quotesListDiv.innerHTML = '<p class="text-danger">Error cargando datos</p>';
    }
  }
  
  // Manejar edición desde modal
  document.getElementById('confirmEditBtn').addEventListener('click', async () => {
    const id = document.getElementById('editId').value;
    const projectType = document.getElementById('editProjectType').value;
    const hours = parseFloat(document.getElementById('editHours').value);
    const rate = parseFloat(document.getElementById('editRate').value);
    const multiplier = parseFloat(projectType);
    const total = hours * rate * multiplier;
    const updatedQuote = {
      projectType: projectType === '1.0' ? 'Básico' : (projectType === '1.5' ? 'Estándar' : 'Premium'),
      hours,
      rate,
      multiplier,
      total
    };
    await fetch(`/api/quotes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedQuote)
    });
    bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
    await loadQuotes();
  });
  
  // Cargar historial al iniciar
  loadQuotes();
  calculate(); // muestra cálculo inicial
});