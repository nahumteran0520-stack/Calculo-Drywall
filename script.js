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
            // Separa respetando comillas (por si los precios tienen coma decimal como "1,96")
            const columnas = linea.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, ''));
            // Busca la celda que contenga un código numérico de 6 a 8 dígitos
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
                    <td><strong>${cantPaqEstructural} paq</strong></td> <td style="width: 120px;">$${pTornilloEst.precio.toFixed(2)}</td>
                </tr>
                <tr>
                    <td><strong>Tornillo Laminero</strong></td>
                    <td>1854068</td>
                    <td style="text-align: left;">${pTornilloLam.descripcion}</td>
                    <td><strong>${cantPaqLamineroSimple} paq</strong></td> <td style="width: 120px;">$${pTornilloLam.precio.toFixed(2)}</td>
                </tr>
            `;

            htmlTornillosDoble = `
                <tr>
                    <td><strong>Tornillo Estructural</strong></td>
                    <td>1854067</td>
                    <td style="text-align: left;">${pTornilloEst.descripcion}</td>
                    <td><strong>${cantPaqEstructural} paq</strong></td> <td style="width: 120px;">$${pTornilloEst.precio.toFixed(2)}</td>
                </tr>
                <tr>
                    <td><strong>Tornillo Laminero (Doble)</strong></td>
                    <td>1854068</td>
                    <td style="text-align: left;">${pTornilloLam.descripcion}</td>
                    <td><strong>${cantPaqLamineroDoble} paq</strong></td> <td style="width: 120px;">$${pTornilloLam.precio.toFixed(2)}</td>
                </tr>
            `;
        }

        const totalSimple = (cantLaminasSimple * pLaminas.precio) + (cantRiel * pRiel.precio) + (cantParal * pParal.precio) + subtotalTornillosSimple;
        const totalDoble = (cantLaminasDobleCara * pLaminas.precio) + (cantRiel * pRiel.precio) + (cantParal * pParal.precio) + subtotalTornillosDoble;

        htmlTabla = `
            <tr><td colspan="5" style="background-color: #e2e8f0; font-weight: bold; color: #1a4472;">CÁLCULO NORMAL (
