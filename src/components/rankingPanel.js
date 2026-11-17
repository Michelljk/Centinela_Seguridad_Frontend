import { panel, horizontalBars } from './panel.js';
import { money, escapeHtml } from '../core/utils.js';
import { favorites } from '../core/dashboard-selectors.js';
const rankingBlock = ({ title, note, items, tone, emptyText }) =>
  `<div class="ranking-block">
    <div class="ranking-head"><h4>${escapeHtml(title)}</h4><span>${escapeHtml(note)}</span></div>
    ${items.length
      ? horizontalBars(
          items.map((item) => ({ label: item.name, value: item.units, note: `${item.units} u · ${money(item.revenue)}` })),
          tone,
        )
      : `<p class="muted">${escapeHtml(emptyText)}</p>`}
  </div>`;
const splitRanking = (records, catalog) => {
  const ranking = favorites(records, catalog);
  const half = Math.max(1, Math.ceil(ranking.length / 2));
  return { best: ranking.slice(0, half), worst: ranking.slice(half).reverse() };
};
export const rankingGrid = ({
  records,
  catalog,
  bestNote = 'Top del periodo',
  worstNote = 'Bajo desempeño',
  emptyBest = 'Sin ventas en el periodo.',
  emptyWorst = 'Todos vendieron en el periodo.',
}) => {
  const { best, worst } = splitRanking(records, catalog);
  return `<div class="ranking-grid">
    ${rankingBlock({ title: 'Más vendidos', note: bestNote, items: best, tone: 'tone-top', emptyText: emptyBest })}
    ${rankingBlock({ title: 'Menos vendidos', note: worstNote, items: worst, tone: 'tone-low', emptyText: emptyWorst })}
    <p class="ranking-footnote">El orden es por unidades vendidas, no por ingreso.</p>
  </div>`;
};
export const rankingPanel = ({
  title = 'Productos más y menos vendidos',
  subtitle,
  records,
  catalog,
  action,
  ...options
}) => {
  const units = records.reduce((sum, record) => sum + record.units, 0);
  return panel({
    title,
    subtitle: subtitle ?? `${units} unidades vendidas en el periodo`,
    action,
    className: 'panel-wide',
    content: rankingGrid({ records, catalog, ...options }),
  });
};
