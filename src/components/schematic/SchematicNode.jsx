import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Zap, Shield, ToggleLeft, Radio, Cog, Grid3x3 } from 'lucide-react';

const iconMap = {
  source: Zap,
  protection: Shield,
  control: ToggleLeft,
  contact: Radio,
  load: Cog,
  utility: Grid3x3
};

function formatValue(value, suffix) {
  if (value === null || value === undefined) return '';
  if (Number.isNaN(Number(value))) return String(value);
  return `${Number(value).toFixed(2)}${suffix}`;
}

function SchematicNode({ data, selected }) {
  const component = data.component || {};
  const Icon = iconMap[component.category] || Grid3x3;
  const label = data.label || component.name || 'Componente';
  const tag = data.tag || '';
  const powered = data.powered;
  const controlPowered = data.controlPowered;
  const coilEnergized = data.coilEnergized;
  const voltage = data.voltage;
  const current = data.current;
  const voltageConflict = data.voltageConflict;
  const isContact = data.controlRole === 'contact' || data.switchingMode === 'contact';
  const contactType = (data.contactType || 'no').toLowerCase();
  const contactClosed = data.contactClosed;

  return (
    <div
      className={`schematic-node ${selected ? 'selected' : ''} ${powered ? 'powered' : ''} ${
        controlPowered ? 'control-active' : ''
      } ${coilEnergized ? 'coil-active' : ''} ${voltageConflict ? 'voltage-conflict' : ''}`}
    >
      <Handle id="left" type="target" position={Position.Left} />
      <Handle id="right" type="source" position={Position.Right} />

      <div className="schematic-node-header">
        <Icon size={18} />
        <span className="schematic-node-title">{label}</span>
      </div>

      {tag && <div className="schematic-node-tag">{tag}</div>}

      <div className="schematic-node-flags">
        {powered && <span className="schematic-flag flag-power">PWR</span>}
        {controlPowered && <span className="schematic-flag flag-control">CTRL</span>}
        {coilEnergized && <span className="schematic-flag flag-coil">COIL</span>}
        {isContact && (
          <span className={`schematic-flag flag-contact ${contactClosed ? 'closed' : 'open'}`}>
            {contactType === 'nc' ? 'NC' : 'NO'}
          </span>
        )}
      </div>

      {(voltageConflict || voltage !== null || current !== null) && (
        <div className="schematic-node-values">
          {voltageConflict ? (
            <span className="schematic-value warning">CONFLITO</span>
          ) : (
            <>
              {voltage !== null && <span className="schematic-value">{formatValue(voltage, ' V')}</span>}
              {current !== null && <span className="schematic-value">{formatValue(current, ' A')}</span>}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(SchematicNode);
