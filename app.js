// ⚠️ SUSTITUYE estos valores con los de tu proyecto en Supabase
// Los encuentras en: Settings -> API
const SUPABASE_URL = 'https://mykfpbpfdbixnnixdvmp.supabase.co';   // Project URL
const SUPABASE_ANON_KEY = 'sb_publishable_OgeFPfOOPLO-_WoAz8MpyQ_VLEqZFu0'; // anon public key

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Cuando la página carga
document.addEventListener('DOMContentLoaded', () => {
  // Configurar pestañas
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      cambiarTab(tab.dataset.tab);
    });
  });

  // Inicializar ambas secciones
  initProduccion();
  initVentas();

  // Mostrar producción por defecto
  cambiarTab('produccion');
});

// ======================== PESTAÑAS ========================
function cambiarTab(nombre) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab[data-tab="${nombre}"]`).classList.add('active');
  
  document.querySelectorAll('.tab-content').forEach(s => s.style.display = 'none');
  document.getElementById(nombre).style.display = 'block';
}

// ==================== PRODUCCIÓN ====================
async function initProduccion() {
  await cargarMaterialesSelect('select[name="material_id"]');
  await cargarExtraccionesHoy();
  document.getElementById('form-extraccion').addEventListener('submit', registrarExtraccion);
}

async function cargarMaterialesSelect(selector) {
  const { data } = await supabase.from('materiales').select('id, nombre');
  const select = document.querySelector(selector);
  if (!select) return;
  select.innerHTML = '';
  data.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.nombre;
    select.appendChild(opt);
  });
}

async function registrarExtraccion(e) {
  e.preventDefault();
  const form = e.target;
  const extraccion = {
    fecha: form.fecha.value,
    material_id: parseInt(form.material_id.value),
    cantidad: parseFloat(form.cantidad.value),
    turno: form.turno.value,
    frente: form.frente.value,
    responsable: form.responsable.value
  };
  const { error } = await supabase.from('extracciones').insert([extraccion]);
  if (error) alert('Error: ' + error.message);
  else {
    form.reset();
    await cargarExtraccionesHoy();
  }
}

async function cargarExtraccionesHoy() {
  const hoy = new Date().toISOString().slice(0,10);
  const { data } = await supabase
    .from('extracciones')
    .select('materiales(nombre), cantidad, turno, frente')
    .eq('fecha', hoy);
  const tbody = document.querySelector('#tabla-extracciones tbody');
  tbody.innerHTML = '';
  data?.forEach(row => {
    tbody.innerHTML += `<tr>
      <td>${row.materiales.nombre}</td>
      <td>${row.cantidad} m³</td>
      <td>${row.turno}</td>
      <td>${row.frente || '-'}</td>
    </tr>`;
  });
}

// ==================== VENTAS ====================
async function initVentas() {
  await cargarClientesSelect();
  await cargarMaterialesParaVenta();
  document.getElementById('form-venta').addEventListener('submit', registrarVenta);
  document.getElementById('btn-agregar-linea').addEventListener('click', agregarLineaDetalle);
  await cargarVentasHoy();

  // Calcular total cuando cambien cantidades o precios
  document.getElementById('detalle-venta').addEventListener('input', actualizarTotalVenta);
}

async function cargarClientesSelect() {
  const { data } = await supabase.from('clientes').select('id, nombre');
  const select = document.querySelector('select[name="cliente_id"]');
  select.innerHTML = '';
  data?.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.nombre;
    select.appendChild(opt);
  });
}

// Cargar los materiales en el primer selector de detalle (y también guardar precios base)
let preciosBase = {};
async function cargarMaterialesParaVenta() {
  const { data } = await supabase.from('materiales').select('id, nombre, precio_venta_base');
  if (!data) return;
  data.forEach(m => {
    preciosBase[m.id] = m.precio_venta_base;
  });
  // Llenar todos los selectores de material existentes
  document.querySelectorAll('.material-select').forEach(select => {
    select.innerHTML = '';
    data.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.nombre;
      select.appendChild(opt);
    });
  });
}

// Agregar una nueva línea de detalle (clonando la primera)
function agregarLineaDetalle() {
  const template = document.querySelector('.item-detalle');
  const nuevo = template.cloneNode(true);
  // Limpiar valores
  nuevo.querySelector('.cantidad-input').value = '';
  nuevo.querySelector('.precio-input').value = '';
  document.getElementById('detalle-venta').appendChild(nuevo);
  // Volver a llenar el selector de materiales del clon
  const select = nuevo.querySelector('.material-select');
  select.innerHTML = '';
  Object.entries(preciosBase).forEach(([id, nombre]) => {
    // Nota: necesitamos el nombre real. Vamos a recargar la lista desde preciosBase (guardamos id -> precio). 
    // Mejor guardamos también los nombres.
  });
  // Como preciosBase solo tiene precios, necesitamos los nombres. Vamos a construir una estructura más completa.
  // Solución: al cargar materiales, guardamos {id: {nombre, precio}}. Lo ajustamos ahora.

  // Llamamos a una función que rellene selectores con los datos completos
  rellenarSelectoresMateriales();
}

// Función mejorada para cargar todos los datos de materiales
let materialesData = [];
async function cargarMaterialesCompleto() {
  const { data } = await supabase.from('materiales').select('id, nombre, precio_venta_base');
  materialesData = data || [];
  preciosBase = {};
  data.forEach(m => {
    preciosBase[m.id] = m.precio_venta_base;
  });
}

function rellenarSelectoresMateriales() {
  document.querySelectorAll('.material-select').forEach(select => {
    select.innerHTML = '';
    materialesData.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.nombre;
      select.appendChild(opt);
    });
  });
  // Cuando se cambie el material, auto-poner precio base
  document.querySelectorAll('.material-select').forEach(select => {
    select.removeEventListener('change', autoPrecio); // evitar múltiples
    select.addEventListener('change', autoPrecio);
  });
}

function autoPrecio(e) {
  const materialId = parseInt(e.target.value);
  const precioInput = e.target.closest('.item-detalle').querySelector('.precio-input');
  if (preciosBase[materialId] && precioInput) {
    precioInput.value = preciosBase[materialId];
    actualizarTotalVenta();
  }
}

// Actualizar initVentas para usar carga completa
async function initVentas() {
  await cargarMaterialesCompleto();
  await cargarClientesSelect();
  rellenarSelectoresMateriales();
  document.getElementById('form-venta').addEventListener('submit', registrarVenta);
  document.getElementById('btn-agregar-linea').addEventListener('click', agregarLineaDetalle);
  document.getElementById('detalle-venta').addEventListener('input', actualizarTotalVenta);
  await cargarVentasHoy();
}

// Calcular total
function actualizarTotalVenta() {
  let total = 0;
  document.querySelectorAll('.item-detalle').forEach(item => {
    const cantidad = parseFloat(item.querySelector('.cantidad-input').value) || 0;
    const precio = parseFloat(item.querySelector('.precio-input').value) || 0;
    total += cantidad * precio;
  });
  document.getElementById('total-venta').textContent = `Total: $${total.toFixed(2)}`;
}

// Registrar venta usando la función SQL
async function registrarVenta(e) {
  e.preventDefault();
  const cliente_id = parseInt(document.querySelector('select[name="cliente_id"]').value);
  
  const detalles = [];
  document.querySelectorAll('.item-detalle').forEach(item => {
    const material_id = parseInt(item.querySelector('.material-select').value);
    const cantidad = parseFloat(item.querySelector('.cantidad-input').value);
    const precio = parseFloat(item.querySelector('.precio-input').value);
    if (material_id && cantidad > 0 && precio > 0) {
      detalles.push({ material_id, cantidad, precio });
    }
  });

  if (detalles.length === 0) {
    alert('Agrega al menos un material a la venta');
    return;
  }

  const { data, error } = await supabase.rpc('registrar_venta', {
    _cliente_id: cliente_id,
    _detalles: detalles
  });

  if (error) {
    alert('Error al registrar venta: ' + error.message);
  } else {
    alert(`Venta #${data} registrada correctamente`);
    // Limpiar formulario
    document.getElementById('form-venta').reset();
    // Dejar solo una línea de detalle vacía
    const detalleDiv = document.getElementById('detalle-venta');
    detalleDiv.innerHTML = detalleDiv.querySelector('.item-detalle').outerHTML;
    rellenarSelectoresMateriales();
    actualizarTotalVenta();
    await cargarVentasHoy();
  }
}

