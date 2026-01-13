// ============================================
// ELECTRICAL CALCULATIONS UTILITY
// ============================================

/**
 * Cálculos elétricos para projetos de instalações
 * Baseado nas normas NBR 5410 e IEC 60364
 */

// Resistividade do cobre a 20°C (Ω·mm²/m)
const COPPER_RESISTIVITY = 0.01724;

// Resistividade do alumínio a 20°C (Ω·mm²/m)
const ALUMINUM_RESISTIVITY = 0.02826;

// Fator de potência típico
const DEFAULT_POWER_FACTOR = 0.92;

// Tabela de capacidade de corrente para cabos de cobre (A)
// Isolação PVC, temperatura ambiente 30°C, instalação em eletroduto
const CABLE_CURRENT_CAPACITY = {
    '1.5': 15.5,
    '2.5': 21,
    '4': 28,
    '6': 36,
    '10': 50,
    '16': 68,
    '25': 89,
    '35': 111,
    '50': 134,
    '70': 171,
    '95': 207,
    '120': 239,
    '150': 272,
    '185': 310,
    '240': 364,
    '300': 419,
    '400': 502,
    '500': 578
};

// Seções nominais disponíveis (mm²)
const AVAILABLE_SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500];

/**
 * Calcula a corrente nominal de um circuito
 * @param {number} power - Potência em W
 * @param {number} voltage - Tensão em V
 * @param {number} phases - Número de fases (1 ou 3)
 * @param {number} powerFactor - Fator de potência (0-1)
 * @returns {number} Corrente em A
 */
export function calculateCurrent(power, voltage, phases = 1, powerFactor = DEFAULT_POWER_FACTOR) {
    if (phases === 3) {
        return power / (Math.sqrt(3) * voltage * powerFactor);
    }
    return power / (voltage * powerFactor);
}

/**
 * Calcula a queda de tensão em um cabo
 * @param {number} current - Corrente em A
 * @param {number} length - Comprimento em m
 * @param {number} section - Seção do cabo em mm²
 * @param {number} voltage - Tensão em V
 * @param {number} phases - Número de fases (1 ou 3)
 * @param {string} material - Material do condutor ('copper' ou 'aluminum')
 * @returns {object} { voltageDrop, percentageDrop }
 */
export function calculateVoltageDrop(current, length, section, voltage, phases = 1, material = 'copper') {
    const resistivity = material === 'aluminum' ? ALUMINUM_RESISTIVITY : COPPER_RESISTIVITY;

    // Resistência do cabo (Ω)
    const resistance = (resistivity * length) / section;

    // Queda de tensão (V)
    let voltageDrop;
    if (phases === 3) {
        voltageDrop = Math.sqrt(3) * current * resistance;
    } else {
        voltageDrop = 2 * current * resistance; // Ida e volta
    }

    // Percentual de queda
    const percentageDrop = (voltageDrop / voltage) * 100;

    return {
        voltageDrop: voltageDrop.toFixed(2),
        percentageDrop: percentageDrop.toFixed(2),
        resistance: resistance.toFixed(4)
    };
}

/**
 * Dimensiona a seção mínima do cabo por corrente
 * @param {number} current - Corrente de projeto em A
 * @param {number} tempFactor - Fator de temperatura (0.8-1.0)
 * @param {number} groupingFactor - Fator de agrupamento (0.7-1.0)
 * @returns {object} { section, capacity }
 */
export function dimensionCableByCurrentCapacity(current, tempFactor = 1.0, groupingFactor = 1.0) {
    // Corrente corrigida
    const correctedCurrent = current / (tempFactor * groupingFactor);

    // Encontra a menor seção que suporta a corrente
    for (const [section, capacity] of Object.entries(CABLE_CURRENT_CAPACITY)) {
        if (capacity >= correctedCurrent) {
            return {
                section: parseFloat(section),
                capacity: capacity,
                correctedCurrent: correctedCurrent.toFixed(2),
                utilizationFactor: ((correctedCurrent / capacity) * 100).toFixed(1)
            };
        }
    }

    return null; // Corrente muito alta
}

/**
 * Dimensiona a seção mínima do cabo por queda de tensão
 * @param {number} current - Corrente em A
 * @param {number} length - Comprimento em m
 * @param {number} voltage - Tensão em V
 * @param {number} maxDrop - Queda máxima permitida em %
 * @param {number} phases - Número de fases
 * @param {string} material - Material do condutor
 * @returns {number} Seção mínima em mm²
 */
export function dimensionCableByVoltageDrop(current, length, voltage, maxDrop = 3, phases = 1, material = 'copper') {
    const resistivity = material === 'aluminum' ? ALUMINUM_RESISTIVITY : COPPER_RESISTIVITY;

    // Queda de tensão máxima em V
    const maxVoltageDropV = (voltage * maxDrop) / 100;

    // Seção mínima necessária
    let minSection;
    if (phases === 3) {
        minSection = (Math.sqrt(3) * resistivity * current * length) / maxVoltageDropV;
    } else {
        minSection = (2 * resistivity * current * length) / maxVoltageDropV;
    }

    // Encontra a seção comercial imediatamente superior
    for (const section of AVAILABLE_SECTIONS) {
        if (section >= minSection) {
            return section;
        }
    }

    return AVAILABLE_SECTIONS[AVAILABLE_SECTIONS.length - 1];
}

