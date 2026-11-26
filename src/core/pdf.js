// Generador de PDF mínimo, sin dependencias externas.
//
// Solo necesita lo que usa la factura: A4 en milímetros, la fuente base Helvetica con
// codificación WinAnsi (válida para los acentos del español) y saltos de página. Se
// escribe a mano porque el proyecto no debe arrastrar librerías de saneado ni de
// renderizado HTML; además así el archivo pesa unos pocos kilobytes.
//
// Estructura de un PDF: cabecera, objetos (catálogo, páginas, fuente, contenido de cada
// página), tabla de referencia cruzada (xref) con el desplazamiento en bytes de cada
// objeto y trailer.

const PT_POR_MM = 72 / 25.4;
const ANCHO_MM = 210;
const ALTO_MM = 297;
const ANCHO_PX = Math.round(ANCHO_MM * PT_POR_MM * 100) / 100; // 595.28
const ALTO_PX = Math.round(ALTO_MM * PT_POR_MM * 100) / 100; // 841.89

// Pares (punto de código Unicode → byte WinAnsi) que no coinciden con Latin-1.
const WINANSI = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85, 0x2020: 0x86,
  0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a, 0x2039: 0x8b, 0x0152: 0x8c,
  0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95,
  0x2013: 0x96, 0x2014: 0x97, 0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b,
  0x0153: 0x9c, 0x017e: 0x9e, 0x0178: 0x9f,
};

// Convierte texto Unicode en la cadena de bytes Latin-1/WinAnsi que admite la fuente.
const codificar = (texto) => {
  let salida = '';
  for (const caracter of String(texto ?? '')) {
    const codigo = caracter.codePointAt(0);
    if (WINANSI[codigo] !== undefined) salida += String.fromCharCode(WINANSI[codigo]);
    else if (codigo <= 0xff) salida += caracter;
    else if (codigo >= 0x2000 && codigo <= 0x206f) salida += ' '; // guiones y comillas raras
    else salida += '?';
  }
  return salida;
};

// Dentro de un literal () hay que escapar backslash y paréntesis.
const escapar = (texto) => codificar(texto).replace(/([\\()])/g, '\\$1').replace(/[\r\n]+/g, ' ');

// Ancho aproximado de Helvetica: los dígitos y las mayúsculas miden 0.55 em, las
// minúsculas 0.5 em. Con 0.52 se acierta sin necesidad de tablas de métricas.
const anchoEstimado = (texto, tamaño) => String(texto).length * tamaño * 0.52;

const NUM = (valor) => (Math.round(valor * 100) / 100).toFixed(2);

export class DocumentoPdf {
  constructor({ tamano = 'a4' } = {}) {
    this.ancho = tamano === 'carta' ? 612 : ANCHO_PX;
    this.alto = tamano === 'carta' ? 792 : ALTO_PX;
    this.tamaño = 12;
    this.paginas = [[]];
  }

  get paginaActual() {
    return this.paginas[this.paginas.length - 1];
  }

  setFontSize(tamaño) {
    this.tamaño = Number(tamaño) || 12;
    return this;
  }

  // Ajusta el texto al ancho indicado (en milímetros) partiendo por espacios.
  splitTextToSize(texto, anchoMm) {
    const maximo = Math.max(1, Math.floor(anchoMm * PT_POR_MM / (this.tamaño * 0.52)));
    const lineas = [];
    for (const bruto of String(texto ?? '').split('\n')) {
      let palabras = bruto.split(/\s+/).filter(Boolean);
      let actual = '';
      for (const palabra of palabras) {
        const prueba = actual ? `${actual} ${palabra}` : palabra;
        if (prueba.length > maximo && actual) {
          lineas.push(actual);
          actual = palabra;
        } else {
          actual = prueba;
        }
      }
      lineas.push(actual || '');
    }
    return lineas;
  }

  // coords en milímetros desde la esquina superior izquierda, como en las facturas
  text(contenido, xMm, yMm) {
    const lineas = Array.isArray(contenido) ? contenido : [contenido];
    const x = Number(xMm) * PT_POR_MM;
    let y = this.alto - Number(yMm) * PT_POR_MM;
    const salto = this.tamaño * 1.25;
    this.paginaActual.push(`BT /F1 ${NUM(this.tamaño)} Tf 1 0 0 1 ${NUM(x)} ${NUM(y)} Tm (${escapar(lineas[0])}) Tj ET`);
    for (let i = 1; i < lineas.length; i += 1) {
      y -= salto;
      this.paginaActual.push(`BT /F1 ${NUM(this.tamaño)} Tf 1 0 0 1 ${NUM(x)} ${NUM(y)} Tm (${escapar(lineas[i])}) Tj ET`);
    }
    return this;
  }

  addPage() {
    this.paginas.push([]);
    return this;
  }

  // Ensambla el archivo devolviendo una cadena de bytes Latin-1 (un char = un byte).
  toString() {
    const total = this.paginas.length;
    // ids: 1 catálogo, 2 páginas, 3 fuente, y por página (4 + 2i) hoja, (5 + 2i) contenido
    const hojas = this.paginas.map((_, i) => `${4 + i * 2} 0 R`).join(' ');
    const objetos = [];
    objetos[1] = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
    objetos[2] = `2 0 obj\n<< /Type /Pages /Kids [${hojas}] /Count ${total} >>\nendobj\n`;
    objetos[3] = `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`;
    this.paginas.forEach((orden, i) => {
      const idHoja = 4 + i * 2;
      const idContenido = 5 + i * 2;
      const flujo = `${orden.join('\n')}\n`;
      objetos[idHoja] = `${idHoja} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${NUM(this.ancho)} ${NUM(this.alto)}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${idContenido} 0 R >>\nendobj\n`;
      objetos[idContenido] = `${idContenido} 0 obj\n<< /Length ${flujo.length} >>\nstream\n${flujo}endstream\nendobj\n`;
    });

    const cabecera = `%PDF-1.4\n% generado por Centinela · sin dependencias externas\n`;
    let cuerpo = cabecera;
    const desplazamientos = [];
    for (let id = 1; id < objetos.length; id += 1) {
      desplazamientos[id] = cuerpo.length;
      cuerpo += objetos[id];
    }
    const cantidad = objetos.length; // objetos escritos + el libre (id 0)
    let xref = `xref\n0 ${cantidad}\n0000000000 65535 f \n`;
    for (let id = 1; id < cantidad; id += 1) {
      xref += `${String(desplazamientos[id]).padStart(10, '0')} 00000 n \n`;
    }
    const inicio = cuerpo.length;
    const trailer = `trailer\n<< /Size ${cantidad} /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF\n`;
    return `${cuerpo}${xref}${trailer}`;
  }

  toBytes() {
    const texto = this.toString();
    const bytes = new Uint8Array(texto.length);
    for (let i = 0; i < texto.length; i += 1) bytes[i] = texto.charCodeAt(i) & 0xff;
    return bytes;
  }

  // Descarga en el navegador; en Node se usa toBytes() con fs.writeFile.
  save(nombre = 'documento.pdf') {
    if (typeof window === 'undefined' || typeof document === 'undefined') return this.toBytes();
    const blob = new Blob([this.toBytes()], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
    return nombre;
  }
}

export const crearDocumento = (opciones) => new DocumentoPdf(opciones);
export default DocumentoPdf;
