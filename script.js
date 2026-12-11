const urlCSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS6bxAnT90xKGHtyk2N7TAjCPULStF16cAUZR8fUoXYzWhVTITeErATG8AHiRqPDQ/pub?gid=1537817865&single=true&output=csv';
let listaProductos = [];
let tipoActual = '';

let ultimosCalculos = {
    cantParal: 0,
    cantOmega: 0,
    cantRiel: 0,
    cantLaminas: 0,
    soloEstructura: false
};

const respaldoProductos = [
    { codigo: '3020001', descripcion: 'LÁMINA DE YESO 3/8" 1,22M X 2', precio: 23.9 },
    { codigo: '3020002', descripcion: 'LÁMINA DE YESO 1/2" 1,22 X 2,4', precio: 24.9 },
    { codigo: '3015030', descripcion: 'LÁMINA DE YESO LISA 1,20X0,60', precio: 8.88 },
    { codigo: '3015037', descripcion: 'LÁMINA YESO CONCHA NARANJA 120', precio: 12.8 },
    { codigo: '3020100', descripcion: 'RIEL 1 5/8" X 3.05M ACERO GALV', precio: 5.55 },
    { codigo: '3020101', descripcion: 'PARAL 1 5/8" X 3.05M ACERO GAL', precio: 7.16 },
    { codigo: '3020106', descripcion: 'RIEL 2 1/2" X 3,05M ACERO GALV', precio: 7.00 },
    { codigo: '3020108', descripcion: 'PARAL 2 1/2" X 3.05M ACERO GAL', precio: 8.23 },
    { codigo: '3015002', descripcion: 'PERFIL PRINCIPAL BLANCO 3,66', precio: 7.25 },
    { codigo: '3015004', descripcion: 'PERFIL SECUNDARIO BLANCO 1.20M', precio: 2.32 },
    { codigo: '3015008', descripcion: 'PERFIL ANGULO BLANCO 300 CM', precio: 3.59 },
    { codigo: '3020102', descripcion: 'PERFIL OMEGA 3,05M ACERO GALVA', precio: 6.44 },
    { codigo: '1854067', descripcion: 'TORNILLO DRYWALL ESTRUCTURAL 7X7/16 (75 UND)', precio: 1.96 },
    { codigo: '1854068', descripcion: 'TORNILLO DRYWALL LAMINERO 6X1 C/PLANA (12 UND)', precio: 0.98 }
];

async function obtenerPrecios() {
    try {
        const response = await fetch(urlCSV);
        if (!response.ok) throw new Error('Error al conectar');
        const data = await response.text();
        
        const lineas = data.split(/\r?\n/);
        const productosCargados = [];

        lineas.forEach(linea => {
            const columnas = linea.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, ''));
            const idxCodigo = columnas.findIndex(c => /^\d{6,8}$/.test(c));
            
            if (idxCodigo !== -1 && columnas.length > idxCodigo + 2) {
                const codigo = columnas[idxCodigo];
                const descripcion = columnas[idxCodigo + 1];
                const precioStr = columnas[idxCodigo + 2].replace(',', '.');
                const precio = parseFloat(precioStr) || 0;

                productosCargados.push({ codigo, descripcion, precio });
            }
        });

        if (productosCargados.length > 0) {
            listaProductos = productosCargados;
        } else {
            throw new Error("No se detectaron códigos válidos en el CSV");
        }
    } catch (error) {
        console.warn("Usando respaldo local:", error);
        listaProductos = [...respaldoProductos];
    }
}

document.addEventListener('DOMContentLoaded', obtenerPrecios);

function seleccionarModulo(tipo) {
    tipoActual = tipo;
    document.getElementById('seccion-menu').classList.add('hidden');
    document.getElementById('seccion-calculo').classList.remove('hidden');
    
    const etiquetaMedida1 = document.getElementById('label-medida1');
    const contenedorTornillos = document.getElementById('contenedor-tornillos');
    const contenedorSoloEstructura = document.getElementById('contenedor-solo-estructura');
    const checkSoloEstructura = document.getElementById('solo-estructura');

    if (checkSoloEstructura) checkSoloEstructura.checked = false;

    if (tipo === 'pared') {
        document.getElementById('titulo-modulo').innerText = 'Paredes con Drywall';
        if (etiquetaMedida1) etiquetaMedida1.innerText = 'Alto (m)';
        if (contenedorTornillos) contenedorTornillos.style.display = 'flex';
        if (contenedorSoloEstructura) contenedorSoloEstructura.style.display = 'none';
    } else if (tipo === 'cielo_suspendido') {
        document.getElementById('titulo-modulo').innerText = 'Cielo Raso Suspendido (1.20x0.60)';
        if (etiquetaMedida1) etiquetaMedida1.innerText = 'Ancho (m)';
        if (contenedorTornillos) contenedorTornillos.style.display = 'none';
        if (contenedorSoloEstructura) {
            contenedorSoloEstructura.classList.remove('hidden');
            contenedorSoloEstructura.style.display = 'flex';
        }
    } else {
        document.getElementById('titulo-modulo').innerText = 'Cielo Raso Drywall';
        if (etiquetaMedida1) etiquetaMedida1.innerText = 'Ancho (m)';
        if (contenedorTornillos) contenedorTornillos.style.display = 'flex';
        if (contenedorSoloEstructura) contenedorSoloEstructura.style.display = 'none';
    }
    
    document.getElementById('alto').value = '';
    document.getElementById('largo').value = '';
    document.getElementById('area').value = '';
}

