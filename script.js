/**
 * ResistorCalc - Color Code Calculator
 * Handles 4-band and 5-band resistor calculations
 */

// Color code data
const COLOR_DATA = {
    black: { digit: 0, multiplier: 1, tolerance: null, hex: '#1a1a1a' },
    brown: { digit: 1, multiplier: 10, tolerance: 1, hex: '#8B4513' },
    red: { digit: 2, multiplier: 100, tolerance: 2, hex: '#dc2626' },
    orange: { digit: 3, multiplier: 1000, tolerance: null, hex: '#f97316' },
    yellow: { digit: 4, multiplier: 10000, tolerance: null, hex: '#facc15' },
    green: { digit: 5, multiplier: 100000, tolerance: 0.5, hex: '#16a34a' },
    blue: { digit: 6, multiplier: 1000000, tolerance: 0.25, hex: '#2563eb' },
    violet: { digit: 7, multiplier: 10000000, tolerance: 0.1, hex: '#9333ea' },
    gray: { digit: 8, multiplier: 100000000, tolerance: 0.05, hex: '#6b7280' },
    white: { digit: 9, multiplier: 1000000000, tolerance: null, hex: '#f9fafb' },
    gold: { digit: null, multiplier: 0.1, tolerance: 5, hex: '#fbbf24' },
    silver: { digit: null, multiplier: 0.01, tolerance: 10, hex: '#9ca3af' }
};

const COLOR_NAMES = Object.keys(COLOR_DATA);

// State
let is5Band = false;
let currentMode = 'calc'; // 'calc' or 'reverse'

// DOM Elements
const band4Btn = document.getElementById('band-4');
const band5Btn = document.getElementById('band-5');
const modeCalcBtn = document.getElementById('mode-calc');
const modeReverseBtn = document.getElementById('mode-reverse');
const calcSection = document.getElementById('calc-section');
const reverseSection = document.getElementById('reverse-section');
const selector3 = document.getElementById('selector-3');
const band3 = document.getElementById('band3');
const revBand3 = document.getElementById('rev-band3');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    populateSelects();
    setupEventListeners();
    updateCalculation();
});

function populateSelects() {
    // Digit selectors (0-9)
    const digitColors = COLOR_NAMES.filter(c => COLOR_DATA[c].digit !== null);
    populateSelect('select-1', digitColors, 'digit');
    populateSelect('select-2', digitColors, 'digit');
    populateSelect('select-3', digitColors, 'digit');
    
    // Multiplier selector (all colors)
    populateSelect('select-multiplier', COLOR_NAMES, 'multiplier');
    
    // Tolerance selector (colors with tolerance)
    const toleranceColors = COLOR_NAMES.filter(c => COLOR_DATA[c].tolerance !== null);
    populateSelect('select-tolerance', toleranceColors, 'tolerance');
    
    // Set defaults
    document.getElementById('select-1').value = 'brown';
    document.getElementById('select-2').value = 'black';
    document.getElementById('select-3').value = 'black';
    document.getElementById('select-multiplier').value = 'red';
    document.getElementById('select-tolerance').value = 'gold';
}

function populateSelect(id, colors, type) {
    const select = document.getElementById(id);
    select.innerHTML = '';
    
    colors.forEach(color => {
        const option = document.createElement('option');
        option.value = color;
        
        const data = COLOR_DATA[color];
        let label = color.charAt(0).toUpperCase() + color.slice(1);
        
        if (type === 'digit') {
            label += ` (${data.digit})`;
        } else if (type === 'multiplier') {
            const multStr = formatMultiplier(data.multiplier);
            label += ` (×${multStr})`;
        } else if (type === 'tolerance') {
            label += ` (±${data.tolerance}%)`;
        }
        
        option.textContent = label;
        select.appendChild(option);
    });
}

function formatMultiplier(mult) {
    if (mult >= 1000000) return (mult / 1000000) + 'M';
    if (mult >= 1000) return (mult / 1000) + 'k';
    if (mult < 1) return mult.toString();
    return mult.toString();
}

