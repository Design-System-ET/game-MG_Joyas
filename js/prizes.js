/* ============================================================
   CONFIGURACIÓN DE PREMIOS - MG Joyas
   Patrón: Intenta de Nuevo alternando con premios reales
   Paleta: verde oliva + rosa
   ============================================================ */

const PRIZES = [
  {
    id: 0,
    label: 'Intenta de Nuevo',
    description: '¡Mejor suerte la próxima vez!',
    color: '#FFCEE8',        // Rosa claro (brand)
    textColor: '#D090A0',
    weight: 18,
    emoji: '🔄',
    code: null,
    isWin: false
  },
  {
    id: 1,
    label: '5% OFF',
    description: '5% de descuento en tu próxima compra',
    color: '#7A8C30',        // Verde oliva claro
    textColor: '#FFFFFF',
    weight: 2,
    emoji: '✨',
    code: 'RULETA5',
    isWin: true
  },
  {
    id: 2,
    label: 'Intenta de Nuevo',
    description: '¡Mejor suerte la próxima vez!',
    color: '#FFCEE8',
    textColor: '#D090A0',
    weight: 18,
    emoji: '🔄',
    code: null,
    isWin: false
  },
  {
    id: 3,
    label: '10% OFF',
    description: '10% de descuento en toda la tienda',
    color: '#4D5C04',        // Verde oliva (color principal)
    textColor: '#FFFFFF',
    weight: 3,
    emoji: '💎',
    code: 'RULETA10',
    isWin: true
  },
  {
    id: 4,
    label: 'Intenta de Nuevo',
    description: '¡Mejor suerte la próxima vez!',
    color: '#FFCEE8',
    textColor: '#D090A0',
    weight: 18,
    emoji: '🔄',
    code: null,
    isWin: false
  },
  {
    id: 5,
    label: 'Envío Gratis',
    description: 'Envío gratis sin mínimo de compra',
    color: '#F78DA7',        // Rosa (acento secundario)
    textColor: '#FFFFFF',
    weight: 5,
    emoji: '📦',
    code: 'ENVIOFREE',
    isWin: true
  },
  {
    id: 6,
    label: 'Intenta de Nuevo',
    description: '¡Mejor suerte la próxima vez!',
    color: '#FFCEE8',
    textColor: '#D090A0',
    weight: 18,
    emoji: '🔄',
    code: null,
    isWin: false
  },
  {
    id: 7,
    label: 'Llavero Exclusivo',
    description: 'Llavero de edición limitada',
    color: '#C89050',        // Dorado/ocre cálido (complementa verde+rosa)
    textColor: '#FFFFFF',
    weight: 7,
    emoji: '🔑',
    code: 'LLAVERO',
    isWin: true
  }
];

/**
 * Calcula el peso total de todos los premios
 */
function getTotalWeight() {
  return PRIZES.reduce((sum, p) => sum + p.weight, 0);
}

/**
 * Selecciona un premio aleatorio basado en pesos (weighted random)
 */
function selectPrize() {
  const totalWeight = getTotalWeight();
  let random = Math.random() * totalWeight;

  for (const prize of PRIZES) {
    random -= prize.weight;
    if (random <= 0) {
      return prize;
    }
  }

  return PRIZES[PRIZES.length - 1];
}

/**
 * Genera un código único para premios
 */
function generateCode(baseCode, userId = '') {
  const suffix = Date.now().toString(36).slice(-4).toUpperCase();
  return `${baseCode}${userId}${suffix}`;
}
