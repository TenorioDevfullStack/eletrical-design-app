// ============================================
// SINGLE-LINE DIAGRAM EDITOR
// ============================================

import { useState } from 'react';
import { Link2, Trash2, Download, ZapOff } from 'lucide-react';
import useProjectStore from '../../store/projectStore';

// Símbolos do diagrama unifilar
const SYMBOLS = {
    SOURCE: 'source',
    TRANSFORMER: 'transformer',
    BREAKER: 'breaker',
    FUSE: 'fuse',
    MOTOR: 'motor',
    LOAD: 'load',
    CAPACITOR: 'capacitor',
    BUSBAR: 'busbar',
    GROUND: 'ground',
};

const SYMBOL_LIBRARY = [
    { type: SYMBOLS.SOURCE, name: 'Fonte', icon: '⚡', color: '#f97316' },
    { type: SYMBOLS.TRANSFORMER, name: 'Transformador', icon: '🔄', color: '#8b5cf6' },
    { type: SYMBOLS.BREAKER, name: 'Disjuntor', icon: '⏚', color: '#ef4444' },
    { type: SYMBOLS.FUSE, name: 'Fusível', icon: '⚊', color: '#f59e0b' },
    { type: SYMBOLS.MOTOR, name: 'Motor', icon: 'M', color: '#3b82f6' },
    { type: SYMBOLS.LOAD, name: 'Carga', icon: '⚏', color: '#10b981' },
    { type: SYMBOLS.CAPACITOR, name: 'Capacitor', icon: '⊥', color: '#06b6d4' },
    { type: SYMBOLS.BUSBAR, name: 'Barramento', icon: '━', color: '#6b7280' },
    { type: SYMBOLS.GROUND, name: 'Terra', icon: '⏚', color: '#22c55e' },
];