function volverMenu() {
    document.getElementById('seccion-calculo').classList.add('hidden');
    document.getElementById('seccion-resultados').classList.add('hidden');
    document.getElementById('seccion-esquema').classList.add('hidden');
    document.getElementById('seccion-menu').classList.remove('hidden');
}

function nuevoCalculo() {
    document.getElementById('seccion-resultados').classList.add('hidden');
    document.getElementById('seccion-esquema').classList.add('hidden');
    document.getElementById('seccion-calculo').classList.remove('hidden');
    document.getElementById('alto').value = '';
    document.getElementById('largo').value = '';
    document.getElementById('area').value = '';
}

function calcularArea() {
    const alto = parseFloat(document.getElementById('alto').value) || 0;
    const largo = parseFloat(document.getElementById('largo').value) || 0;
    const area = alto * largo;
    document.getElementById('area').value = area > 0 ? area.toFixed(2) : '';
}

function generarResultados() {
    const alto = parseFloat(document.getElementById('alto').value);
    const largo = parseFloat(document.getElementById('largo').value);
    const checkTornillos = document.getElementById('incluir-tornillos');
    const incluirTornillos = (tipoActual !== 'cielo_suspendido') && checkTornillos && checkTornillos.checked;

    const checkSoloEstructura = document.getElementById('solo-estructura');
    const soloEstructura = (tipoActual === 'cielo_suspendido') && checkSoloEstructura && checkSoloEstructura.checked;

    if (!alto || !largo || alto <= 0 || largo <= 0) {
        alert('Por favor, ingresa valores válidos para las medidas.');
        return;
    }

    let nombreProyectoRegistro = '';
    if (tipoActual === 'pared') {
        nombreProyectoRegistro = 'Paredes Drywall';
    } else if (tipoActual === 'cielo_suspendido') {
        nombreProyectoRegistro = soloEstructura ? 'Cielo Raso Suspendido (Solo Estructura)' : 'Cielo Raso Suspendido';
    } else {
        nombreProyectoRegistro = 'Cielo Raso Drywall';
    }
    registrarUsoEnGoogleSheets(nombreProyectoRegistro);

    const area = alto * largo;
    let htmlTabla = '';

    function obtenerDatosProducto(codigoBuscado) {
        let prod = listaProductos.find(p => p.codigo === codigoBuscado);
        if (!prod) {
            prod = respaldoProductos.find(p => p.codigo === codigoBuscado);
        }
        return prod ? prod : { precio: 0, descripcion: "Artículo no disponible" };
    }

    if (tipoActual === 'pared') {
        const rendimientoLamina = 2.976; 
        const largoParal = 3.0;
        const largoRiel = 3.0;

        const distanciaParales = alto > 3 ? 0.41 : 0.61;
        const paralesBase = (largo / distanciaParales) * (alto / largoParal);
        const cantParal = Math.ceil(paralesBase + 2);
        const cantRiel = Math.ceil((largo * 2) / largoRiel);
        const laminasBase = Math.ceil(area / rendimientoLamina);
        const cantLaminasSimple = laminasBase;
        const cantLaminasDobleCara = laminasBase * 2;

        ultimosCalculos = { cantParal, cantOmega: 0, cantRiel, cantLaminas: cantLaminasSimple, soloEstructura: false };

        const pLaminas = obtenerDatosProducto('3020002');
        const pRiel = obtenerDatosProducto('3020106');
        const pParal = obtenerDatosProducto('3020108');
        const pTornilloEst = obtenerDatosProducto('1854067');
        const pTornilloLam = obtenerDatosProducto('1854068');

        const cantPaqEstructural = Math.ceil((area * 15 * 1.1) / 75);
        const cantPaqLamineroSimple = Math.ceil((area * 14 * 1.1) / 12);
        const cantPaqLamineroDoble = Math.ceil((area * 2 * 14 * 1.1) / 12);

        let subtotalTornillosSimple = 0;
        let subtotalTornillosDoble = 0;
        let htmlTornillosSimple = '';
        let htmlTornillosDoble = '';

        if (incluirTornillos) {
            subtotalTornillosSimple = (cantPaqEstructural * pTornilloEst.precio) + (cantPaqLamineroSimple * pTornilloLam.precio);
            subtotalTornillosDoble = (cantPaqEstructural * pTornilloEst.precio) + (cantPaqLamineroDoble * pTornilloLam.precio);

            htmlTornillosSimple = `
                <tr>
                    <td><strong>Tornillo Estructural</strong></td>
                    <td>1854067</td>
                    <td style="text-align: left;">${pTornilloEst.descripcion}</td>
                    <td><strong>${cantPaqEstructural} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloEst.precio.toFixed(2)}</td>
                </tr>
                <tr>
                    <td><strong>Tornillo Laminero</strong></td>
                    <td>1854068</td>
                    <td style="text-align: left;">${pTornilloLam.descripcion}</td>
                    <td><strong>${cantPaqLamineroSimple} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloLam.precio.toFixed(2)}</td>
                </tr>
            `;

            htmlTornillosDoble = `
                <tr>
                    <td><strong>Tornillo Estructural</strong></td>
                    <td>1854067</td>
                    <td style="text-align: left;">${pTornilloEst.descripcion}</td>
                    <td><strong>${cantPaqEstructural} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloEst.precio.toFixed(2)}</td>
                </tr>
                <tr>
                    <td><strong>Tornillo Laminero (Doble)</strong></td>
                    <td>1854068</td>
                    <td style="text-align: left;">${pTornilloLam.descripcion}</td>
                    <td><strong>${cantPaqLamineroDoble} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloLam.precio.toFixed(2)}</td>
                </tr>
            `;
        }

        const totalSimple = (cantLaminasSimple * pLaminas.precio) + (cantRiel * pRiel.precio) + (cantParal * pParal.precio) + subtotalTornillosSimple;
        const totalDoble = (cantLaminasDobleCara * pLaminas.precio) + (cantRiel * pRiel.precio) + (cantParal * pParal.precio) + subtotalTornillosDoble;

        htmlTabla = `
            <tr><td colspan="5" style="background-color: #e2e8f0; font-weight: bold; color: #1a4472;">CÁLCULO NORMAL (Una sola cara)</td></tr>
            <tr>
                <td><strong>Laminas</strong></td>
                <td>3020002</td>
                <td style="text-align: left;">${pLaminas.descripcion}</td>
                <td><strong>${cantLaminasSimple}</strong></td>
                <td style="width: 120px;">$${pLaminas.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Riel</strong></td>
                <td>3020106</td>
                <td style="text-align: left;">${pRiel.descripcion}</td>
                <td><strong>${cantRiel}</strong></td>
                <td style="width: 120px;">$${pRiel.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Paral</strong></td>
                <td>3020108</td>
                <td style="text-align: left;">${pParal.descripcion} (Sep: ${distanciaParales}m)</td>
                <td><strong>${cantParal}</strong></td>
                <td style="width: 120px;">$${pParal.precio.toFixed(2)}</td>
            </tr>
            ${htmlTornillosSimple}
            <tr>
                <td colspan="4" style="text-align: right;"><strong>ESTIMADO TOTAL:</strong></td>
                <td><strong>$${totalSimple.toFixed(2)}</strong></td>
            </tr>

            <tr><td colspan="5" style="background-color: #cbd5e1; font-weight: bold; color: #1a4472;">CÁLCULO POR AMBOS LADOS (Doble cara)</td></tr>
            <tr>
                <td><strong>Laminas (Doble)</strong></td>
                <td>3020002</td>
                <td style="text-align: left;">${pLaminas.descripcion}</td>
                <td><strong>${cantLaminasDobleCara}</strong></td>
                <td style="width: 120px;">$${pLaminas.precio.toFixed(2)}</td>
            </tr>
            ${htmlTornillosDoble}
            <tr>
                <td colspan="4" style="text-align: right;"><strong>ESTIMADO TOTAL (DOBLE CARA):</strong></td>
                <td><strong>$${totalDoble.toFixed(2)}</strong></td>
            </tr>
        `;
    } else if (tipoActual === 'cielo_suspendido') {
        const cantLaminas = soloEstructura ? 0 : Math.ceil(area / 0.72);
        const cantAngulo = Math.ceil(((alto + largo) * 2) / 3.00);
        const cantPrincipal = Math.ceil(area * 0.23);
        const cantSecundario = Math.ceil(area * 1.37);

        ultimosCalculos = { cantParal: cantPrincipal, cantOmega: cantSecundario, cantRiel: cantAngulo, cantLaminas, soloEstructura };

        const pLam = obtenerDatosProducto('3015030');
        const pPrin = obtenerDatosProducto('3015002');
        const pSec = obtenerDatosProducto('3015004');
        const pAng = obtenerDatosProducto('3015008');

        const htmlLaminasSuspendido = soloEstructura ? '' : `
            <tr>
                <td><strong>Laminas</strong></td>
                <td>3015030</td>
                <td style="text-align: left;">${pLam.descripcion}</td>
                <td><strong>${cantLaminas}</strong></td>
                <td style="width: 120px;">$${pLam.precio.toFixed(2)}</td>
            </tr>
        `;

        const tituloTablaSuspendido = soloEstructura
            ? 'CÁLCULO CIELO RASO SUSPENDIDO (SOLO ESTRUCTURA)'
            : 'CÁLCULO CIELO RASO SUSPENDIDO (1.20x0.60)';

        const total = (cantLaminas * pLam.precio) + (cantPrincipal * pPrin.precio) + 
                    (cantSecundario * pSec.precio) + (cantAngulo * pAng.precio);

        htmlTabla = `
            <tr><td colspan="5" style="background-color: #e2e8f0; font-weight: bold; color: #1a4472;">${tituloTablaSuspendido}</td></tr>
            ${htmlLaminasSuspendido}
            <tr>
                <td><strong>Perfil Principal</strong></td>
                <td>3015002</td>
                <td style="text-align: left;">${pPrin.descripcion}</td>
                <td><strong>${cantPrincipal}</strong></td>
                <td style="width: 120px;">$${pPrin.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Perfil Secundario</strong></td>
                <td>3015004</td>
                <td style="text-align: left;">${pSec.descripcion}</td>
                <td><strong>${cantSecundario}</strong></td>
                <td style="width: 120px;">$${pSec.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Perfil Ángulo</strong></td>
                <td>3015008</td>
                <td style="text-align: left;">${pAng.descripcion}</td>
                <td><strong>${cantAngulo}</strong></td>
                <td style="width: 120px;">$${pAng.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td colspan="4" style="text-align: right;"><strong>ESTIMADO TOTAL:</strong></td>
                <td><strong>$${total.toFixed(2)}</strong></td>
            </tr>
        `;
    } else {
        const anchoArea = alto; 
        const largoArea = largo;
        const rendimientoLamina = 2.976;
        const largoPerfil = 3.0;

        const cantLaminasCielo = Math.ceil(area / rendimientoLamina);
        const cantRielCielo = Math.ceil(((anchoArea + largoArea) / largoPerfil) * 2);
        const cantParalCielo = Math.ceil((largoArea / largoPerfil) * (anchoArea / 1.20));
        const cantOmega = Math.ceil((anchoArea / largoPerfil) * (largoArea / 0.40));

        ultimosCalculos = { cantParal: cantParalCielo, cantOmega: cantOmega, cantRiel: cantRielCielo, cantLaminas: cantLaminasCielo, soloEstructura: false };

        const pLaminasC = obtenerDatosProducto('3020001');
        const pRielC = obtenerDatosProducto('3020100');
        const pParalC = obtenerDatosProducto('3020101');
        const pOmega = obtenerDatosProducto('3020102');
        const pTornilloEst = obtenerDatosProducto('1854067');
        const pTornilloLam = obtenerDatosProducto('1854068');

        const cantPaqEstructuralCielo = Math.ceil((area * 15 * 1.1) / 75);
        const cantPaqLamineroCielo = Math.ceil((area * 14 * 1.1) / 12);

        let subtotalTornillosCielo = 0;
        let htmlTornillosCielo = '';

        if (incluirTornillos) {
            subtotalTornillosCielo = (cantPaqEstructuralCielo * pTornilloEst.precio) + (cantPaqLamineroCielo * pTornilloLam.precio);
            htmlTornillosCielo = `
                <tr>
                    <td><strong>Tornillo Estructural</strong></td>
                    <td>1854067</td>
                    <td style="text-align: left;">${pTornilloEst.descripcion}</td>
                    <td><strong>${cantPaqEstructuralCielo} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloEst.precio.toFixed(2)}</td>
                </tr>
                <tr>
                    <td><strong>Tornillo Laminero</strong></td>
                    <td>1854068</td>
                    <td style="text-align: left;">${pTornilloLam.descripcion}</td>
                    <td><strong>${cantPaqLamineroCielo} paq</strong></td>
                    <td style="width: 120px;">$${pTornilloLam.precio.toFixed(2)}</td>
                </tr>
            `;
        }

        const totalCielo = (cantLaminasCielo * pLaminasC.precio) + 
                           (cantRielCielo * pRielC.precio) + 
                           (cantParalCielo * pParalC.precio) + 
                           (cantOmega * pOmega.precio) + 
                           subtotalTornillosCielo;

        htmlTabla = `
            <tr><td colspan="5" style="background-color: #e2e8f0; font-weight: bold; color: #1a4472;">CÁLCULO CIELO RASO DRYWALL</td></tr>
            <tr>
                <td><strong>Laminas</strong></td>
                <td>3020001</td>
                <td style="text-align: left;">${pLaminasC.descripcion}</td>
                <td><strong>${cantLaminasCielo}</strong></td>
                <td style="width: 120px;">$${pLaminasC.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Riel</strong></td>
                <td>3020100</td>
                <td style="text-align: left;">${pRielC.descripcion}</td>
                <td><strong>${cantRielCielo}</strong></td>
                <td style="width: 120px;">$${pRielC.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Paral</strong></td>
                <td>3020101</td>
                <td style="text-align: left;">${pParalC.descripcion}</td>
                <td><strong>${cantParalCielo}</strong></td>
                <td style="width: 120px;">$${pParalC.precio.toFixed(2)}</td>
            </tr>
            <tr>
                <td><strong>Omega</strong></td>
                <td>3020102</td>
                <td style="text-align: left;">${pOmega.descripcion}</td>
                <td><strong>${cantOmega}</strong></td>
                <td style="width: 120px;">$${pOmega.precio.toFixed(2)}</td>
            </tr>
            ${htmlTornillosCielo}
            <tr>
                <td colspan="4" style="text-align: right;"><strong>ESTIMADO TOTAL:</strong></td>
                <td><strong>$${totalCielo.toFixed(2)}</strong></td>
            </tr>
        `;
    }

    htmlTabla += `
        <tr>
            <td colspan="5">
                <div class="nota-asesor">
                    💡 <strong>¡Importante!</strong> Consulta con el asesor la disponibilidad en inventario para procesar tu compra.
                </div>
            </td>
        </tr>
    `;

    document.getElementById('tabla-cuerpo').innerHTML = htmlTabla;
    document.getElementById('seccion-calculo').classList.add('hidden');
    document.getElementById('seccion-resultados').classList.remove('hidden');
}