function setupEventListeners() {
    // Band toggle
    band4Btn.addEventListener('click', () => setBandMode(false));
    band5Btn.addEventListener('click', () => setBandMode(true));
    
    // Mode toggle
    modeCalcBtn.addEventListener('click', () => setMode('calc'));
    modeReverseBtn.addEventListener('click', () => setMode('reverse'));
    
    // Color selectors
    document.getElementById('select-1').addEventListener('change', updateCalculation);
    document.getElementById('select-2').addEventListener('change', updateCalculation);
    document.getElementById('select-3').addEventListener('change', updateCalculation);
    document.getElementById('select-multiplier').addEventListener('change', updateCalculation);
    document.getElementById('select-tolerance').addEventListener('change', updateCalculation);
    
    // Reverse calculator
    document.getElementById('calculate-colors').addEventListener('click', calculateReverse);
}

function setBandMode(is5) {
    is5Band = is5;
    
    band4Btn.classList.toggle('active', !is5);
    band5Btn.classList.toggle('active', is5);
    
    selector3.style.display = is5 ? 'flex' : 'none';
    band3.style.display = is5 ? 'block' : 'none';
    revBand3.style.display = is5 ? 'block' : 'none';
    
    updateCalculation();
}

function setMode(mode) {
    currentMode = mode;
    
    modeCalcBtn.classList.toggle('active', mode === 'calc');
    modeReverseBtn.classList.toggle('active', mode === 'reverse');
    
    calcSection.classList.toggle('active', mode === 'calc');
    reverseSection.classList.toggle('active', mode === 'reverse');
}

function updateCalculation() {
    const color1 = document.getElementById('select-1').value;
    const color2 = document.getElementById('select-2').value;
    const color3 = document.getElementById('select-3').value;
    const multiplierColor = document.getElementById('select-multiplier').value;
    const toleranceColor = document.getElementById('select-tolerance').value;
    
    // Update visual bands
    updateBand('band1', color1);
    updateBand('band2', color2);
    updateBand('band3', color3);
    updateBand('band4', multiplierColor);
    updateBand('band5', toleranceColor);
    
    // Calculate resistance
    let digits;
    if (is5Band) {
        digits = COLOR_DATA[color1].digit * 100 + 
                 COLOR_DATA[color2].digit * 10 + 
                 COLOR_DATA[color3].digit;
    } else {
        digits = COLOR_DATA[color1].digit * 10 + COLOR_DATA[color2].digit;
    }
    
    const multiplier = COLOR_DATA[multiplierColor].multiplier;
    const tolerance = COLOR_DATA[toleranceColor].tolerance;
    
    const resistance = digits * multiplier;
    const toleranceOhms = resistance * (tolerance / 100);
    
    // Display result
    displayResult(resistance, tolerance, toleranceOhms);
}

function updateBand(bandId, color) {
    const band = document.getElementById(bandId);
    if (band) {
        band.style.backgroundColor = COLOR_DATA[color].hex;
        band.setAttribute('data-color', color);
    }
}

function displayResult(resistance, tolerance, toleranceOhms) {
    const resultValue = document.getElementById('result-value');
    const resultDetails = document.getElementById('result-details');
    
    // Format resistance
    let valueStr;
    if (resistance >= 1000000) {
        valueStr = (resistance / 1000000).toFixed(resistance % 1000000 === 0 ? 0 : 2) + ' MΩ';
    } else if (resistance >= 1000) {
        valueStr = (resistance / 1000).toFixed(resistance % 1000 === 0 ? 0 : 2) + ' kΩ';
    } else {
        valueStr = resistance.toFixed(resistance % 1 === 0 ? 0 : 2) + ' Ω';
    }
    
    resultValue.textContent = `${valueStr} ± ${tolerance}%`;
    
    // Format tolerance in ohms
    let tolStr;
    if (toleranceOhms >= 1000000) {
        tolStr = (toleranceOhms / 1000000).toFixed(2) + ' MΩ';
    } else if (toleranceOhms >= 1000) {
        tolStr = (toleranceOhms / 1000).toFixed(2) + ' kΩ';
    } else {
        tolStr = toleranceOhms.toFixed(resistance < 10 ? 3 : 1) + ' Ω';
    }
    
    resultDetails.textContent = `${formatOhms(resistance)} ± ${tolStr}`;
}

