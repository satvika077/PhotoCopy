/**
 * Client-side price calculator — mirrors server logic in PrintJobContext.
 * Used anywhere a live price preview is needed.
 *
 * @param {object} config   - { copies, colorMode, sides, binding, pages }
 * @param {object} pricing  - { bwPerPage, colorPerPage, spiralBinding, stapling, doubleSidedDiscount }
 * @returns {object}        - { total, breakdown[] }
 */
export function calculatePrintPrice(config, pricing) {
  if (!config || !pricing) return { total: 0, breakdown: [] };

  const { copies = 1, colorMode = 'bw', sides = 'single', binding = 'none', pages = 1 } = config;
  const {
    bwPerPage = 1,
    colorPerPage = 5,
    spiralBinding = 30,
    stapling = 5,
    doubleSidedDiscount = 0,
  } = pricing;

  const breakdown = [];

  // Base page cost
  const ratePerPage = colorMode === 'color' ? colorPerPage : bwPerPage;
  const baseCost    = ratePerPage * pages * copies;
  breakdown.push({
    label: `${pages} pages × ${copies} ${copies === 1 ? 'copy' : 'copies'} (${colorMode === 'color' ? 'Color' : 'B&W'})`,
    amount: baseCost,
  });

  // Double-sided discount
  let discount = 0;
  if (sides === 'double' && doubleSidedDiscount > 0) {
    discount = baseCost * doubleSidedDiscount;
    breakdown.push({
      label: `Double-sided discount (${(doubleSidedDiscount * 100).toFixed(0)}%)`,
      amount: -discount,
    });
  }

  // Binding cost
  let bindingCost = 0;
  if (binding === 'spiral') {
    bindingCost = spiralBinding;
    breakdown.push({ label: 'Spiral binding', amount: bindingCost });
  } else if (binding === 'staple') {
    bindingCost = stapling;
    breakdown.push({ label: 'Stapling', amount: bindingCost });
  }

  const total = Math.max(0, Math.round((baseCost - discount + bindingCost) * 100) / 100);
  return { total, breakdown };
}
