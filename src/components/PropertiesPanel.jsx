import { X, Trash2 } from 'lucide-react';
import useProjectStore from '../store/projectStore';

export default function PropertiesPanel() {
  const { selectedNode, updateNode, deleteNode, clearSelection } = useProjectStore();

  if (!selectedNode) {
    return (
      <div className="properties-panel">
        <div className="panel-header">
          <h3>Propriedades</h3>
        </div>
        <div className="empty-state">
          <p>Selecione um componente para ver suas propriedades</p>
        </div>
      </div>
    );
  }

  const component = selectedNode.data?.component;
  const label = selectedNode.data?.label || '';
  const tag = selectedNode.data?.tag || '';
  const notes = selectedNode.data?.notes || '';

  const handleLabelChange = (e) => {
    updateNode(selectedNode.id, {
      data: { ...selectedNode.data, label: e.target.value }
    });
  };

  const handleTagChange = (e) => {
    updateNode(selectedNode.id, {
      data: { ...selectedNode.data, tag: e.target.value }
    });
  };

  const handleNotesChange = (e) => {
    updateNode(selectedNode.id, {
      data: { ...selectedNode.data, notes: e.target.value }
    });
  };

  const handleDelete = () => {
    if (confirm('Deseja realmente excluir este componente?')) {
      deleteNode(selectedNode.id);
    }
  };

  return (
    <div className="properties-panel">
      <div className="panel-header">
        <h3>Propriedades</h3>
        <button className="btn btn-ghost btn-icon" onClick={clearSelection}>
          <X size={18} />
        </button>
      </div>

      <div className="panel-content">
        {component && (
          <>
            <div className="component-info">
              <div className="info-header">
                <div className="manufacturer-badge">{component.manufacturer}</div>
                <div className="price-tag">R$ {component.price.toFixed(2)}</div>
              </div>
              <h4>{component.name}</h4>
              <p className="component-type">{component.type}</p>
              <p className="part-number">P/N: {component.partNumber}</p>
            </div>

            <div className="divider" />

            <div className="form-group">
              <label>Identificação (Tag)</label>
              <input
                type="text"
                className="input"
                value={tag}
                onChange={handleTagChange}
                placeholder="Ex: M1, PLC01, INV-001"
              />
            </div>

            <div className="form-group">
              <label>Descrição</label>
              <input
                type="text"
                className="input"
                value={label}
                onChange={handleLabelChange}
                placeholder="Descrição do componente"
              />
            </div>

            <div className="form-group">
              <label>Observações</label>
              <textarea
                className="input"
                rows="3"
                value={notes}
                onChange={handleNotesChange}
                placeholder="Notas adicionais..."
              />
            </div>

            <div className="divider" />

            <div className="specs-section">
              <h5>Especificações Técnicas</h5>
              <div className="specs-grid">
                {Object.entries(component.specs).map(([key, value]) => (
                  <div key={key} className="spec-row">
                    <span className="spec-label">{key}</span>
                    <span className="spec-value">{value.toString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {component.dimensions && (
              <>
                <div className="divider" />
                <div className="specs-section">
                  <h5>Dimensões</h5>
                  <div className="specs-grid">
                    {Object.entries(component.dimensions).map(([key, value]) => (
                      <div key={key} className="spec-row">
                        <span className="spec-label">{key}</span>
                        <span className="spec-value">{value} mm</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="divider" />

            <button className="btn btn-secondary" onClick={handleDelete} style={{ width: '100%', justifyContent: 'center' }}>
              <Trash2 size={18} />
              Excluir Componente
            </button>
          </>
        )}
      </div>
    </div>
  );
}