function formatOhms(ohms) {
    if (ohms >= 1000000) return (ohms / 1000000).toFixed(2) + ' MΩ';
    if (ohms >= 1000) return (ohms / 1000).toFixed(2) + ' kΩ';
    return ohms.toFixed(ohms % 1 === 0 ? 0 : 2) + ' Ω';
}

// Reverse Calculator
function calculateReverse() {
    const valueInput = parseFloat(document.getElementById('resistor-value').value);
    const unit = parseFloat(document.getElementById('value-unit').value);
    const tolerance = parseFloat(document.getElementById('tolerance-select').value);
    
    if (isNaN(valueInput) || valueInput <= 0) {
        alert('Please enter a valid resistance value');
        return;
    }
    
    const resistance = valueInput * unit;
    
    // Find the best color code
    const result = findColorCode(resistance, tolerance);
    
    if (!result) {
        document.getElementById('color-code-text').textContent = 
            'Could not find a standard color code for this value.';
        return;
    }
    
    // Update visual bands
    updateBand('rev-band1', result.colors[0]);
    updateBand('rev-band2', result.colors[1]);
    if (is5Band) {
        updateBand('rev-band3', result.colors[2]);
    }
    updateBand('rev-band4', result.multiplier);
    updateBand('rev-band5', result.tolerance);
    
    // Show result
    const resultDiv = document.getElementById('reverse-result');
    resultDiv.classList.add('show');
    
    const colorNames = result.colors.map(c => 
        c.charAt(0).toUpperCase() + c.slice(1)
    );
    
    if (is5Band) {
        document.getElementById('color-code-text').innerHTML = 
            `<strong>${colorNames[0]} - ${colorNames[1]} - ${colorNames[2]} - ${result.multiplier.charAt(0).toUpperCase() + result.multiplier.slice(1)} - ${result.tolerance.charAt(0).toUpperCase() + result.tolerance.slice(1)}</strong><br>` +
            `<small>Actual value: ${formatOhms(result.actualValue)}</small>`;
    } else {
        document.getElementById('color-code-text').innerHTML = 
            `<strong>${colorNames[0]} - ${colorNames[1]} - ${result.multiplier.charAt(0).toUpperCase() + result.multiplier.slice(1)} - ${result.tolerance.charAt(0).toUpperCase() + result.tolerance.slice(1)}</strong><br>` +
            `<small>Actual value: ${formatOhms(result.actualValue)}</small>`;
    }
}

function findColorCode(resistance, tolerance) {
    const digitColors = COLOR_NAMES.filter(c => COLOR_DATA[c].digit !== null);
    const toleranceColors = COLOR_NAMES.filter(c => COLOR_DATA[c].tolerance === tolerance);
    
    if (toleranceColors.length === 0) return null;
    
    const toleranceColor = toleranceColors[0];
    
    // Try all combinations
    let bestResult = null;
    let bestError = Infinity;
    
    if (is5Band) {
        for (const c1 of digitColors) {
            for (const c2 of digitColors) {
                for (const c3 of digitColors) {
                    for (const mult of COLOR_NAMES) {
                        const digits = COLOR_DATA[c1].digit * 100 + 
                                      COLOR_DATA[c2].digit * 10 + 
                                      COLOR_DATA[c3].digit;
                        const value = digits * COLOR_DATA[mult].multiplier;
                        const error = Math.abs(value - resistance) / resistance;
                        
                        if (error < bestError) {
                            bestError = error;
                            bestResult = {
                                colors: [c1, c2, c3],
                                multiplier: mult,
                                tolerance: toleranceColor,
                                actualValue: value
                            };
                        }
                    }
                }
            }
        }
    } else {
        for (const c1 of digitColors) {
            for (const c2 of digitColors) {
                for (const mult of COLOR_NAMES) {
                    const digits = COLOR_DATA[c1].digit * 10 + COLOR_DATA[c2].digit;
                    const value = digits * COLOR_DATA[mult].multiplier;
                    const error = Math.abs(value - resistance) / resistance;
                    
                    if (error < bestError) {
                        bestError = error;
                        bestResult = {
                            colors: [c1, c2],
                            multiplier: mult,
                            tolerance: toleranceColor,
                            actualValue: value
                        };
                    }
                }
            }
        }
    }
    
    return bestResult;
}
