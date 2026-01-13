import { useCallback, useMemo, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  applyEdgeChanges,
  applyNodeChanges,
  BackgroundVariant
} from 'reactflow';
import { ReactFlowProvider } from 'reactflow';
import { Pause, Play, Ruler, Trash2 } from 'lucide-react';
import ComponentLibrary from '../ComponentLibrary';
import PanelNode from './PanelNode';
import useProjectStore from '../../store/projectStore';
import { componentCategories, getComponentsByCategory, searchComponents } from '../../data/components';
import 'reactflow/dist/style.css';

const nodeTypes = {
  panelNode: PanelNode
};

const PANEL_CATEGORY_IDS = ['panel', 'protection', 'contactor', 'plc', 'inverter', 'sensor', 'actuator'];
const DEFAULT_ROLE_BY_CATEGORY = {
  panel: 'distribution',
  protection: 'distribution',
  contactor: 'distribution',
  plc: 'control',
  inverter: 'load',
  sensor: 'control',
  actuator: 'load'
};

const ROLE_OPTIONS = [
  { value: 'source', label: 'Fonte' },
  { value: 'distribution', label: 'Distribuição' },
  { value: 'load', label: 'Carga' },
  { value: 'control', label: 'Controle' }
];

const SWITCHING_OPTIONS = [
  { value: 'none', label: 'Passagem' },
  { value: 'manual', label: 'Manual' },
  { value: 'coil', label: 'Bobina' },
  { value: 'open', label: 'Aberto' }
];

const CONTROL_ROLE_OPTIONS = [
  { value: 'none', label: 'Sem Controle' },
  { value: 'source', label: 'Fonte' },
  { value: 'switch', label: 'Interruptor' },
  { value: 'contact', label: 'Contato Aux' },
  { value: 'coil', label: 'Bobina' },
  { value: 'indicator', label: 'Indicador' }
];

const CONTACT_TYPE_OPTIONS = [
  { value: 'no', label: 'NA (Normal Aberto)' },
  { value: 'nc', label: 'NF (Normal Fechado)' }
];

const CIRCUIT_OPTIONS = [
  { value: 'power', label: 'Potência' },
  { value: 'control', label: 'Controle' }
];

const DEFAULT_SWITCHING_MODE_BY_CATEGORY = {
  protection: 'manual',
  contactor: 'coil'
};

const DEFAULT_CONTROL_ROLE_BY_CATEGORY = {
  plc: 'source',
  contactor: 'coil',
  sensor: 'switch'
};

const CIRCUIT_COLORS = {
  power: { base: '#3b82f6', active: '#10b981' },
  control: { base: '#f59e0b', active: '#fbbf24' }
};

const MIN_NODE_WIDTH = 80;
const MIN_NODE_HEIGHT = 60;

function getComponentDimensions(component, scale) {
  const dims = component?.dimensions || {};
  const widthMm = Number(dims.width || dims.diameter || 60);
  const heightMm = Number(dims.height || dims.length || 60);
  const pxScale = scale || 1;

  return {
    mm: {
      width: Math.round(widthMm),
      height: Math.round(heightMm)
    },
    px: {
      width: Math.max(MIN_NODE_WIDTH, Math.round(widthMm * pxScale)),
      height: Math.max(MIN_NODE_HEIGHT, Math.round(heightMm * pxScale))
    }
  };
}

function getCircuitType(edge) {
  return edge.data?.circuitType || 'power';
}

function getPowerRole(node) {
  const component = node.data?.component || {};
  return node.data?.powerRole || component.powerRole || DEFAULT_ROLE_BY_CATEGORY[component.category] || 'load';
}

function getNodeConfig(node) {
  const component = node.data?.component || {};
  const category = component.category;
  const switchingMode =
    node.data?.switchingMode ??
    component.switchingMode ??
    DEFAULT_SWITCHING_MODE_BY_CATEGORY[category] ??
    'none';

  const manualState =
    node.data?.manualState ?? component.manualState ?? (switchingMode === 'manual');

  const controlRole =
    node.data?.controlRole ??
    component.controlRole ??
    DEFAULT_CONTROL_ROLE_BY_CATEGORY[category] ??
    'none';

  const controlState =
    node.data?.controlState ??
    component.controlState ??
    (controlRole === 'source');

  const contactType =
    node.data?.contactType ?? component.contactType ?? 'no';

  const contactLinkTag =
    node.data?.contactLinkTag ?? component.contactLinkTag ?? '';

  const interlockTags =
    node.data?.interlockTags ?? component.interlockTags ?? '';

  return {
    switchingMode,
    manualState,
    controlRole,
    controlState,
    contactType,
    contactLinkTag,
    interlockTags
  };
}