export default function SingleLineDiagram({ projectName = 'Diagrama Unifilar' }) {
    const {
        singleLineElements,
        singleLineConnections,
        setSingleLineElements,
        setSingleLineConnections
    } = useProjectStore();
    const [selectedElementId, setSelectedElementId] = useState(null);
    const [draggedElementId, setDraggedElementId] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [connectionStartId, setConnectionStartId] = useState(null);

    const elements = singleLineElements || [];
    const connections = singleLineConnections || [];
    const selectedElement = elements.find((element) => element.id === selectedElementId) || null;
    const connectionStart = elements.find((element) => element.id === connectionStartId) || null;

    const addElement = (type) => {
        const newElement = {
            id: Date.now(),
            type: type,
            label: SYMBOL_LIBRARY.find(s => s.type === type)?.name || 'Elemento',
            voltage: '',
            power: '',
            current: '',
            x: 400,
            y: elements.length * 100 + 100
        };
        setSingleLineElements([...elements, newElement]);
    };

    const updateElement = (id, updates) => {
        setSingleLineElements(elements.map(el =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    const deleteElement = (id) => {
        setSingleLineElements(elements.filter(el => el.id !== id));
        setSingleLineConnections(connections.filter(conn =>
            conn.from !== id && conn.to !== id
        ));
        if (connectionStartId === id) {
            setConnectionStartId(null);
        }
        if (selectedElementId === id) {
            setSelectedElementId(null);
        }
    };

    const hasConnection = (fromId, toId) => {
        return connections.some((connection) =>
            (connection.from === fromId && connection.to === toId) ||
            (connection.from === toId && connection.to === fromId)
        );
    };

    const addConnection = (fromId, toId) => {
        if (!fromId || !toId || fromId === toId) return;
        if (hasConnection(fromId, toId)) return;
        const newConnection = {
            id: Date.now(),
            from: fromId,
            to: toId
        };
        setSingleLineConnections([...connections, newConnection]);
    };

    const deleteConnection = (id) => {
        setSingleLineConnections(connections.filter(conn => conn.id !== id));
    };

    const exportDiagram = () => {
        let output = `DIAGRAMA UNIFILAR - ${projectName}\n`;
        output += '='.repeat(60) + '\n\n';

        output += 'ELEMENTOS:\n';
        elements.forEach((el, index) => {
            const symbol = SYMBOL_LIBRARY.find(s => s.type === el.type);
            output += `${index + 1}. ${symbol?.name || el.type} - ${el.label}\n`;
            if (el.voltage) output += `   Tensão: ${el.voltage}\n`;
            if (el.power) output += `   Potência: ${el.power}\n`;
            if (el.current) output += `   Corrente: ${el.current}\n`;
            output += '\n';
        });

        output += '\nCONEXÕES:\n';
        connections.forEach((conn, index) => {
            const fromEl = elements.find(e => e.id === conn.from);
            const toEl = elements.find(e => e.id === conn.to);
            output += `${index + 1}. ${fromEl?.label} → ${toEl?.label}\n`;
        });

        const blob = new Blob([output], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${projectName.replace(/\s+/g, '-')}_unifilar.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleElementDragStart = (e, element) => {
        if (isConnecting) return;
        setDraggedElementId(element.id);
    };

    const handleCanvasDrop = (e) => {
        e.preventDefault();
        if (isConnecting) {
            setDraggedElementId(null);
            return;
        }
        if (draggedElementId) {
            const draggedElement = elements.find((element) => element.id === draggedElementId);
            if (!draggedElement) {
                setDraggedElementId(null);
                return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            updateElement(draggedElement.id, { x, y });
            setDraggedElementId(null);
        }
    };

    const handleCanvasClick = () => {
        setSelectedElementId(null);
        if (isConnecting) {
            setConnectionStartId(null);
        }
    };

    const handleToggleConnect = () => {
        setIsConnecting((prev) => {
            if (prev) {
                setConnectionStartId(null);
            }
            return !prev;
        });
    };

    const handleElementClick = (event, element) => {
        event.stopPropagation();
        if (!isConnecting) {
            setSelectedElementId(element.id);
            return;
        }

        if (!connectionStartId) {
            setConnectionStartId(element.id);
            setSelectedElementId(element.id);
            return;
        }

        if (connectionStartId === element.id) {
            setConnectionStartId(null);
            return;
        }

        addConnection(connectionStartId, element.id);
        setConnectionStartId(null);
        setSelectedElementId(element.id);
    };

    return (
        <div className="single-line-diagram">
            <div className="diagram-header">
                <h2>Diagrama Unifilar</h2>
                <div className="diagram-actions">
                    <button
                        className={`btn ${isConnecting ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={handleToggleConnect}
                    >
                        <Link2 size={18} />
                        {isConnecting ? 'Conectando' : 'Conectar'}
                    </button>
                    <button className="btn btn-secondary" onClick={exportDiagram}>
                        <Download size={18} />
                        Exportar
                    </button>
                </div>
            </div>

            {isConnecting && (
                <div className="diagram-connect-banner">
                    <span>
                        Modo conexão: clique em dois elementos para criar a ligação.
                    </span>
                    {connectionStart && (
                        <span className="connect-pill">
                            Origem: {connectionStart.label}
                        </span>
                    )}
                </div>
            )}

            <div className="diagram-content">
                <div className="diagram-sidebar">
                    <h3>Símbolos</h3>
                    <div className="symbol-library">
                        {SYMBOL_LIBRARY.map((symbol) => (
                            <button
                                key={symbol.type}
                                className="symbol-item"
                                onClick={() => addElement(symbol.type)}
                                style={{ borderLeft: `4px solid ${symbol.color}` }}
                            >
                                <div className="symbol-icon" style={{ color: symbol.color }}>
                                    {symbol.icon}
                                </div>
                                <div className="symbol-name">{symbol.name}</div>
                            </button>
                        ))}
                    </div>

                    {selectedElement && (
                        <div className="element-properties">
                            <h3>Propriedades</h3>

                            <div className="form-group">
                                <label>Identificação</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={selectedElement.label}
                                    onChange={(e) => updateElement(selectedElement.id, { label: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Tensão</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={selectedElement.voltage}
                                    onChange={(e) => updateElement(selectedElement.id, { voltage: e.target.value })}
                                    placeholder="Ex: 380V, 13.8kV"
                                />
                            </div>

                            <div className="form-group">
                                <label>Potência</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={selectedElement.power}
                                    onChange={(e) => updateElement(selectedElement.id, { power: e.target.value })}
                                    placeholder="Ex: 100kW, 500kVA"
                                />
                            </div>

                            <div className="form-group">
                                <label>Corrente</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={selectedElement.current}
                                    onChange={(e) => updateElement(selectedElement.id, { current: e.target.value })}
                                    placeholder="Ex: 150A"
                                />
                            </div>

                            <button
                                className="btn btn-secondary"
                                onClick={() => deleteElement(selectedElement.id)}
                                style={{ width: '100%' }}
                            >
                                <Trash2 size={18} />
                                Excluir Elemento
                            </button>
                        </div>
                    )}
                </div>

                <div
                    className="diagram-canvas"
                    onDrop={handleCanvasDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={handleCanvasClick}
                >
                    <svg width="100%" height="100%">
                        {/* Render connections */}
                        {connections.map((conn) => {
                            const fromEl = elements.find(e => e.id === conn.from);
                            const toEl = elements.find(e => e.id === conn.to);

                            if (!fromEl || !toEl) return null;

                            return (
                                <line
                                    key={conn.id}
                                    x1={fromEl.x}
                                    y1={fromEl.y + 30}
                                    x2={toEl.x}
                                    y2={toEl.y - 10}
                                    stroke="#3b82f6"
                                    strokeWidth="3"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm('Excluir conexão?')) {
                                            deleteConnection(conn.id);
                                        }
                                    }}
                                    style={{ cursor: 'pointer' }}
                                />
                            );
                        })}

                        {/* Render elements */}
                        {elements.map((element) => {
                            const symbol = SYMBOL_LIBRARY.find(s => s.type === element.type);
                            const isSelected = selectedElement?.id === element.id;
                            const isConnectionStart = connectionStartId === element.id;
                            const strokeColor = isConnectionStart
                                ? '#fbbf24'
                                : isSelected
                                    ? '#3b82f6'
                                    : '#475569';
                            const strokeWidth = isConnectionStart ? 3 : 2;
                            const fillColor = isConnectionStart
                                ? 'rgba(251, 191, 36, 0.1)'
                                : isSelected
                                    ? 'rgba(59, 130, 246, 0.1)'
                                    : 'rgba(30, 41, 59, 0.8)';

                            return (
                                <g
                                    key={element.id}
                                    transform={`translate(${element.x}, ${element.y})`}
                                    onClick={(e) => handleElementClick(e, element)}
                                    onMouseDown={(e) => handleElementDragStart(e, element)}
                                    style={{ cursor: isConnecting ? 'crosshair' : 'move' }}
                                >
                                    {/* Background */}
                                    <rect
                                        x="-40"
                                        y="-20"
                                        width="80"
                                        height="60"
                                        fill={fillColor}
                                        stroke={strokeColor}
                                        strokeWidth={strokeWidth}
                                        rx="8"
                                    />

                                    {/* Symbol icon */}
                                    <text
                                        x="0"
                                        y="10"
                                        textAnchor="middle"
                                        fontSize="24"
                                        fill={symbol?.color || '#fff'}
                                    >
                                        {symbol?.icon || '?'}
                                    </text>

                                    {/* Label */}
                                    <text
                                        x="0"
                                        y="35"
                                        textAnchor="middle"
                                        fontSize="10"
                                        fill="#d1d5db"
                                        fontWeight="600"
                                    >
                                        {element.label}
                                    </text>

                                    {/* Voltage/Power info */}
                                    {element.voltage && (
                                        <text
                                            x="0"
                                            y="-30"
                                            textAnchor="middle"
                                            fontSize="9"
                                            fill="#10b981"
                                            fontFamily="JetBrains Mono, monospace"
                                        >
                                            {element.voltage}
                                        </text>
                                    )}

                                    {element.power && (
                                        <text
                                            x="0"
                                            y="50"
                                            textAnchor="middle"
                                            fontSize="9"
                                            fill="#f97316"
                                            fontFamily="JetBrains Mono, monospace"
                                        >
                                            {element.power}
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </svg>

                    {elements.length === 0 && (
                        <div className="canvas-empty">
                            <ZapOff size={48} />
                            <p>Adicione elementos da biblioteca lateral</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
