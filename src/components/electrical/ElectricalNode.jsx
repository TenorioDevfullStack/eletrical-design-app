import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Cpu, Zap, Shield, ToggleLeft, Radio, Cog } from 'lucide-react';

const iconMap = {
  plc: Cpu,
  inverter: Zap,
  protection: Shield,
  contactor: ToggleLeft,
  sensor: Radio,
  actuator: Cog
};

function ElectricalNode({ data, selected }) {
  const component = data.component;
  const Icon = iconMap[component?.category] || Cpu;
  const tag = data.tag || '';
  const label = data.label || component?.name || 'Component';

  return (
    <div className={`electrical-node ${selected ? 'selected' : ''}`} style={{
      background: 'linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-tertiary) 100%)',
      borderRadius: 'var(--radius-lg)',
      padding: '1rem',
      minWidth: '180px'
    }}>
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#3b82f6' }}
      />

      <div className="electrical-node-header">
        {component?.category || 'Component'}
      </div>

      <div className="electrical-node-icon" style={{
        width: '48px',
        height: '48px',
        margin: '0.5rem auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--primary-400)',
        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.3)'
      }}>
        <Icon size={24} />
      </div>

      {tag && (
        <div style={{
          textAlign: 'center',
          fontSize: '0.95rem',
          fontWeight: 700,
          color: 'var(--accent-yellow)',
          background: 'rgba(251, 191, 36, 0.1)',
          padding: '0.25rem 0.75rem',
          borderRadius: 'var(--radius-sm)',
          margin: '0.5rem 0',
          border: '1px solid var(--accent-yellow)',
          fontFamily: 'JetBrains Mono, monospace'
        }}>
          {tag}
        </div>
      )}

      <div style={{
        textAlign: 'center',
        fontSize: '0.875rem',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '0.5rem',
        lineHeight: 1.3
      }}>
        {label}
      </div>

      {component && (
        <>
          <div style={{
            textAlign: 'center',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            marginBottom: '0.5rem',
            fontWeight: 500
          }}>
            {component.manufacturer}
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid var(--border-primary)',
            fontSize: '0.7rem',
            color: 'var(--text-tertiary)',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            {component.specs.voltage && <div>⚡ {component.specs.voltage}</div>}
            {component.specs.current && <div>🔌 {component.specs.current}</div>}
            {component.specs.power && <div>⚙️ {component.specs.power}</div>}
          </div>
        </>
      )}

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#3b82f6' }}
      />
    </div>
  );
}

export default memo(ElectricalNode);