function parseTagList(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }
  return String(value)
    .split(/[;,]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function getNodeTag(node) {
  return String(node.data?.tag || '').trim();
}

function setEquals(a, b) {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

function buildCoilTagSet(coilIds, nodeById) {
  const tags = new Set();
  coilIds.forEach((coilId) => {
    const node = nodeById.get(coilId);
    if (!node) return;
    const tag = getNodeTag(node);
    if (tag) {
      tags.add(tag);
    }
  });
  return tags;
}

function isInterlockedByTags(config, coilTagSet, ownTag) {
  const tags = parseTagList(config.interlockTags);
  if (tags.length === 0) return false;
  return tags.some((tag) => tag && tag !== ownTag && coilTagSet.has(tag));
}

function isContactClosed(config, coilTagSet) {
  const linkTags = parseTagList(config.contactLinkTag);
  if (linkTags.length === 0) return false;

  const energized = linkTags.some((tag) => coilTagSet.has(tag));
  const contactType = (config.contactType || 'no').toLowerCase();

  return contactType === 'nc' ? !energized : energized;
}

function canControlPass(config, coilTagSet) {
  if (config.controlRole === 'source' || config.controlRole === 'switch') {
    return config.controlState;
  }
  if (config.controlRole === 'contact') {
    return isContactClosed(config, coilTagSet);
  }
  if (config.controlRole === 'coil' || config.controlRole === 'indicator') {
    return false;
  }
  return true;
}

function isPowerPassThrough(config, coilEnergized, nodeId) {
  if (config.switchingMode === 'manual') {
    return config.manualState;
  }
  if (config.switchingMode === 'coil') {
    return coilEnergized.has(nodeId);
  }
  if (config.switchingMode === 'open') {
    return false;
  }
  return true;
}

function buildAdjacency(nodes, edges) {
  const adjacency = new Map();
  nodes.forEach((node) => adjacency.set(node.id, new Set()));
  edges.forEach((edge) => {
    if (adjacency.has(edge.source)) {
      adjacency.get(edge.source).add(edge.target);
    }
    if (adjacency.has(edge.target)) {
      adjacency.get(edge.target).add(edge.source);
    }
  });
  return adjacency;
}

function computeReachable(nodeById, adjacency, startIds, canPass) {
  const reachable = new Set();
  const queue = [...startIds];

  while (queue.length > 0) {
    const current = queue.shift();
    if (reachable.has(current)) continue;
    reachable.add(current);

    const node = nodeById.get(current);
    if (!node) continue;

    if (!canPass(node)) continue;

    const neighbors = adjacency.get(current) || new Set();
    neighbors.forEach((neighbor) => {
      if (!reachable.has(neighbor)) {
        queue.push(neighbor);
      }
    });
  }

  return reachable;
}

export default function PanelBuilder() {
  const reactFlowWrapper = useRef(null);
  const reactFlowInstance = useRef(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [connectionMode, setConnectionMode] = useState('power');

  const {
    panelInfo,
    panelNodes,
    panelEdges,
    setPanelInfo,
    setPanelNodes,
    setPanelEdges,
    addPanelNode,
    addPanelEdge,
    updatePanelNode,
    deletePanelNode,
    updatePanelEdge,
    deletePanelEdge,
    saveToHistory
  } = useProjectStore();

  const panelCategories = useMemo(
    () => componentCategories.filter((category) => PANEL_CATEGORY_IDS.includes(category.id)),
    []
  );

  const nodeById = useMemo(
    () => new Map(panelNodes.map((node) => [node.id, node])),
    [panelNodes]
  );

  const nodeConfigs = useMemo(() => {
    const configs = new Map();
    panelNodes.forEach((node) => {
      configs.set(node.id, getNodeConfig(node));
    });
    return configs;
  }, [panelNodes]);

  const controlEdges = useMemo(
    () => panelEdges.filter((edge) => getCircuitType(edge) === 'control'),
    [panelEdges]
  );

  const powerEdges = useMemo(
    () => panelEdges.filter((edge) => getCircuitType(edge) === 'power'),
    [panelEdges]
  );

  const controlAdjacency = useMemo(
    () => buildAdjacency(panelNodes, controlEdges),
    [panelNodes, controlEdges]
  );

  const { controlPowered, coilEnergized, coilTagSet } = useMemo(() => {
    if (!isSimulating) {
      return {
        controlPowered: new Set(),
        coilEnergized: new Set(),
        coilTagSet: new Set()
      };
    }

    let coilEnergizedIds = new Set();
    let coilTags = new Set();
    let controlPoweredSet = new Set();
    const maxIterations = 6;

    for (let i = 0; i < maxIterations; i += 1) {
      const sourceIds = panelNodes
        .filter((node) => {
          const config = nodeConfigs.get(node.id);
          return config?.controlRole === 'source' && config.controlState;
        })
        .map((node) => node.id);

      controlPoweredSet = computeReachable(nodeById, controlAdjacency, sourceIds, (node) => {
        const config = nodeConfigs.get(node.id);
        return config ? canControlPass(config, coilTags) : true;
      });

      const nextCoils = new Set();
      panelNodes.forEach((node) => {
        const config = nodeConfigs.get(node.id);
        if (config?.controlRole !== 'coil') return;
        if (!controlPoweredSet.has(node.id)) return;
        const ownTag = getNodeTag(node);
        if (isInterlockedByTags(config, coilTags, ownTag)) return;
        nextCoils.add(node.id);
      });

      const nextTags = buildCoilTagSet(nextCoils, nodeById);

      if (setEquals(nextCoils, coilEnergizedIds) && setEquals(nextTags, coilTags)) {
        coilEnergizedIds = nextCoils;
        coilTags = nextTags;
        break;
      }

      coilEnergizedIds = nextCoils;
      coilTags = nextTags;
    }

    return { controlPowered: controlPoweredSet, coilEnergized: coilEnergizedIds, coilTagSet: coilTags };
  }, [controlAdjacency, isSimulating, nodeById, nodeConfigs, panelNodes]);

  const powerPowered = useMemo(() => {
    if (!isSimulating) {
      return new Set();
    }

    const adjacency = buildAdjacency(panelNodes, powerEdges);
    const sourceIds = panelNodes
      .filter((node) => {
        const config = nodeConfigs.get(node.id);
        const role = getPowerRole(node);
        if (role !== 'source') return false;
        return config ? isPowerPassThrough(config, coilEnergized, node.id) : true;
      })
      .map((node) => node.id);

    return computeReachable(nodeById, adjacency, sourceIds, (node) => {
      const config = nodeConfigs.get(node.id);
      return config ? isPowerPassThrough(config, coilEnergized, node.id) : true;
    });
  }, [coilEnergized, isSimulating, nodeById, nodeConfigs, panelNodes, powerEdges]);

  const handleNodesChange = useCallback(
    (changes) => {
      setPanelNodes(applyNodeChanges(changes, panelNodes));
      if (changes.some((change) => change.type === 'remove')) {
        saveToHistory();
      }
    },
    [panelNodes, saveToHistory, setPanelNodes]
  );

  const handleEdgesChange = useCallback(
    (changes) => {
      setPanelEdges(applyEdgeChanges(changes, panelEdges));
      if (changes.some((change) => change.type === 'remove')) {
        saveToHistory();
      }
    },
    [panelEdges, saveToHistory, setPanelEdges]
  );

  const onConnect = useCallback(
    (params) => {
      const circuitType = connectionMode;
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: false,
        data: {
          circuitType
        }
      };
      addPanelEdge(newEdge);
    },
    [addPanelEdge, connectionMode]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const data = event.dataTransfer.getData('application/reactflow');

      if (!data) return;

      const { component } = JSON.parse(data);
      const position = reactFlowInstance.current.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top
      });

      const { mm, px } = getComponentDimensions(component, panelInfo.scale);
      const powerRole =
        component.powerRole || DEFAULT_ROLE_BY_CATEGORY[component.category] || 'load';
      const switchingMode =
        component.switchingMode || DEFAULT_SWITCHING_MODE_BY_CATEGORY[component.category] || 'none';
      const manualState =
        component.manualState ?? (switchingMode === 'manual');
      const controlRole =
        component.controlRole || DEFAULT_CONTROL_ROLE_BY_CATEGORY[component.category] || 'none';
      const controlState =
        component.controlState ?? (controlRole === 'source');
      const contactType =
        component.contactType || 'no';
      const contactLinkTag =
        component.contactLinkTag || '';
      const interlockTags =
        component.interlockTags || '';

      const newNode = {
        type: 'panelNode',
        position,
        className: 'panel-node-wrapper',
        style: {
          width: px.width,
          height: px.height
        },
        data: {
          component,
          label: component.name,
          tag: '',
          notes: '',
          powerRole,
          switchingMode,
          manualState,
          controlRole,
          controlState,
          contactType,
          contactLinkTag,
          interlockTags,
          dimensionsMm: mm,
          dimensionsPx: px
        }
      };

      addPanelNode(newNode);
    },
    [addPanelNode, panelInfo.scale]
  );

  const handleNodeClick = useCallback((event, node) => {
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  }, []);

  const handleEdgeClick = useCallback((event, edge) => {
    event.stopPropagation();
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const handleNodeDragStop = useCallback(() => {
    saveToHistory();
  }, [saveToHistory]);

  const handleFitView = useCallback(() => {
    reactFlowInstance.current?.fitView({ padding: 0.2 });
  }, []);

  const displayNodes = useMemo(
    () =>
      panelNodes.map((node) => {
        const width = node.data?.dimensionsPx?.width || 140;
        const height = node.data?.dimensionsPx?.height || 90;
        const config = nodeConfigs.get(node.id);

        return {
          ...node,
          className: node.className || 'panel-node-wrapper',
          style: { ...node.style, width, height },
          data: {
            ...node.data,
            powerRole: getPowerRole(node),
            switchingMode: config?.switchingMode || node.data?.switchingMode,
            manualState: config?.manualState ?? node.data?.manualState,
            controlRole: config?.controlRole || node.data?.controlRole,
            controlState: config?.controlState ?? node.data?.controlState,
            contactType: config?.contactType || node.data?.contactType,
            contactLinkTag: config?.contactLinkTag || node.data?.contactLinkTag,
            interlockTags: config?.interlockTags ?? node.data?.interlockTags,
            contactClosed:
              config?.controlRole === 'contact'
                ? isContactClosed(config, coilTagSet)
                : false,
            powered: isSimulating && powerPowered.has(node.id),
            controlPowered: isSimulating && controlPowered.has(node.id),
            coilEnergized: isSimulating && coilEnergized.has(node.id)
          }
        };
      }),
    [panelNodes, nodeConfigs, isSimulating, powerPowered, controlPowered, coilEnergized, coilTagSet]
  );

  const displayEdges = useMemo(
    () =>
      panelEdges.map((edge) => {
        const circuitType = getCircuitType(edge);
        const colors = CIRCUIT_COLORS[circuitType] || CIRCUIT_COLORS.power;
        const powered =
          isSimulating &&
          (circuitType === 'control'
            ? controlPowered.has(edge.source) && controlPowered.has(edge.target)
            : powerPowered.has(edge.source) && powerPowered.has(edge.target));
        return {
          ...edge,
          animated: powered,
          style: {
            ...edge.style,
            stroke: powered ? colors.active : colors.base,
            strokeWidth: powered ? 3 : 2
          }
        };
      }),
    [panelEdges, powerPowered, controlPowered, isSimulating]
  );

  const selectedNode = useMemo(
    () => panelNodes.find((node) => node.id === selectedNodeId) || null,
    [panelNodes, selectedNodeId]
  );

  const selectedEdge = useMemo(
    () => panelEdges.find((edge) => edge.id === selectedEdgeId) || null,
    [panelEdges, selectedEdgeId]
  );

  const selectedNodeConfig = useMemo(() => {
    if (!selectedNode) return null;
    return nodeConfigs.get(selectedNode.id) || null;
  }, [nodeConfigs, selectedNode]);

  const isSelectedNodePowered = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    return powerPowered.has(selectedNode.id);
  }, [powerPowered, isSimulating, selectedNode]);

  const isSelectedNodeControlPowered = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    return controlPowered.has(selectedNode.id);
  }, [controlPowered, isSimulating, selectedNode]);

  const isSelectedNodeCoil = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    return coilEnergized.has(selectedNode.id);
  }, [coilEnergized, isSimulating, selectedNode]);

  const selectedPowerRole = selectedNode ? getPowerRole(selectedNode) : 'load';
  const selectedSwitchingMode = selectedNodeConfig?.switchingMode || 'none';
  const selectedManualState = selectedNodeConfig?.manualState ?? false;
  const selectedControlRole = selectedNodeConfig?.controlRole || 'none';
  const selectedControlState = selectedNodeConfig?.controlState ?? false;
  const selectedContactType = selectedNodeConfig?.contactType || 'no';
  const selectedContactLinkTag = selectedNodeConfig?.contactLinkTag || '';
  const selectedInterlockTags = selectedNodeConfig?.interlockTags || '';
  const selectedEdgeType = selectedEdge?.data?.circuitType || 'power';
  const selectedEdgeSource = selectedEdge ? nodeById.get(selectedEdge.source) : null;
  const selectedEdgeTarget = selectedEdge ? nodeById.get(selectedEdge.target) : null;

  const selectedContactClosed = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    if (selectedControlRole !== 'contact') return false;
    if (!selectedNodeConfig) return false;
    return isContactClosed(selectedNodeConfig, coilTagSet);
  }, [coilTagSet, isSimulating, selectedControlRole, selectedNode, selectedNodeConfig]);

  const selectedInterlockActive = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    if (selectedControlRole !== 'coil') return false;
    if (!selectedNodeConfig) return false;
    return isInterlockedByTags(selectedNodeConfig, coilTagSet, getNodeTag(selectedNode));
  }, [coilTagSet, isSimulating, selectedControlRole, selectedNode, selectedNodeConfig]);

  const panelFrameStyle = useMemo(
    () => ({
      width: Math.max(200, panelInfo.width * panelInfo.scale),
      height: Math.max(200, panelInfo.height * panelInfo.scale)
    }),
    [panelInfo.height, panelInfo.scale, panelInfo.width]
  );

  return (
    <div className="panel-builder">
      <div className="panel-builder-header">
        <div>
          <h2>Montagem do Quadro</h2>
          <p>Arraste componentes e conecte para visualizar o quadro montado.</p>
        </div>
        <div className="panel-actions">
          <div className="panel-circuit-toggle">
            {CIRCUIT_OPTIONS.map((option) => (
              <button
                key={option.value}
                className={`btn ${
                  connectionMode === option.value ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setConnectionMode(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button className="btn btn-secondary" onClick={handleFitView}>
            <Ruler size={18} />
            Ajustar Visualização
          </button>
          <button
            className={`btn ${isSimulating ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setIsSimulating((prev) => !prev)}
          >
            {isSimulating ? <Pause size={18} /> : <Play size={18} />}
            {isSimulating ? 'Parar Simulação' : 'Simular'}
          </button>
        </div>
      </div>

      <div className="panel-builder-content">
        <div className="panel-sidebar">
          <div className="panel-settings">
            <h3>Configuração do Quadro</h3>
            <div className="form-group">
              <label>Nome do Quadro</label>
              <input
                type="text"
                className="input"
                value={panelInfo.name}
                onChange={(e) => setPanelInfo({ name: e.target.value })}
              />
            </div>
            <div className="form-grid compact">
              <div className="form-group">
                <label>Largura (mm)</label>
                <input
                  type="number"
                  className="input"
                  value={panelInfo.width}
                  onChange={(e) => setPanelInfo({ width: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label>Altura (mm)</label>
                <input
                  type="number"
                  className="input"
                  value={panelInfo.height}
                  onChange={(e) => setPanelInfo({ height: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label>Escala (mm → px)</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={panelInfo.scale}
                  onChange={(e) => setPanelInfo({ scale: parseFloat(e.target.value) || 1 })}
                />
              </div>
            </div>
          </div>

          <ComponentLibrary
            title="Componentes do Quadro"
            placeholder="Buscar componentes do quadro..."
            categories={panelCategories}
            getComponents={getComponentsByCategory}
            searchFn={(query) => searchComponents(query, PANEL_CATEGORY_IDS)}
            defaultExpanded={['panel', 'protection']}
          />
        </div>

        <div className="panel-canvas">
          <ReactFlowProvider>
            <div className="panel-canvas-inner" ref={reactFlowWrapper}>
              <ReactFlow
                nodes={displayNodes}
                edges={displayEdges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={handleNodeClick}
                onEdgeClick={handleEdgeClick}
                onPaneClick={handlePaneClick}
                onNodeDragStop={handleNodeDragStop}
                onInit={(instance) => (reactFlowInstance.current = instance)}
                nodeTypes={nodeTypes}
                snapToGrid
                snapGrid={[10, 10]}
                fitView
              >
                <div className="panel-frame" style={panelFrameStyle}>
                  <div className="panel-rail panel-rail-top" />
                  <div className="panel-rail panel-rail-bottom" />
                </div>
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={10}
                  size={1}
                  color="#1e293b"
                />
                <Controls />
                <MiniMap
                  nodeColor={(node) => {
                    const category = node.data?.component?.category;
                    const colorMap = {
                      panel: '#14b8a6',
                      protection: '#ef4444',
                      contactor: '#8b5cf6',
                      plc: '#3b82f6',
                      inverter: '#f97316',
                      sensor: '#10b981',
                      actuator: '#06b6d4'
                    };
                    return colorMap[category] || '#6b7280';
                  }}
                  maskColor="rgba(0, 0, 0, 0.6)"
                />
              </ReactFlow>
            </div>
          </ReactFlowProvider>
        </div>

        <div className="panel-properties">
          <div className="panel-header">
            <h3>Propriedades</h3>
          </div>
          <div className="panel-content">
            {!selectedNode && !selectedEdge && (
              <div className="empty-state">
                <p>Selecione um componente ou conexão para editar.</p>
              </div>
            )}

            {selectedEdge && (
              <>
                <div className="component-info">
                  <h4>Conexão</h4>
                  <p className="component-type">
                    {selectedEdgeSource?.data?.label || selectedEdgeSource?.data?.component?.name || 'Origem'}
                    {' '}
                    →{' '}
                    {selectedEdgeTarget?.data?.label || selectedEdgeTarget?.data?.component?.name || 'Destino'}
                  </p>
                  <p className="part-number">ID: {selectedEdge.id}</p>
                </div>

                <div className="divider" />

                <div className="form-group">
                  <label>Tipo de Circuito</label>
                  <select
                    className="input"
                    value={selectedEdgeType}
                    onChange={(e) =>
                      updatePanelEdge(selectedEdge.id, {
                        data: { ...(selectedEdge.data || {}), circuitType: e.target.value }
                      })
                    }
                  >
                    {CIRCUIT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="btn btn-secondary"
                  onClick={() => deletePanelEdge(selectedEdge.id)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Trash2 size={18} />
                  Excluir Conexão
                </button>
              </>
            )}

            {selectedNode && (
              <>
                <div className="component-info">
                  <div className="info-header">
                    <div className="manufacturer-badge">
                      {selectedNode.data?.component?.manufacturer || 'N/A'}
                    </div>
                    <div className="price-tag">
                      R$ {selectedNode.data?.component?.price?.toFixed(2) || '0.00'}
                    </div>
                  </div>
                  <h4>{selectedNode.data?.component?.name}</h4>
                  <p className="component-type">{selectedNode.data?.component?.type}</p>
                  <p className="part-number">P/N: {selectedNode.data?.component?.partNumber}</p>
                </div>

                <div className="divider" />

                <div className="form-group">
                  <label>Identificação (Tag)</label>
                  <input
                    type="text"
                    className="input"
                    value={selectedNode.data?.tag || ''}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, tag: e.target.value }
                      })
                    }
                    placeholder="Ex: QD01, DJG, F24V"
                  />
                </div>

                <div className="form-group">
                  <label>Descrição</label>
                  <input
                    type="text"
                    className="input"
                    value={selectedNode.data?.label || ''}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, label: e.target.value }
                      })
                    }
                    placeholder="Descrição do componente"
                  />
                </div>

                <div className="form-group">
                  <label>Função Elétrica</label>
                  <select
                    className="input"
                    value={selectedPowerRole}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, powerRole: e.target.value }
                      })
                    }
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Comutação (Potência)</label>
                  <select
                    className="input"
                    value={selectedSwitchingMode}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, switchingMode: e.target.value }
                      })
                    }
                  >
                    {SWITCHING_OPTIONS.map((mode) => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedSwitchingMode === 'manual' && (
                  <div className="form-group">
                    <label>Estado (Potência)</label>
                    <select
                      className="input"
                      value={selectedManualState ? 'closed' : 'open'}
                      onChange={(e) =>
                        updatePanelNode(selectedNode.id, {
                          data: { ...selectedNode.data, manualState: e.target.value === 'closed' }
                        })
                      }
                    >
                      <option value="closed">Fechado</option>
                      <option value="open">Aberto</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label>Função no Controle</label>
                  <select
                    className="input"
                    value={selectedControlRole}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, controlRole: e.target.value }
                      })
                    }
                  >
                    {CONTROL_ROLE_OPTIONS.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                {(selectedControlRole === 'source' || selectedControlRole === 'switch') && (
                  <div className="form-group">
                    <label>Estado do Controle</label>
                    <select
                      className="input"
                      value={selectedControlState ? 'on' : 'off'}
                      onChange={(e) =>
                        updatePanelNode(selectedNode.id, {
                          data: { ...selectedNode.data, controlState: e.target.value === 'on' }
                        })
                      }
                    >
                      <option value="on">Ativo</option>
                      <option value="off">Inativo</option>
                    </select>
                  </div>
                )}

                {selectedControlRole === 'contact' && (
                  <>
                    <div className="form-group">
                      <label>Tipo de Contato</label>
                      <select
                        className="input"
                        value={selectedContactType}
                        onChange={(e) =>
                          updatePanelNode(selectedNode.id, {
                            data: { ...selectedNode.data, contactType: e.target.value }
                          })
                        }
                      >
                        {CONTACT_TYPE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Tag da Bobina Associada</label>
                      <input
                        type="text"
                        className="input"
                        value={selectedContactLinkTag}
                        onChange={(e) =>
                          updatePanelNode(selectedNode.id, {
                            data: { ...selectedNode.data, contactLinkTag: e.target.value }
                          })
                        }
                        placeholder="Ex: K1, KM2"
                      />
                    </div>
                  </>
                )}

                {selectedControlRole === 'coil' && (
                  <div className="form-group">
                    <label>Intertravamento (Tags)</label>
                    <input
                      type="text"
                      className="input"
                      value={selectedInterlockTags}
                      onChange={(e) =>
                        updatePanelNode(selectedNode.id, {
                          data: { ...selectedNode.data, interlockTags: e.target.value }
                        })
                      }
                      placeholder="Ex: K2, K3"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Observações</label>
                  <textarea
                    className="input"
                    rows="3"
                    value={selectedNode.data?.notes || ''}
                    onChange={(e) =>
                      updatePanelNode(selectedNode.id, {
                        data: { ...selectedNode.data, notes: e.target.value }
                      })
                    }
                    placeholder="Notas de montagem, alimentação, bornes..."
                  />
                </div>

                <div className="divider" />

                <div className="specs-section">
                  <h5>Status da Simulação</h5>
                  <div className="spec-row">
                    <span className="spec-label">Potência</span>
                    <span className="spec-value">
                      {isSimulating
                        ? isSelectedNodePowered
                          ? 'Energizado'
                          : 'Sem Energia'
                        : 'Simulação inativa'}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Controle</span>
                    <span className="spec-value">
                      {isSimulating
                        ? isSelectedNodeControlPowered
                          ? 'Ativo'
                          : 'Inativo'
                        : 'Simulação inativa'}
                    </span>
                  </div>
                  {selectedControlRole === 'contact' && (
                    <div className="spec-row">
                      <span className="spec-label">Contato</span>
                      <span className="spec-value">
                        {isSimulating
                          ? selectedContactClosed
                            ? 'Fechado'
                            : 'Aberto'
                          : 'Simulação inativa'}
                      </span>
                    </div>
                  )}
                  {selectedControlRole === 'coil' && (
                    <div className="spec-row">
                      <span className="spec-label">Bobina</span>
                      <span className="spec-value">
                        {isSimulating
                          ? isSelectedNodeCoil
                            ? 'Energizada'
                            : 'Desenergizada'
                          : 'Simulação inativa'}
                      </span>
                    </div>
                  )}
                  {selectedControlRole === 'coil' && (
                    <div className="spec-row">
                      <span className="spec-label">Intertravamento</span>
                      <span className="spec-value">
                        {isSimulating
                          ? selectedInterlockActive
                            ? 'Ativo'
                            : 'Ok'
                          : 'Simulação inativa'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="divider" />

                <button
                  className="btn btn-secondary"
                  onClick={() => deletePanelNode(selectedNode.id)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Trash2 size={18} />
                  Excluir Componente
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