/**
 * Dimensiona completamente um cabo
 * @param {object} params - Parâmetros do circuito
 * @returns {object} Resultado completo do dimensionamento
 */
export function dimensionCable(params) {
    const {
        power,           // Potência em W
        voltage,         // Tensão em V
        length,          // Comprimento em m
        phases = 1,      // Número de fases
        powerFactor = DEFAULT_POWER_FACTOR,
        tempFactor = 1.0,
        groupingFactor = 1.0,
        maxVoltageDrop = 3, // %
        material = 'copper'
    } = params;

    // 1. Calcula corrente
    const current = calculateCurrent(power, voltage, phases, powerFactor);

    // 2. Dimensiona por capacidade de corrente
    const byCapacity = dimensionCableByCurrentCapacity(current, tempFactor, groupingFactor);

    // 3. Dimensiona por queda de tensão
    const byVoltageDrop = dimensionCableByVoltageDrop(current, length, voltage, maxVoltageDrop, phases, material);

    // 4. Seção final (maior entre os dois critérios)
    const finalSection = Math.max(byCapacity?.section || 0, byVoltageDrop);

    // 5. Verifica queda de tensão com a seção final
    const voltageDropCheck = calculateVoltageDrop(current, length, finalSection, voltage, phases, material);

    // 6. Capacidade de corrente da seção final
    const finalCapacity = CABLE_CURRENT_CAPACITY[finalSection.toString()];

    return {
        current: current.toFixed(2),
        section: finalSection,
        capacity: finalCapacity,
        voltageDrop: voltageDropCheck.voltageDrop,
        voltageDropPercentage: voltageDropCheck.percentageDrop,
        dimensioningCriteria: finalSection === byCapacity?.section ? 'Capacidade de corrente' : 'Queda de tensão',
        isWithinLimits: parseFloat(voltageDropCheck.percentageDrop) <= maxVoltageDrop,
        recommendations: generateRecommendations(current, finalSection, voltageDropCheck, maxVoltageDrop)
    };
}

/**
 * Calcula corrente de curto-circuito
 * @param {number} voltage - Tensão em V
 * @param {number} impedance - Impedância da fonte em Ω
 * @returns {number} Corrente de curto em kA
 */
export function calculateShortCircuitCurrent(voltage, impedance) {
    const current = voltage / impedance;
    return (current / 1000).toFixed(2); // Retorna em kA
}

/**
 * Seleciona disjuntor adequado
 * @param {number} current - Corrente nominal do circuito em A
 * @param {string} curve - Curva do disjuntor ('B', 'C', 'D')
 * @returns {object} Disjuntor recomendado
 */
export function selectCircuitBreaker(current, curve = 'C') {
    // Correntes nominais padrão de disjuntores
    const standardRatings = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];

    // Fator de segurança (1.25x a corrente nominal)
    const minRating = current * 1.25;

    // Encontra o disjuntor imediatamente superior
    const rating = standardRatings.find(r => r >= minRating) || standardRatings[standardRatings.length - 1];

    return {
        rating: rating,
        curve: curve,
        designation: `${rating}A Curva ${curve}`,
        tripCurrent: {
            magnetic: curve === 'B' ? `${rating * 3}-${rating * 5}A` :
                curve === 'C' ? `${rating * 5}-${rating * 10}A` :
                    `${rating * 10}-${rating * 20}A`
        }
    };
}

/**
 * Gera recomendações baseadas nos resultados
 */
function generateRecommendations(current, section, voltageDrop, maxDrop) {
    const recommendations = [];

    if (parseFloat(voltageDrop.percentageDrop) > maxDrop) {
        recommendations.push('⚠️ Queda de tensão acima do limite! Considere aumentar a seção do cabo.');
    }

    if (parseFloat(voltageDrop.percentageDrop) > maxDrop * 0.8) {
        recommendations.push('⚡ Queda de tensão próxima do limite. Verifique se há margem de segurança.');
    }

    const capacity = CABLE_CURRENT_CAPACITY[section.toString()];
    const utilization = (current / capacity) * 100;

    if (utilization > 80) {
        recommendations.push('📊 Alta utilização do cabo. Considere seção maior para futuras ampliações.');
    }

    if (utilization < 30) {
        recommendations.push('💡 Baixa utilização do cabo. Seção pode estar superdimensionada.');
    }

    if (recommendations.length === 0) {
        recommendations.push('✅ Dimensionamento adequado!');
    }

    return recommendations;
}

/**
 * Calcula potência dissipada no cabo
 * @param {number} current - Corrente em A
 * @param {number} resistance - Resistência em Ω
 * @returns {number} Potência em W
 */
export function calculatePowerLoss(current, resistance) {
    return (Math.pow(current, 2) * resistance).toFixed(2);
}
