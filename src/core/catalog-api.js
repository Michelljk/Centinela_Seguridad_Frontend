import { apiRequest } from './api.js';
import { products, categories, img } from './data.js';
import { state } from './state.js';
import { render } from './router.js';

// Catálogo y categorías servidos por PostgreSQL.
//
// Los datos sembrados en la base no traen descripción larga, especificaciones ni
// fotografía: se conservan los de la maqueta cuando el identificador o el nombre
// coinciden y, para productos nuevos, se elige una imagen de respaldo por categoría.
// Así la tienda se ve completa mientras el equipo alimenta `productos.imagen` desde
// el panel de vendedor, que ya sube archivos reales a /api/uploads.

const RESPALDO_POR_ID = new Map(products.map((p) => [p.id, p]));
const IMAGEN_POR_CATEGORIA = new Map(products.map((p) => [p.category, p.image]));
const IMAGEN_POR_NOMBRE = new Map(products.map((p) => [p.name.trim().toLowerCase(), p]));
const IMAGEN_POR_DEFECTO = products[0]?.image ?? img('photo-1498050108023-c5249f4df085');

// Categorías reales: [{ id, name }]. Alimenta los selectores del formulario de producto.
export const categoriasAPI = [];

export const idCategoria = (nombre) => {
  const buscada = String(nombre ?? '').trim().toLowerCase();
  return categoriasAPI.find((c) => c.name.toLowerCase() === buscada)?.id ?? null;
};

export const nombreCategoria = (id) => categoriasAPI.find((c) => c.id === Number(id))?.name ?? null;

const imagenDe = (producto, maqueta) => {
  if (producto.image) return producto.image;
  if (maqueta?.image) return maqueta.image;
  return IMAGEN_POR_CATEGORIA.get(producto.category) ?? IMAGEN_POR_DEFECTO;
};

function mapear(producto) {
  const maqueta = RESPALDO_POR_ID.get(Number(producto.id))
    ?? IMAGEN_POR_NOMBRE.get(String(producto.name ?? '').trim().toLowerCase());
  const categoria = producto.category ?? maqueta?.category ?? 'Tecnología';
  const stock = Number(producto.stock ?? 0);
  return {
    id: Number(producto.id),
    name: producto.name,
    price: Number(producto.price ?? 0),
    stock,
    // El catálogo público ya excluye lo pausado; 'agotado' se muestra igual.
    status: producto.status ?? (stock > 0 ? 'publicado' : 'agotado'),
    category: categoria,
    seller: producto.seller ?? 'TechMarket',
    sellerId: producto.sellerId ?? null,
    categoryId: producto.categoryId ?? idCategoria(categoria),
    description: producto.description || maqueta?.description || 'Producto disponible en el catálogo de TechMarket.',
    image: imagenDe({ ...producto, category: categoria }, maqueta),
    rating: producto.rating === null || producto.rating === undefined ? '—' : Number(producto.rating).toFixed(1),
    reviews: Number(producto.reviews ?? 0),
    oldPrice: maqueta?.oldPrice ?? null,
    tag: stock === 0 ? 'Agotado' : (maqueta?.tag ?? null),
    specs: maqueta?.specs ?? [],
    creado: producto.createdAt ?? null,
  };
}

// El backend pagina: se leen todas las páginas (con tope) para no ocultar productos.
async function leerCatalogo() {
  const primera = await apiRequest('/products?limit=50&page=1');
  if (!Array.isArray(primera.products)) throw new Error('Respuesta de catálogo incorrecta.');
  const filas = [...primera.products];
  const total = Number(primera.total ?? filas.length);
  const paginas = Number(primera.pages ?? 1);
  for (let pagina = 2; pagina <= Math.min(paginas, 10); pagina += 1) {
    const siguiente = await apiRequest(`/products?limit=50&page=${pagina}`);
    filas.push(...(siguiente.products ?? []));
    if (filas.length >= total) break;
  }
  return filas;
}

export async function sincronizarCategorias() {
  try {
    const datos = await apiRequest('/products/categories');
    const lista = (datos.categories ?? [])
      .map((c) => ({ id: Number(c.id ?? c.categoryId), name: c.name ?? c.nombre }))
      .filter((c) => c.id && c.name);
    if (!lista.length) return 0;
    categoriasAPI.splice(0, categoriasAPI.length, ...lista);
    // `categories` de data.js alimenta filtros y selectores: se mantiene sincronizado.
    categories.splice(0, categories.length, ...lista.map((c) => c.name));
    return lista.length;
  } catch (error) {
    console.warn('Sin categorías del backend:', error.message);
    return 0;
  }
}

// Solo se pueden comprar los IDs publicados por PostgreSQL.
export async function synchronizeCatalog() {
  try {
    const filas = await leerCatalogo();
    const sincronizados = filas.map(mapear);
    if (!sincronizados.length) throw new Error('El catálogo está vacío.');
    products.splice(0, products.length, ...sincronizados);

    // El carrito y la selección no pueden apuntar a productos retirados.
    const disponibles = new Map(sincronizados.map((p) => [p.id, p]));
    state.cart = state.cart.map((linea) => disponibles.get(Number(linea.id))).filter(Boolean);
    state.selected = disponibles.get(Number(state.selected?.id)) ?? sincronizados[0] ?? null;
    state.catalogSynced = true;
  } catch (error) {
    state.catalogSynced = false;
    console.warn('No se pudo actualizar el catálogo desde PostgreSQL:', error.message);
  }
  render();
}
