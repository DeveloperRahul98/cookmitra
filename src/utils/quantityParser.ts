const NON_SCALABLE = ['to taste', 'a pinch', 'as needed', 'for garnish', 'optional'];

function parseFraction(str: string): number | null {
  const match = str.match(/^(\d+)\/(\d+)$/);
  if (match) {
    return parseInt(match[1]) / parseInt(match[2]);
  }
  return null;
}

function parseNumber(str: string): number | null {
  const fraction = parseFraction(str);
  if (fraction !== null) return fraction;
  const decimal = parseFloat(str);
  if (!isNaN(decimal)) return decimal;
  return null;
}

function formatNumber(n: number): string {
  const fractions: [number, string][] = [
    [0.25, '1/4'], [0.33, '1/3'], [0.5, '1/2'],
    [0.67, '2/3'], [0.75, '3/4'],
  ];
  const whole = Math.floor(n);
  const frac = n - whole;

  for (const [val, repr] of fractions) {
    if (Math.abs(frac - val) < 0.05) {
      return whole > 0 ? `${whole} ${repr}` : repr;
    }
  }

  if (n === Math.round(n)) return String(Math.round(n));
  return n.toFixed(1);
}

export function scaleQuantity(quantity: string, originalServings: number, targetServings: number): string {
  if (originalServings === targetServings) return quantity;
  if (NON_SCALABLE.some(ns => quantity.toLowerCase().includes(ns))) return quantity;

  const ratio = targetServings / originalServings;

  // Range: "8-10"
  const rangeMatch = quantity.match(/^(\d+)\s*-\s*(\d+)(.*)$/);
  if (rangeMatch) {
    const low = Math.round(parseFloat(rangeMatch[1]) * ratio);
    const high = Math.round(parseFloat(rangeMatch[2]) * ratio);
    return `${low}-${high}${rangeMatch[3]}`;
  }

  // Number (possibly fraction) followed by rest: "2 cups", "1/2 tsp", "500g"
  const numMatch = quantity.match(/^(\d+\/\d+|\d+\.?\d*)\s*(.*)$/);
  if (numMatch) {
    const num = parseNumber(numMatch[1]);
    if (num !== null) {
      const scaled = num * ratio;
      const rest = numMatch[2];
      return `${formatNumber(scaled)}${rest ? ' ' + rest : ''}`.trim();
    }
  }

  return quantity;
}
