// ============================================
// LADDER DIAGRAM EDITOR COMPONENT
// ============================================

import { useState } from 'react';
import { Plus, Trash2, Download, Copy, Move } from 'lucide-react';
import useProjectStore from '../../store/projectStore';

// Ladder element types
const ELEMENT_TYPES = {
    CONTACT_NO: 'contact_no',      // Normally Open Contact
    CONTACT_NC: 'contact_nc',      // Normally Closed Contact
    COIL: 'coil',                  // Output Coil
    COIL_SET: 'coil_set',          // Set Coil
    COIL_RESET: 'coil_reset',      // Reset Coil
    TIMER_ON: 'timer_on',          // Timer On Delay
    TIMER_OFF: 'timer_off',        // Timer Off Delay
    COUNTER: 'counter',            // Counter
};

const ELEMENT_LIBRARY = [
    { type: ELEMENT_TYPES.CONTACT_NO, name: 'Contato NA', symbol: '| |', color: '#3b82f6' },
    { type: ELEMENT_TYPES.CONTACT_NC, name: 'Contato NF', symbol: '|/|', color: '#3b82f6' },
    { type: ELEMENT_TYPES.COIL, name: 'Bobina', symbol: '( )', color: '#10b981' },
    { type: ELEMENT_TYPES.COIL_SET, name: 'Set', symbol: '(S)', color: '#f97316' },
    { type: ELEMENT_TYPES.COIL_RESET, name: 'Reset', symbol: '(R)', color: '#ef4444' },
    { type: ELEMENT_TYPES.TIMER_ON, name: 'Timer ON', symbol: 'TON', color: '#8b5cf6' },
    { type: ELEMENT_TYPES.TIMER_OFF, name: 'Timer OFF', symbol: 'TOF', color: '#8b5cf6' },
    { type: ELEMENT_TYPES.COUNTER, name: 'Contador', symbol: 'CTU', color: '#06b6d4' },
];

export default function LadderDiagram({ projectName = 'Programa PLC' }) {
    const { ladderRungs, setLadderRungs } = useProjectStore();
    const [selectedRung, setSelectedRung] = useState(null);
    const [selectedElement, setSelectedElement] = useState(null);

    const addRung = () => {
        const newRung = {
            id: Date.now(),
            elements: [],
            comment: ''
        };
        setLadderRungs([...(ladderRungs || []), newRung]);
    };

    const deleteRung = (rungId) => {
        if (ladderRungs.length === 1) {
            alert('Deve haver pelo menos um rung!');
            return;
        }
        setLadderRungs(ladderRungs.filter(r => r.id !== rungId));
    };

    const addElementToRung = (rungId, elementType) => {
        setLadderRungs(ladderRungs.map(rung => {
            if (rung.id === rungId) {
                const newElement = {
                    id: Date.now(),
                    type: elementType,
                    address: '',
                    value: '',
                    comment: ''
                };
                return { ...rung, elements: [...rung.elements, newElement] };
            }
            return rung;
        }));
    };

    const updateElement = (rungId, elementId, updates) => {
        setLadderRungs(ladderRungs.map(rung => {
            if (rung.id === rungId) {
                return {
                    ...rung,
                    elements: rung.elements.map(el =>
                        el.id === elementId ? { ...el, ...updates } : el
                    )
                };
            }
            return rung;
        }));
    };

    const deleteElement = (rungId, elementId) => {
        setLadderRungs(ladderRungs.map(rung => {
            if (rung.id === rungId) {
                return {
                    ...rung,
                    elements: rung.elements.filter(el => el.id !== elementId)
                };
            }
            return rung;
        }));
    };

    const updateRungComment = (rungId, comment) => {
        setLadderRungs(ladderRungs.map(rung =>
            rung.id === rungId ? { ...rung, comment } : rung
        ));
    };

    const exportToText = () => {
        let output = `LADDER DIAGRAM - ${projectName}\n`;
        output += '='.repeat(60) + '\n\n';

        ladderRungs.forEach((rung, index) => {
            output += `RUNG ${index + 1}`;
            if (rung.comment) output += ` - ${rung.comment}`;
            output += '\n';

            if (rung.elements.length === 0) {
                output += '  (vazio)\n';
            } else {
                output += '  ';
                rung.elements.forEach((el, i) => {
                    const lib = ELEMENT_LIBRARY.find(e => e.type === el.type);
                    output += lib.symbol;
                    if (el.address) output += `[${el.address}]`;
                    if (i < rung.elements.length - 1) output += '---';
                });
                output += '\n';
            }
            output += '\n';
        });

        const blob = new Blob([output], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${projectName.replace(/\s+/g, '-')}_ladder.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="ladder-diagram">
            <div className="ladder-header">
                <h2>Editor Ladder</h2>
                <div className="ladder-actions">
                    <button className="btn btn-primary" onClick={addRung}>
                        <Plus size={18} />
                        Adicionar Rung
                    </button>
                    <button className="btn btn-secondary" onClick={exportToText}>
                        <Download size={18} />
                        Exportar
                    </button>
                </div>
            </div>

            <div className="ladder-content">
                <div className="ladder-sidebar">
                    <h3>Elementos</h3>
                    <div className="element-library">
                        {ELEMENT_LIBRARY.map((element) => (
                            <div
                                key={element.type}
                                className="element-item"
                                style={{ borderLeft: `4px solid ${element.color}` }}
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.setData('elementType', element.type);
                                }}
                            >
                                <div className="element-symbol" style={{ color: element.color }}>
                                    {element.symbol}
                                </div>
                                <div className="element-name">{element.name}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="ladder-canvas">
                    {ladderRungs.map((rung, index) => (
                        <div
                            key={rung.id}
                            className={`ladder-rung ${selectedRung === rung.id ? 'selected' : ''}`}
                            onClick={() => setSelectedRung(rung.id)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                const elementType = e.dataTransfer.getData('elementType');
                                if (elementType) {
                                    addElementToRung(rung.id, elementType);
                                }
                            }}
                        >
                            <div className="rung-number">R{index + 1}</div>

                            <div className="rung-rail">
                                <div className="rail-left" />

                                <div className="rung-elements">
                                    {rung.elements.length === 0 ? (
                                        <div className="rung-empty">
                                            Arraste elementos aqui
                                        </div>
                                    ) : (
                                        rung.elements.map((element, elIndex) => {
                                            const lib = ELEMENT_LIBRARY.find(e => e.type === element.type);
                                            return (
                                                <div key={element.id} className="rung-element-container">
                                                    <div
                                                        className={`rung-element ${selectedElement === element.id ? 'selected' : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedElement(element.id);
                                                        }}
                                                        style={{ borderColor: lib.color }}
                                                    >
                                                        <div className="element-symbol" style={{ color: lib.color }}>
                                                            {lib.symbol}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            className="element-address"
                                                            placeholder="Endereço"
                                                            value={element.address}
                                                            onChange={(e) => updateElement(rung.id, element.id, { address: e.target.value })}
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <button
                                                            className="btn-delete-element"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                deleteElement(rung.id, element.id);
                                                            }}
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                    {elIndex < rung.elements.length - 1 && (
                                                        <div className="element-connector">───</div>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="rail-right" />
                            </div>

                            <div className="rung-controls">
                                <input
                                    type="text"
                                    className="rung-comment"
                                    placeholder="Comentário do rung..."
                                    value={rung.comment}
                                    onChange={(e) => updateRungComment(rung.id, e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <button
                                    className="btn btn-ghost btn-icon"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteRung(rung.id);
                                    }}
                                    title="Excluir Rung"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