// Mostrar ventas de hoy
async function cargarVentasHoy() {
  const hoy = new Date().toISOString().slice(0,10);
  const { data } = await supabase
    .from('ventas')
    .select('id, clientes(nombre), total, created_at') // Supabase añade created_at si existe, si no usemos fecha
    .eq('fecha', hoy)
    .order('id', { ascending: false });
    
  const tbody = document.querySelector('#tabla-ventas tbody');
  tbody.innerHTML = '';
  data?.forEach(venta => {
    tbody.innerHTML += `<tr>
      <td>${venta.id}</td>
      <td>${venta.clientes.nombre}</td>
      <td>$${venta.total.toFixed(2)}</td>
      <td>${venta.created_at ? new Date(venta.created_at).toLocaleTimeString() : '-'}</td>
    </tr>`;
  });
}

// Modificar agregarLineaDetalle para que después de clonar llame a rellenarSelectoresMateriales y ajuste eventos
function agregarLineaDetalle() {
  const template = document.querySelector('.item-detalle');
  const nuevo = template.cloneNode(true);
  nuevo.querySelector('.cantidad-input').value = '';
  nuevo.querySelector('.precio-input').value = '';
  document.getElementById('detalle-venta').appendChild(nuevo);
  rellenarSelectoresMateriales();
}