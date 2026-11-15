import { apiRequest } from './api.js';
import { products, img } from './data.js';
import { state } from './state.js';
import { render } from './router.js';

// Solo se pueden comprar los IDs publicados por PostgreSQL.
export async function synchronizeCatalog() {
  try {
    const data = await apiRequest('/products');
    if (!Array.isArray(data.products)) throw new Error('Catálogo incorrecto.');
    const byId = new Map(products.map(p => [p.id, p]));
    const synced = data.products.filter(p => p.active && Number(p.stock) >= 0).map(p => ({
      ...(byId.get(Number(p.id)) || {
        category: 'Tecnología', seller: 'Tienda TechMarket', rating: '—', reviews: 0,
        image: img('photo-1498050108023-c5249f4df085'), description: 'Producto disponible en el catálogo.', specs: [],
      }),
      id: Number(p.id), name: p.name, price: Number(p.price), stock: Number(p.stock),
    }));
    products.splice(0, products.length, ...synced);
    state.cart = state.cart.map(c => products.find(p => p.id === c.id)).filter(Boolean);
    state.selected = products.find(p => p.id === state.selected?.id) || products[0] || null;
    state.catalogSynced = true;
  } catch (error) {
    state.catalogSynced = false;
    console.warn('No se pudo actualizar el catálogo desde PostgreSQL:', error.message);
  }
  render();
}