function verEsquemaVisual() {
    const tituloEsquema = document.getElementById('titulo-esquema');
    const canvas = document.getElementById('canvas-esquema');
    const ctx = canvas.getContext('2d');
    const leyendaContainer = document.getElementById('leyenda-esquema');

    const alto = parseFloat(document.getElementById('alto').value) || 2.5;
    const largo = parseFloat(document.getElementById('largo').value) || 3.0;
    const soloEstructura = Boolean(ultimosCalculos.soloEstructura);

    document.getElementById('seccion-resultados').classList.add('hidden');
    document.getElementById('seccion-esquema').classList.remove('hidden');

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradFondo = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradFondo.addColorStop(0, '#f8fafc');
    gradFondo.addColorStop(1, '#eef2f6');
    ctx.fillStyle = gradFondo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cos30 = Math.cos(Math.PI / 6);
    const sin30 = Math.sin(Math.PI / 6);
    const esPared = tipoActual === 'pared';

    // Calculamos el rango real en unidades isométricas para ajustar escala y centrado
    const minU = -0.25;
    const maxU = largo + 0.25;
    const minV = esPared ? -0.25 : -0.25;
    const maxV = esPared ? 0.45 : alto + 0.25;
    const profZ = esPared ? Math.min(alto, 2.6) * 0.72 : 0.45;

    const esq = [
        { u: minU, v: minV, z: 0 },
        { u: maxU, v: minV, z: 0 },
        { u: maxU, v: maxV, z: 0 },
        { u: minU, v: maxV, z: 0 },
        { u: minU, v: minV, z: profZ },
        { u: maxU, v: minV, z: profZ },
        { u: maxU, v: maxV, z: profZ },
        { u: minU, v: maxV, z: profZ }
    ];

    let rawMinX = Infinity, rawMaxX = -Infinity, rawMinY = Infinity, rawMaxY = -Infinity;
    esq.forEach(p => {
        const rx = (p.u - p.v) * cos30;
        const ry = (p.u + p.v) * sin30 - p.z;
        if (rx < rawMinX) rawMinX = rx;
        if (rx > rawMaxX) rawMaxX = rx;
        if (ry < rawMinY) rawMinY = ry;
        if (ry > rawMaxY) rawMaxY = ry;
    });

    const spanX = Math.max(rawMaxX - rawMinX, 0.5);
    const spanY = Math.max(rawMaxY - rawMinY, 0.5);

    const availW = canvas.width - 110;
    const availH = canvas.height - 95;
    const maxScale = esPared ? 64 : 96;
    const scale = Math.min(availW / spanX, availH / spanY, maxScale);

    const centerRawX = (rawMinX + rawMaxX) / 2;
    const centerRawY = (rawMinY + rawMaxY) / 2;
    const targetCenterX = canvas.width / 2;
    const targetCenterY = (canvas.height - 28) / 2;

    const originX = targetCenterX - centerRawX * scale;
    const originY = targetCenterY - centerRawY * scale;

    function aIso(u, v, z = 0) {
        return {
            x: originX + (u - v) * cos30 * scale,
            y: originY + (u + v) * sin30 * scale - (z * scale)
        };
    }

    function trazarLineaIso(p1, p2, color, grosor = 2, dash = []) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = grosor;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.restore();
    }

    function rellenarPoligonoIso(puntos, fillColor, strokeColor = null, grosor = 1.4) {
        if (!puntos.length) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(puntos[0].x, puntos[0].y);
        for (let i = 1; i < puntos.length; i++) {
            ctx.lineTo(puntos[i].x, puntos[i].y);
        }
        ctx.closePath();
        if (fillColor) {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = grosor;
            ctx.stroke();
        }
        ctx.restore();
    }

    function dibujarParalVolumen(u, zAltura, ala = 0.09) {
        const p0 = aIso(u - ala * 0.5, 0, 0);
        const p1 = aIso(u + ala * 0.5, 0, 0);
        const p2 = aIso(u + ala * 0.5, 0, zAltura);
        const p3 = aIso(u - ala * 0.5, 0, zAltura);
        rellenarPoligonoIso([p0, p1, p2, p3], '#f59e0b', '#b45309', 1.2);

        const lat0 = aIso(u + ala * 0.5, 0, 0);
        const lat1 = aIso(u + ala * 0.5, ala * 0.7, 0);
        const lat2 = aIso(u + ala * 0.5, ala * 0.7, zAltura);
        const lat3 = aIso(u + ala * 0.5, 0, zAltura);
        rellenarPoligonoIso([lat0, lat1, lat2, lat3], '#d97706', '#92400e', 1);
    }

    function dibujarRielVolumen(uInicio, uFin, zBase, espesorCanal = 0.14, alturaPestana = 0.08) {
        const b0 = aIso(uInicio, 0, zBase);
        const b1 = aIso(uFin, 0, zBase);
        const b2 = aIso(uFin, espesorCanal, zBase);
        const b3 = aIso(uInicio, espesorCanal, zBase);
        rellenarPoligonoIso([b0, b1, b2, b3], '#1e3a8a', '#001a40', 1.5);

        const f0 = aIso(uInicio, 0, zBase);
        const f1 = aIso(uFin, 0, zBase);
        const f2 = aIso(uFin, 0, zBase + alturaPestana);
        const f3 = aIso(uInicio, 0, zBase + alturaPestana);
        rellenarPoligonoIso([f0, f1, f2, f3], '#0f294a', '#001a40', 1.2);
    }

    if (tipoActual === 'pared') {
        tituloEsquema.innerText = 'Esquema Isométrico: Pared con Drywall';
        const cantParal = ultimosCalculos.cantParal > 0 ? ultimosCalculos.cantParal : 6;

        const sh0 = aIso(0, -0.05, 0);
        const sh1 = aIso(largo, -0.05, 0);
        const sh2 = aIso(largo, 0.35, 0);
        const sh3 = aIso(0, 0.35, 0);
        rellenarPoligonoIso([sh0, sh1, sh2, sh3], 'rgba(15, 23, 42, 0.12)', null);

        dibujarRielVolumen(0, largo, 0, 0.16, 0.09);
        dibujarRielVolumen(0, largo, profZ, 0.16, -0.09);

        for (let i = 0; i < cantParal; i++) {
            const u = cantParal === 1 ? largo / 2 : (i * largo) / (cantParal - 1);
            dibujarParalVolumen(u, profZ, 0.08);
        }

        const lamU0 = largo * 0.62;
        const lamU1 = largo;
        const l0 = aIso(lamU0, 0.08, 0.02);
        const l1 = aIso(lamU1, 0.08, 0.02);
        const l2 = aIso(lamU1, 0.08, profZ - 0.02);
        const l3 = aIso(lamU0, 0.08, profZ - 0.02);
        rellenarPoligonoIso([l0, l1, l2, l3], 'rgba(255, 255, 255, 0.42)', 'rgba(100, 116, 139, 0.55)', 1.2);

        const sepTexto = alto > 3 ? '0.41 m' : '0.61 m';
        ctx.fillStyle = '#001a40';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Largo: ${largo} m  |  Alto: ${alto} m  |  Área: ${(largo * alto).toFixed(2)} m²  |  Sep. parales: ${sepTexto}`, canvas.width / 2, canvas.height - 14);

        leyendaContainer.innerHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Riel Superior e Inferior (Total: ${ultimosCalculos.cantRiel || 2})</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#d97706;"></span> Paral Vertical 3D (Total: ${cantParal})</div>
        `;

    } else if (tipoActual === 'cielo_suspendido') {
        tituloEsquema.innerText = soloEstructura
            ? 'Esquema Isométrico: Cielo Raso Suspendido (Solo Estructura)'
            : 'Esquema Isométrico: Cielo Raso Suspendido (1.20×0.60)';

        const elevacion = soloEstructura ? 0.42 : 0.34;
        const c00 = aIso(0, 0, elevacion);
        const cL0 = aIso(largo, 0, elevacion);
        const cLA = aIso(largo, alto, elevacion);
        const c0A = aIso(0, alto, elevacion);

        const s00 = aIso(0, 0, 0);
        const sL0 = aIso(largo, 0, 0);
        const sLA = aIso(largo, alto, 0);
        const s0A = aIso(0, alto, 0);
        rellenarPoligonoIso([s00, sL0, sLA, s0A], 'rgba(15, 23, 42, 0.09)', null);

        if (!soloEstructura) {
            rellenarPoligonoIso([c00, cL0, cLA, c0A], 'rgba(255, 255, 255, 0.82)', null);
        }

        const modU = 1.20;
        const modV = 0.60;

        for (let u = modU; u < largo; u += modU) {
            trazarLineaIso(aIso(u, 0, elevacion), aIso(u, alto, elevacion), '#64748b', soloEstructura ? 2.8 : 1.8);
        }
        for (let v = modV; v < alto; v += modV) {
            trazarLineaIso(aIso(0, v, elevacion), aIso(largo, v, elevacion), '#2563eb', soloEstructura ? 2.2 : 1.4, soloEstructura ? [] : [4, 3]);
        }

        trazarLineaIso(c00, cL0, '#001a40', 4.2);
        trazarLineaIso(cL0, cLA, '#001a40', 4.2);
        trazarLineaIso(cLA, c0A, '#001a40', 4.2);
        trazarLineaIso(c0A, c00, '#001a40', 4.2);

        if (soloEstructura) {
            for (let u = 0.6; u < largo; u += 1.2) {
                for (let v = 0.6; v < alto; v += 1.2) {
                    const baseP = aIso(u, v, elevacion);
                    trazarLineaIso(baseP, { x: baseP.x, y: baseP.y - 18 }, '#94a3b8', 1.5, [2, 2]);
                }
            }
        }

        ctx.fillStyle = '#001a40';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const modoTxt = soloEstructura ? 'Solo Estructura (Sin Láminas)' : 'Estructura + Láminas 1.20×0.60';
        ctx.fillText(`${modoTxt}  |  Ancho: ${alto} m × Largo: ${largo} m (${(alto * largo).toFixed(2)} m²)`, canvas.width / 2, canvas.height - 14);

        leyendaContainer.innerHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Perfil Ángulo (Total: ${ultimosCalculos.cantRiel || 0})</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#64748b;"></span> Perfil Principal (Total: ${ultimosCalculos.cantParal || 0})</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#2563eb;"></span> Perfil Secundario (Total: ${ultimosCalculos.cantOmega || 0})</div>
        `;

    } else {
        tituloEsquema.innerText = 'Esquema Isométrico: Cielo Raso Drywall';
        const cantParal = ultimosCalculos.cantParal > 0 ? ultimosCalculos.cantParal : 4;
        const cantOmega = ultimosCalculos.cantOmega > 0 ? ultimosCalculos.cantOmega : 8;
        const elevacion = 0.34;

        const d00 = aIso(0, 0, elevacion);
        const dL0 = aIso(largo, 0, elevacion);
        const dLA = aIso(largo, alto, elevacion);
        const d0A = aIso(0, alto, elevacion);

        const p00 = aIso(0, 0, 0);
        const pL0 = aIso(largo, 0, 0);
        const pLA = aIso(largo, alto, 0);
        const p0A = aIso(0, alto, 0);
        rellenarPoligonoIso([p00, pL0, pLA, p0A], 'rgba(15, 23, 42, 0.09)', null);

        rellenarPoligonoIso([d00, dL0, dLA, d0A], 'rgba(255, 255, 255, 0.82)', null);

        for (let i = 0; i < cantParal; i++) {
            const v = cantParal === 1 ? alto / 2 : (i * alto) / (cantParal - 1);
            trazarLineaIso(aIso(0, v, elevacion), aIso(largo, v, elevacion), '#d97706', 3);
        }

        for (let i = 0; i < cantOmega; i++) {
            const u = cantOmega === 1 ? largo / 2 : (i * largo) / (cantOmega - 1);
            trazarLineaIso(aIso(u, 0, elevacion), aIso(u, alto, elevacion), '#2563eb', 2);
        }

        trazarLineaIso(d00, dL0, '#001a40', 4.2);
        trazarLineaIso(dL0, dLA, '#001a40', 4.2);
        trazarLineaIso(dLA, d0A, '#001a40', 4.2);
        trazarLineaIso(d0A, d00, '#001a40', 4.2);

        ctx.fillStyle = '#001a40';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Ancho: ${alto} m × Largo: ${largo} m  |  Área: ${(alto * largo).toFixed(2)} m²`, canvas.width / 2, canvas.height - 14);

        leyendaContainer.innerHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Riel Marco (Total: ${ultimosCalculos.cantRiel || 0})</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#d97706;"></span> Paral (Total: ${cantParal})</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#2563eb;"></span> Omega (Total: ${cantOmega})</div>
        `;
    }
}

function volverResultados() {
    document.getElementById('seccion-esquema').classList.add('hidden');
    document.getElementById('seccion-resultados').classList.remove('hidden');
}

function registrarUsoEnGoogleSheets(proyecto) {
    const urlScriptApp = "https://script.google.com/macros/s/AKfycbye2stKEpDnShv-dVjcJ6sBSf8qN7x4xqTgsm8PY_0lq9zbEv0KP_-445wbJpP5tXly/exec";
    const iframeId = 'hidden-sheet-iframe';
    let iframe = document.getElementById(iframeId);
    
    if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = iframeId;
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
    }
    
    iframe.src = `${urlScriptApp}?proyecto=${encodeURIComponent(proyecto)}&nocache=${new Date().getTime()}`;
}

function exportarEsquemaPDF() {
    const canvas = document.getElementById('canvas-esquema');
    const titulo = document.getElementById('titulo-esquema').innerText;
    
    const cantRielesFinal = ultimosCalculos.cantRiel > 0 ? ultimosCalculos.cantRiel : 2;
    const cantParalesFinal = ultimosCalculos.cantParal > 0 ? ultimosCalculos.cantParal : 0;
    const cantOmegaFinal = ultimosCalculos.cantOmega > 0 ? ultimosCalculos.cantOmega : 0;

    let leyendaHTML = '';

    if (tipoActual === 'pared') {
        leyendaHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Riel Superior e Inferior (Total: ${cantRielesFinal} unidades)</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#d97706;"></span> Paral Vertical (Total: ${cantParalesFinal} unidades)</div>
        `;
    } else if (tipoActual === 'cielo_suspendido') {
        leyendaHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Perfil Ángulo (Total: ${cantRielesFinal} unidades)</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#64748b;"></span> Perfil Principal (Total: ${cantParalesFinal} unidades)</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#2563eb;"></span> Perfil Secundario (Total: ${cantOmegaFinal} unidades)</div>
        `;
    } else {
        leyendaHTML = `
            <div class="leyenda-item"><span class="punto-color" style="background:#001a40;"></span> Riel (Marco) (Total: ${cantRielesFinal} unidades)</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#d97706;"></span> Paral (Total: ${cantParalesFinal} unidades)</div>
            <div class="leyenda-item"><span class="punto-color" style="background:#2563eb;"></span> Omega (Total: ${cantOmegaFinal} unidades)</div>
        `;
    }

    const imagenDataURL = canvas.toDataURL('image/png');
    const ventanaPDF = window.open('', '_blank');
    
    ventanaPDF.document.write(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>${titulo}</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; color: #001a40; margin: 20px; }
                h2 { margin-bottom: 5px; }
                .subtitulo { font-size: 14px; color: #555; margin-bottom: 20px; }
                img { max-width: 100%; height: auto; border: 1px solid #ccc; box-shadow: 0px 4px 6px rgba(0,0,0,0.1); margin-bottom: 20px; }
                .leyenda-container { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; margin-top: 15px; }
                .leyenda-item { display: flex; align-items: center; font-size: 13px; font-weight: bold; }
                .punto-color { width: 12px; height: 12px; display: inline-block; margin-right: 6px; border-radius: 2px; }
                @media print { body { margin: 0; } button { display: none; } }
            </style>
        </head>
        <body>
            <h2>${titulo}</h2>
            <div class="subtitulo">Presupuesto y Distribución Técnica de Materiales</div>
            <div><img src="${imagenDataURL}" alt="Esquema Técnico Drywall"></div>
            <div class="leyenda-container">${leyendaHTML}</div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `);
    
    ventanaPDF.document.close();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker registrado'))
      .catch(err => console.error('Error SW:', err));
  });
}
