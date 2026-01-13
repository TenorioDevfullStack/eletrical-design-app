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
import SchematicNode from './SchematicNode';
import useProjectStore from '../../store/projectStore';
import {
  schematicCategories,
  getSchematicComponentsByCategory,
  searchSchematicComponents
} from '../../data/schematicComponents';
import 'reactflow/dist/style.css';

const nodeTypes = {
  schematicNode: SchematicNode
};

const ROLE_OPTIONS = [
  { value: 'source', label: 'Fonte' },
  { value: 'distribution', label: 'Distribuicao' },
  { value: 'load', label: 'Carga' },
  { value: 'control', label: 'Controle' }
];

const SWITCHING_OPTIONS = [
  { value: 'none', label: 'Passagem' },
  { value: 'manual', label: 'Manual' },
  { value: 'contact', label: 'Contato' },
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
  { value: 'power', label: 'Potencia' },
  { value: 'control', label: 'Controle' }
];

const DEFAULT_ROLE_BY_CATEGORY = {
  source: 'source',
  protection: 'distribution',
  control: 'control',
  contact: 'distribution',
  load: 'load',
  utility: 'distribution'
};

const DEFAULT_SWITCHING_MODE_BY_CATEGORY = {
  protection: 'manual',
  contact: 'contact'
};

const DEFAULT_CONTROL_ROLE_BY_CATEGORY = {
  control: 'switch',
  contact: 'contact'
};

const CIRCUIT_COLORS = {
  power: { base: '#3b82f6', active: '#22c55e' },
  control: { base: '#f59e0b', active: '#fbbf24' }
};

function parseNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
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
    node.data?.controlState ?? component.controlState ?? (controlRole === 'source');

  const contactType =
    node.data?.contactType ?? component.contactType ?? 'no';

  const contactLinkTag =
    node.data?.contactLinkTag ?? component.contactLinkTag ?? '';

  const interlockTags =
    node.data?.interlockTags ?? component.interlockTags ?? '';

  const sourceVoltage = parseNumber(
    node.data?.sourceVoltage ?? component.voltage ?? null
  );

  const loadPower = parseNumber(
    node.data?.loadPower ?? component.loadPower ?? null
  );

  const loadResistance = parseNumber(
    node.data?.loadResistance ?? component.loadResistance ?? null
  );

  const loadVoltage = parseNumber(
    node.data?.loadVoltage ?? component.loadVoltage ?? null
  );

  return {
    switchingMode,
    manualState,
    controlRole,
    controlState,
    contactType,
    contactLinkTag,
    interlockTags,
    sourceVoltage,
    loadPower,
    loadResistance,
    loadVoltage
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

function isPowerPassThrough(config, coilEnergized, coilTagSet, node) {
  if (config.switchingMode === 'manual') {
    return config.manualState;
  }
  if (config.switchingMode === 'contact') {
    return isContactClosed(config, coilTagSet);
  }
  if (config.switchingMode === 'coil') {
    if (coilEnergized?.has(node?.id)) return true;
    const nodeTag = node ? getNodeTag(node) : '';
    if (nodeTag && coilTagSet.has(nodeTag)) return true;
    const linkTags = parseTagList(config.contactLinkTag);
    return linkTags.some((tag) => coilTagSet.has(tag));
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

export default function SchematicBuilder() {
  const reactFlowWrapper = useRef(null);
  const reactFlowInstance = useRef(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [connectionMode, setConnectionMode] = useState('power');

  const {
    schematicInfo,
    schematicNodes,
    schematicEdges,
    setSchematicInfo,
    setSchematicNodes,
    setSchematicEdges,
    addSchematicNode,
    addSchematicEdge,
    updateSchematicNode,
    deleteSchematicNode,
    updateSchematicEdge,
    deleteSchematicEdge,
    saveToHistory
  } = useProjectStore();

  const nodeById = useMemo(
    () => new Map(schematicNodes.map((node) => [node.id, node])),
    [schematicNodes]
  );

  const nodeConfigs = useMemo(() => {
    const configs = new Map();
    schematicNodes.forEach((node) => {
      configs.set(node.id, getNodeConfig(node));
    });
    return configs;
  }, [schematicNodes]);

  const controlEdges = useMemo(
    () => schematicEdges.filter((edge) => getCircuitType(edge) === 'control'),
    [schematicEdges]
  );

  const powerEdges = useMemo(
    () => schematicEdges.filter((edge) => getCircuitType(edge) === 'power'),
    [schematicEdges]
  );

  const controlAdjacency = useMemo(
    () => buildAdjacency(schematicNodes, controlEdges),
    [schematicNodes, controlEdges]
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
      const sourceIds = schematicNodes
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
      schematicNodes.forEach((node) => {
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
  }, [controlAdjacency, isSimulating, nodeById, nodeConfigs, schematicNodes]);

  const powerPowered = useMemo(() => {
    if (!isSimulating) {
      return new Set();
    }

    const adjacency = buildAdjacency(schematicNodes, powerEdges);
    const sourceIds = schematicNodes
      .filter((node) => {
        const config = nodeConfigs.get(node.id);
        const role = getPowerRole(node);
        if (role !== 'source') return false;
        return config ? isPowerPassThrough(config, coilEnergized, coilTagSet, node) : true;
      })
      .map((node) => node.id);

    return computeReachable(nodeById, adjacency, sourceIds, (node) => {
      const config = nodeConfigs.get(node.id);
      return config ? isPowerPassThrough(config, coilEnergized, coilTagSet, node) : true;
    });
  }, [coilEnergized, coilTagSet, isSimulating, nodeById, nodeConfigs, schematicNodes, powerEdges]);

  const { voltageById, currentById, conflictById } = useMemo(() => {
    const voltageMap = new Map();
    const currentMap = new Map();
    const conflictSet = new Set();

    if (!isSimulating) {
      return { voltageById: voltageMap, currentById: currentMap, conflictById: conflictSet };
    }

    const adjacency = buildAdjacency(schematicNodes, powerEdges);
    const tolerance = 0.5;

    schematicNodes.forEach((node) => {
      const role = getPowerRole(node);
      const config = nodeConfigs.get(node.id);
      if (role !== 'source') return;
      const voltage = config?.sourceVoltage;
      if (voltage === null || voltage === undefined) return;

      const queue = [node.id];
      const visited = new Set();
      while (queue.length > 0) {
        const current = queue.shift();
        if (visited.has(current)) continue;
        visited.add(current);

        if (!powerPowered.has(current)) continue;

        const existing = voltageMap.get(current);
        if (existing === undefined) {
          voltageMap.set(current, voltage);
        } else if (Math.abs(existing - voltage) > tolerance) {
          conflictSet.add(current);
        }

        const currentNode = nodeById.get(current);
        if (!currentNode) continue;
        const currentConfig = nodeConfigs.get(current);
        const canPass = currentConfig
          ? isPowerPassThrough(currentConfig, coilEnergized, coilTagSet, currentNode)
          : true;
        if (!canPass) continue;

        const neighbors = adjacency.get(current) || new Set();
        neighbors.forEach((neighbor) => {
          if (!visited.has(neighbor)) {
            queue.push(neighbor);
          }
        });
      }
    });

    schematicNodes.forEach((node) => {
      if (!powerPowered.has(node.id)) return;
      const config = nodeConfigs.get(node.id);
      if (!config) return;
      const voltage = voltageMap.get(node.id);
      if (voltage === undefined) return;

      if (config.loadResistance && config.loadResistance > 0) {
        currentMap.set(node.id, voltage / config.loadResistance);
        return;
      }

      if (config.loadPower && config.loadPower > 0) {
        const referenceVoltage = config.loadVoltage || voltage;
        if (referenceVoltage > 0) {
          currentMap.set(node.id, config.loadPower / referenceVoltage);
        }
      }
    });

    return { voltageById: voltageMap, currentById: currentMap, conflictById: conflictSet };
  }, [
    coilEnergized,
    coilTagSet,
    isSimulating,
    nodeById,
    nodeConfigs,
    powerEdges,
    powerPowered,
    schematicNodes
  ]);

  const handleNodesChange = useCallback(
    (changes) => {
      setSchematicNodes(applyNodeChanges(changes, schematicNodes));
      if (changes.some((change) => change.type === 'remove')) {
        saveToHistory();
      }
    },
    [schematicNodes, saveToHistory, setSchematicNodes]
  );

  const handleEdgesChange = useCallback(
    (changes) => {
      setSchematicEdges(applyEdgeChanges(changes, schematicEdges));
      if (changes.some((change) => change.type === 'remove')) {
        saveToHistory();
      }
    },
    [schematicEdges, saveToHistory, setSchematicEdges]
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
      addSchematicEdge(newEdge);
    },
    [addSchematicEdge, connectionMode]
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

      const powerRole = component.powerRole || DEFAULT_ROLE_BY_CATEGORY[component.category] || 'load';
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
      const sourceVoltage =
        parseNumber(component.voltage ?? null);
      const loadPower =
        parseNumber(component.loadPower ?? null);
      const loadResistance =
        parseNumber(component.loadResistance ?? null);
      const loadVoltage =
        parseNumber(component.loadVoltage ?? null);

      const newNode = {
        type: 'schematicNode',
        position,
        className: 'schematic-node-wrapper',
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
          sourceVoltage,
          loadPower,
          loadResistance,
          loadVoltage
        }
      };

      addSchematicNode(newNode);
    },
    [addSchematicNode]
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
      schematicNodes.map((node) => {
        const config = nodeConfigs.get(node.id);
        const contactClosed =
          isSimulating &&
          config &&
          (config.controlRole === 'contact' || config.switchingMode === 'contact')
            ? isContactClosed(config, coilTagSet)
            : false;

        return {
          ...node,
          className: node.className || 'schematic-node-wrapper',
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
            sourceVoltage: config?.sourceVoltage ?? node.data?.sourceVoltage,
            loadPower: config?.loadPower ?? node.data?.loadPower,
            loadResistance: config?.loadResistance ?? node.data?.loadResistance,
            loadVoltage: config?.loadVoltage ?? node.data?.loadVoltage,
            powered: isSimulating && powerPowered.has(node.id),
            controlPowered: isSimulating && controlPowered.has(node.id),
            coilEnergized: isSimulating && coilEnergized.has(node.id),
            contactClosed,
            voltage: isSimulating ? (voltageById.get(node.id) ?? null) : null,
            current: isSimulating ? (currentById.get(node.id) ?? null) : null,
            voltageConflict: isSimulating && conflictById.has(node.id)
          }
        };
      }),
    [
      schematicNodes,
      nodeConfigs,
      isSimulating,
      powerPowered,
      controlPowered,
      coilEnergized,
      coilTagSet,
      voltageById,
      currentById,
      conflictById
    ]
  );

  const displayEdges = useMemo(
    () =>
      schematicEdges.map((edge) => {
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
    [schematicEdges, powerPowered, controlPowered, isSimulating]
  );

  const selectedNode = useMemo(
    () => schematicNodes.find((node) => node.id === selectedNodeId) || null,
    [schematicNodes, selectedNodeId]
  );

  const selectedEdge = useMemo(
    () => schematicEdges.find((edge) => edge.id === selectedEdgeId) || null,
    [schematicEdges, selectedEdgeId]
  );

  const selectedNodeConfig = useMemo(() => {
    if (!selectedNode) return null;
    return nodeConfigs.get(selectedNode.id) || null;
  }, [nodeConfigs, selectedNode]);

  const selectedPowerRole = selectedNode ? getPowerRole(selectedNode) : 'load';
  const selectedSwitchingMode = selectedNodeConfig?.switchingMode || 'none';
  const selectedManualState = selectedNodeConfig?.manualState ?? false;
  const selectedControlRole = selectedNodeConfig?.controlRole || 'none';
  const selectedControlState = selectedNodeConfig?.controlState ?? false;
  const selectedContactType = selectedNodeConfig?.contactType || 'no';
  const selectedContactLinkTag = selectedNodeConfig?.contactLinkTag || '';
  const selectedInterlockTags = selectedNodeConfig?.interlockTags || '';
  const selectedSourceVoltage = selectedNodeConfig?.sourceVoltage ?? null;
  const selectedLoadPower = selectedNodeConfig?.loadPower ?? null;
  const selectedLoadResistance = selectedNodeConfig?.loadResistance ?? null;
  const selectedLoadVoltage = selectedNodeConfig?.loadVoltage ?? null;
  const selectedEdgeType = selectedEdge?.data?.circuitType || 'power';
  const selectedEdgeSource = selectedEdge ? nodeById.get(selectedEdge.source) : null;
  const selectedEdgeTarget = selectedEdge ? nodeById.get(selectedEdge.target) : null;

  const selectedContactClosed = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    if (!selectedNodeConfig) return false;
    if (selectedControlRole !== 'contact' && selectedSwitchingMode !== 'contact') return false;
    return isContactClosed(selectedNodeConfig, coilTagSet);
  }, [
    coilTagSet,
    isSimulating,
    selectedControlRole,
    selectedNode,
    selectedNodeConfig,
    selectedSwitchingMode
  ]);

  const selectedInterlockActive = useMemo(() => {
    if (!selectedNode || !isSimulating) return false;
    if (selectedControlRole !== 'coil') return false;
    if (!selectedNodeConfig) return false;
    return isInterlockedByTags(selectedNodeConfig, coilTagSet, getNodeTag(selectedNode));
  }, [coilTagSet, isSimulating, selectedControlRole, selectedNode, selectedNodeConfig]);

  const selectedVoltage = selectedNode ? voltageById.get(selectedNode.id) : null;
  const selectedCurrent = selectedNode ? currentById.get(selectedNode.id) : null;
  const selectedVoltageConflict = selectedNode ? conflictById.has(selectedNode.id) : false;

  return (
    <div className="schematic-builder">
      <div className="schematic-builder-header">
        <div>
          <h2>Esquematico 2D</h2>
          <p>Separacao de potencia e controle com simulacao logica.</p>
        </div>
        <div className="schematic-actions">
          <div className="schematic-circuit-toggle">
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
            Ajustar Visualizacao
          </button>
          <button
            className={`btn ${isSimulating ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setIsSimulating((prev) => !prev)}
          >
            {isSimulating ? <Pause size={18} /> : <Play size={18} />}
            {isSimulating ? 'Parar Simulacao' : 'Simular'}
          </button>
        </div>
      </div>

      <div className="schematic-builder-content">
        <div className="schematic-sidebar">
          <div className="schematic-settings">
            <h3>Configuracao do Esquema</h3>
            <div className="form-group">
              <label>Nome do Esquema</label>
              <input
                type="text"
                className="input"
                value={schematicInfo.name}
                onChange={(e) => setSchematicInfo({ name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Escala (mm -> px)</label>
              <input
                type="number"
                step="0.1"
                className="input"
                value={schematicInfo.scale}
                onChange={(e) => setSchematicInfo({ scale: parseFloat(e.target.value) || 1 })}
              />
            </div>
          </div>

          <ComponentLibrary
            title="Componentes do Esquema"
            placeholder="Buscar componentes do esquema..."
            categories={schematicCategories}
            getComponents={getSchematicComponentsByCategory}
            searchFn={searchSchematicComponents}
            defaultExpanded={['source', 'control']}
          />
        </div>

        <div className="schematic-canvas">
          <ReactFlowProvider>
            <div className="schematic-canvas-inner" ref={reactFlowWrapper}>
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
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={12}
                  size={1}
                  color="#1e293b"
                />
                <Controls />
                <MiniMap
                  nodeColor={(node) => {
                    const category = node.data?.component?.category;
                    const colorMap = {
                      source: '#f97316',
                      protection: '#ef4444',
                      control: '#8b5cf6',
                      contact: '#10b981',
                      load: '#06b6d4',
                      utility: '#94a3b8'
                    };
                    return colorMap[category] || '#6b7280';
                  }}
                  maskColor="rgba(0, 0, 0, 0.6)"
                />
              </ReactFlow>
            </div>
          </ReactFlowProvider>
        </div>

        <div className="schematic-properties">
          <div className="panel-header">
            <h3>Propriedades</h3>
          </div>
          <div className="panel-content">
            {!selectedNode && !selectedEdge && (
              <div className="empty-state">
                <p>Selecione um componente ou conexao para editar.</p>
              </div>
            )}

            {selectedEdge && (
              <>
                <div className="component-info">
                  <h4>Conexao</h4>
                  <p className="component-type">
                    {selectedEdgeSource?.data?.label || selectedEdgeSource?.data?.component?.name || 'Origem'}
                    {' '}
                    ->{' '}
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
                      updateSchematicEdge(selectedEdge.id, {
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
                  onClick={() => deleteSchematicEdge(selectedEdge.id)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Trash2 size={18} />
                  Excluir Conexao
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
                  <label>Identificacao (Tag)</label>
                  <input
                    type="text"
                    className="input"
                    value={selectedNode.data?.tag || ''}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
                        data: { ...selectedNode.data, tag: e.target.value }
                      })
                    }
                    placeholder="Ex: QF1, KM1, S1"
                  />
                </div>

                <div className="form-group">
                  <label>Descricao</label>
                  <input
                    type="text"
                    className="input"
                    value={selectedNode.data?.label || ''}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
                        data: { ...selectedNode.data, label: e.target.value }
                      })
                    }
                    placeholder="Descricao do simbolo"
                  />
                </div>

                <div className="form-group">
                  <label>Funcao no Circuito</label>
                  <select
                    className="input"
                    value={selectedPowerRole}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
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
                  <label>Comutacao (Potencia)</label>
                  <select
                    className="input"
                    value={selectedSwitchingMode}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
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
                    <label>Estado (Potencia)</label>
                    <select
                      className="input"
                      value={selectedManualState ? 'closed' : 'open'}
                      onChange={(e) =>
                        updateSchematicNode(selectedNode.id, {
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
                  <label>Funcao no Controle</label>
                  <select
                    className="input"
                    value={selectedControlRole}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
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
                        updateSchematicNode(selectedNode.id, {
                          data: { ...selectedNode.data, controlState: e.target.value === 'on' }
                        })
                      }
                    >
                      <option value="on">Ativo</option>
                      <option value="off">Inativo</option>
                    </select>
                  </div>
                )}

                {(selectedControlRole === 'contact' || selectedSwitchingMode === 'contact') && (
                  <>
                    <div className="form-group">
                      <label>Tipo de Contato</label>
                      <select
                        className="input"
                        value={selectedContactType}
                        onChange={(e) =>
                          updateSchematicNode(selectedNode.id, {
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
                          updateSchematicNode(selectedNode.id, {
                            data: { ...selectedNode.data, contactLinkTag: e.target.value }
                          })
                        }
                        placeholder="Ex: KM1, K2"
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
                        updateSchematicNode(selectedNode.id, {
                          data: { ...selectedNode.data, interlockTags: e.target.value }
                        })
                      }
                      placeholder="Ex: KM2, KM3"
                    />
                  </div>
                )}

                {selectedPowerRole === 'source' && (
                  <div className="form-group">
                    <label>Tensao de Fonte (V)</label>
                    <input
                      type="number"
                      className="input"
                      value={selectedSourceVoltage ?? ''}
                      onChange={(e) =>
                        updateSchematicNode(selectedNode.id, {
                          data: { ...selectedNode.data, sourceVoltage: parseNumber(e.target.value) }
                        })
                      }
                      placeholder="Ex: 220"
                    />
                  </div>
                )}

                {selectedPowerRole === 'load' && (
                  <>
                    <div className="form-group">
                      <label>Potencia da Carga (W)</label>
                      <input
                        type="number"
                        className="input"
                        value={selectedLoadPower ?? ''}
                        onChange={(e) =>
                          updateSchematicNode(selectedNode.id, {
                            data: { ...selectedNode.data, loadPower: parseNumber(e.target.value) }
                          })
                        }
                        placeholder="Ex: 1500"
                      />
                    </div>
                    <div className="form-group">
                      <label>Resistencia (Ohm)</label>
                      <input
                        type="number"
                        className="input"
                        value={selectedLoadResistance ?? ''}
                        onChange={(e) =>
                          updateSchematicNode(selectedNode.id, {
                            data: { ...selectedNode.data, loadResistance: parseNumber(e.target.value) }
                          })
                        }
                        placeholder="Ex: 50"
                      />
                    </div>
                    <div className="form-group">
                      <label>Tensao Nominal da Carga (V)</label>
                      <input
                        type="number"
                        className="input"
                        value={selectedLoadVoltage ?? ''}
                        onChange={(e) =>
                          updateSchematicNode(selectedNode.id, {
                            data: { ...selectedNode.data, loadVoltage: parseNumber(e.target.value) }
                          })
                        }
                        placeholder="Ex: 380"
                      />
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label>Observacoes</label>
                  <textarea
                    className="input"
                    rows="3"
                    value={selectedNode.data?.notes || ''}
                    onChange={(e) =>
                      updateSchematicNode(selectedNode.id, {
                        data: { ...selectedNode.data, notes: e.target.value }
                      })
                    }
                    placeholder="Notas de instalacao, cabos, referencia..."
                  />
                </div>

                <div className="divider" />

                <div className="specs-section">
                  <h5>Status da Simulacao</h5>
                  <div className="spec-row">
                    <span className="spec-label">Potencia</span>
                    <span className="spec-value">
                      {isSimulating
                        ? powerPowered.has(selectedNode.id)
                          ? 'Energizado'
                          : 'Sem Energia'
                        : 'Simulacao inativa'}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Controle</span>
                    <span className="spec-value">
                      {isSimulating
                        ? controlPowered.has(selectedNode.id)
                          ? 'Ativo'
                          : 'Inativo'
                        : 'Simulacao inativa'}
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
                          : 'Simulacao inativa'}
                      </span>
                    </div>
                  )}
                  {selectedSwitchingMode === 'contact' && selectedControlRole !== 'contact' && (
                    <div className="spec-row">
                      <span className="spec-label">Contato</span>
                      <span className="spec-value">
                        {isSimulating
                          ? selectedContactClosed
                            ? 'Fechado'
                            : 'Aberto'
                          : 'Simulacao inativa'}
                      </span>
                    </div>
                  )}
                  {selectedControlRole === 'coil' && (
                    <div className="spec-row">
                      <span className="spec-label">Bobina</span>
                      <span className="spec-value">
                        {isSimulating
                          ? coilEnergized.has(selectedNode.id)
                            ? 'Energizada'
                            : 'Desenergizada'
                          : 'Simulacao inativa'}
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
                          : 'Simulacao inativa'}
                      </span>
                    </div>
                  )}
                  <div className="spec-row">
                    <span className="spec-label">Tensao</span>
                    <span className="spec-value">
                      {isSimulating && selectedVoltage !== undefined && selectedVoltage !== null
                        ? `${selectedVoltage.toFixed(2)} V`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Corrente</span>
                    <span className="spec-value">
                      {isSimulating && selectedCurrent !== undefined && selectedCurrent !== null
                        ? `${selectedCurrent.toFixed(2)} A`
                        : 'N/A'}
                    </span>
                  </div>
                  {isSimulating && selectedVoltageConflict && (
                    <div className="spec-row">
                      <span className="spec-label">Conflito</span>
                      <span className="spec-value">Tensoes divergentes</span>
                    </div>
                  )}
                </div>

                <div className="divider" />

                <button
                  className="btn btn-secondary"
                  onClick={() => deleteSchematicNode(selectedNode.id)}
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
