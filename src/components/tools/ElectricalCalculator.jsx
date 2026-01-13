// ============================================
// ELECTRICAL CALCULATOR COMPONENT
// ============================================

import { useState } from 'react';
import { Calculator, Zap, Cable, Shield, AlertTriangle } from 'lucide-react';
import { dimensionCable, selectCircuitBreaker, calculateShortCircuitCurrent } from '../../utils/calculations';

export default function ElectricalCalculator() {
    const [activeTab, setActiveTab] = useState('cable');
    const [cableParams, setCableParams] = useState({
        power: 5000,
        voltage: 220,
        length: 30,
        phases: 1,
        powerFactor: 0.92,
        tempFactor: 1.0,
        groupingFactor: 1.0,
        maxVoltageDrop: 3,
        material: 'copper'
    });
    const [cableResult, setCableResult] = useState(null);

    const [breakerParams, setBreakerParams] = useState({
        current: 20,
        curve: 'C'
    });
    const [breakerResult, setBreakerResult] = useState(null);

    const [shortCircuitParams, setShortCircuitParams] = useState({
        voltage: 220,
        impedance: 0.1
    });
    const [shortCircuitResult, setShortCircuitResult] = useState(null);

    const calculateCable = () => {
        const result = dimensionCable(cableParams);
        setCableResult(result);
    };

    const calculateBreaker = () => {
        const result = selectCircuitBreaker(breakerParams.current, breakerParams.curve);
        setBreakerResult(result);
    };

    const calculateShortCircuit = () => {
        const result = calculateShortCircuitCurrent(
            shortCircuitParams.voltage,
            shortCircuitParams.impedance
        );
        setShortCircuitResult(result);
    };

    return (
        <div className="calculator-container">
            <div className="calculator-header">
                <h2>
                    <Calculator size={24} />
                    Calculadora Elétrica
                </h2>
                <p>Dimensionamento e cálculos para instalações elétricas</p>
            </div>

            <div className="calculator-tabs">
                <button
                    className={`tab ${activeTab === 'cable' ? 'active' : ''}`}
                    onClick={() => setActiveTab('cable')}
                >
                    <Cable size={18} />
                    Dimensionamento de Cabos
                </button>
                <button
                    className={`tab ${activeTab === 'breaker' ? 'active' : ''}`}
                    onClick={() => setActiveTab('breaker')}
                >
                    <Shield size={18} />
                    Seleção de Disjuntor
                </button>
                <button
                    className={`tab ${activeTab === 'shortcircuit' ? 'active' : ''}`}
                    onClick={() => setActiveTab('shortcircuit')}
                >
                    <Zap size={18} />
                    Corrente de Curto
                </button>
            </div>

            <div className="calculator-content">
                {/* CABLE DIMENSIONING */}
                {activeTab === 'cable' && (
                    <div className="calc-section">
                        <h3>Parâmetros do Circuito</h3>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Potência (W)</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={cableParams.power}
                                    onChange={(e) => setCableParams({ ...cableParams, power: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Tensão (V)</label>
                                <select
                                    className="input"
                                    value={cableParams.voltage}
                                    onChange={(e) => setCableParams({ ...cableParams, voltage: parseFloat(e.target.value) })}
                                >
                                    <option value="127">127V (Monofásico)</option>
                                    <option value="220">220V (Monofásico)</option>
                                    <option value="380">380V (Trifásico)</option>
                                    <option value="440">440V (Trifásico)</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Comprimento (m)</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={cableParams.length}
                                    onChange={(e) => setCableParams({ ...cableParams, length: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Fases</label>
                                <select
                                    className="input"
                                    value={cableParams.phases}
                                    onChange={(e) => setCableParams({ ...cableParams, phases: parseInt(e.target.value) })}
                                >
                                    <option value="1">Monofásico</option>
                                    <option value="3">Trifásico</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Fator de Potência</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.7"
                                    max="1"
                                    className="input"
                                    value={cableParams.powerFactor}
                                    onChange={(e) => setCableParams({ ...cableParams, powerFactor: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Queda Máxima (%)</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    className="input"
                                    value={cableParams.maxVoltageDrop}
                                    onChange={(e) => setCableParams({ ...cableParams, maxVoltageDrop: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Material</label>
                                <select
                                    className="input"
                                    value={cableParams.material}
                                    onChange={(e) => setCableParams({ ...cableParams, material: e.target.value })}
                                >
                                    <option value="copper">Cobre</option>
                                    <option value="aluminum">Alumínio</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Fator de Temperatura</label>
                                <input
                                    type="number"
                                    step="0.05"
                                    min="0.7"
                                    max="1"
                                    className="input"
                                    value={cableParams.tempFactor}
                                    onChange={(e) => setCableParams({ ...cableParams, tempFactor: parseFloat(e.target.value) })}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary" onClick={calculateCable} style={{ width: '100%', marginTop: '1rem' }}>
                            <Calculator size={18} />
                            Calcular Dimensionamento
                        </button>

                        {cableResult && (
                            <div className="result-card">
                                <h4>Resultado do Dimensionamento</h4>

                                <div className="result-grid">
                                    <div className="result-item highlight">
                                        <span className="result-label">Seção do Cabo</span>
                                        <span className="result-value">{cableResult.section} mm²</span>
                                    </div>

                                    <div className="result-item">
                                        <span className="result-label">Corrente Nominal</span>
                                        <span className="result-value">{cableResult.current} A</span>
                                    </div>

                                    <div className="result-item">
                                        <span className="result-label">Capacidade do Cabo</span>
                                        <span className="result-value">{cableResult.capacity} A</span>
                                    </div>

                                    <div className="result-item">
                                        <span className="result-label">Queda de Tensão</span>
                                        <span className="result-value">{cableResult.voltageDrop} V ({cableResult.voltageDropPercentage}%)</span>
                                    </div>

                                    <div className="result-item full-width">
                                        <span className="result-label">Critério de Dimensionamento</span>
                                        <span className="result-value">{cableResult.dimensioningCriteria}</span>
                                    </div>

                                    <div className="result-item full-width">
                                        <span className="result-label">Status</span>
                                        <span className={`badge ${cableResult.isWithinLimits ? 'badge-success' : 'badge-danger'}`}>
                                            {cableResult.isWithinLimits ? '✓ Dentro dos limites' : '✗ Fora dos limites'}
                                        </span>
                                    </div>
                                </div>

                                {cableResult.recommendations && cableResult.recommendations.length > 0 && (
                                    <div className="recommendations">
                                        <h5>
                                            <AlertTriangle size={16} />
                                            Recomendações
                                        </h5>
                                        <ul>
                                            {cableResult.recommendations.map((rec, idx) => (
                                                <li key={idx}>{rec}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* CIRCUIT BREAKER SELECTION */}
                {activeTab === 'breaker' && (
                    <div className="calc-section">
                        <h3>Seleção de Disjuntor</h3>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Corrente Nominal do Circuito (A)</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={breakerParams.current}
                                    onChange={(e) => setBreakerParams({ ...breakerParams, current: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Curva do Disjuntor</label>
                                <select
                                    className="input"
                                    value={breakerParams.curve}
                                    onChange={(e) => setBreakerParams({ ...breakerParams, curve: e.target.value })}
                                >
                                    <option value="B">Curva B (Cargas resistivas)</option>
                                    <option value="C">Curva C (Uso geral)</option>
                                    <option value="D">Curva D (Motores)</option>
                                </select>
                            </div>
                        </div>

                        <button className="btn btn-primary" onClick={calculateBreaker} style={{ width: '100%', marginTop: '1rem' }}>
                            <Shield size={18} />
                            Selecionar Disjuntor
                        </button>

                        {breakerResult && (
                            <div className="result-card">
                                <h4>Disjuntor Recomendado</h4>

                                <div className="result-grid">
                                    <div className="result-item highlight">
                                        <span className="result-label">Especificação</span>
                                        <span className="result-value">{breakerResult.designation}</span>
                                    </div>

                                    <div className="result-item">
                                        <span className="result-label">Corrente Nominal</span>
                                        <span className="result-value">{breakerResult.rating} A</span>
                                    </div>

                                    <div className="result-item">
                                        <span className="result-label">Curva</span>
                                        <span className="result-value">{breakerResult.curve}</span>
                                    </div>

                                    <div className="result-item full-width">
                                        <span className="result-label">Faixa de Disparo Magnético</span>
                                        <span className="result-value">{breakerResult.tripCurrent.magnetic}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* SHORT CIRCUIT CURRENT */}
                {activeTab === 'shortcircuit' && (
                    <div className="calc-section">
                        <h3>Corrente de Curto-Circuito</h3>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Tensão do Sistema (V)</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={shortCircuitParams.voltage}
                                    onChange={(e) => setShortCircuitParams({ ...shortCircuitParams, voltage: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Impedância da Fonte (Ω)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    className="input"
                                    value={shortCircuitParams.impedance}
                                    onChange={(e) => setShortCircuitParams({ ...shortCircuitParams, impedance: parseFloat(e.target.value) })}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary" onClick={calculateShortCircuit} style={{ width: '100%', marginTop: '1rem' }}>
                            <Zap size={18} />
                            Calcular Corrente de Curto
                        </button>

                        {shortCircuitResult && (
                            <div className="result-card">
                                <h4>Resultado</h4>

                                <div className="result-grid">
                                    <div className="result-item highlight full-width">
                                        <span className="result-label">Corrente de Curto-Circuito</span>
                                        <span className="result-value">{shortCircuitResult} kA</span>
                                    </div>
                                </div>

                                <div className="recommendations">
                                    <h5>
                                        <AlertTriangle size={16} />
                                        Observações
                                    </h5>
                                    <ul>
                                        <li>Verifique se os dispositivos de proteção suportam esta corrente</li>
                                        <li>Capacidade de ruptura do disjuntor deve ser superior a {shortCircuitResult} kA</li>
                                        <li>Considere a coordenação entre proteções</li>
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
