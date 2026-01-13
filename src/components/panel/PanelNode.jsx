import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Cpu, Zap, Shield, ToggleLeft, Radio, Cog, Grid3x3 } from 'lucide-react';

const iconMap = {
  plc: Cpu,
  inverter: Zap,
  protection: Shield,
  contactor: ToggleLeft,
  sensor: Radio,
  actuator: Cog,
  panel: Grid3x3
};

function PanelNode({ data, selected }) {
  const component = data.component;
  const Icon = iconMap[component?.category] || Grid3x3;
  const label = data.label || component?.name || 'Componente';
  const tag = data.tag || '';
  const powered = data.powered;
  const controlPowered = data.controlPowered;
  const coilEnergized = data.coilEnergized;
  const isContact = data.controlRole === 'contact';
  const contactClosed = data.contactClosed;
  const contactType = (data.contactType || 'no').toLowerCase();
  const dimensions = data.dimensionsMm;

  return (
    <div
      className={`panel-node ${selected ? 'selected' : ''} ${powered ? 'powered' : ''} ${
        controlPowered ? 'control-active' : ''
      } ${coilEnergized ? 'coil-active' : ''}`}
      style={{
        width: data.dimensionsPx?.width || 140,
        height: data.dimensionsPx?.height || 90
      }}
    >
      <Handle id="left" type="target" position={Position.Left} />
      <Handle id="top" type="target" position={Position.Top} />

      <div className="panel-node-header">
        <span className="panel-node-category">{component?.category || 'Componente'}</span>
        <div className="panel-node-flags">
          {powered && <span className="panel-flag flag-power">PWR</span>}
          {controlPowered && <span className="panel-flag flag-control">CTRL</span>}
          {coilEnergized && <span className="panel-flag flag-coil">COIL</span>}
          {isContact && (
            <span className={`panel-flag flag-contact ${contactClosed ? 'closed' : 'open'}`}>
              {contactType === 'nc' ? 'NC' : 'NO'}
            </span>
          )}
        </div>
      </div>

      <div className="panel-node-icon">
        <Icon size={20} />
      </div>

      {tag && <div className="panel-node-tag">{tag}</div>}
      <div className="panel-node-label">{label}</div>

      {component?.manufacturer && (
        <div className="panel-node-meta">{component.manufacturer}</div>
      )}

      {dimensions && (
        <div className="panel-node-dimensions">
          {dimensions.width}x{dimensions.height} mm
        </div>
      )}

      <Handle id="right" type="source" position={Position.Right} />
      <Handle id="bottom" type="source" position={Position.Bottom} />
    </div>
  );
}

export default memo(PanelNode);
