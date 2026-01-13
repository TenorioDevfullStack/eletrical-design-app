import { create } from 'zustand';

const createDefaultProjectInfo = () => ({
    name: 'Novo Projeto',
    client: '',
    location: '',
    engineer: '',
    date: new Date().toISOString().split('T')[0],
    revision: '1.0'
});

const createDefaultPanelInfo = () => ({
    name: 'Quadro Principal',
    width: 800,
    height: 600,
    scale: 1
});

const createDefaultSchematicInfo = () => ({
    name: 'Esquema Principal',
    scale: 1
});

const createDefaultLadderRungs = () => ([
    { id: 1, elements: [], comment: '' }
]);

const createDefaultSingleLineElements = () => ([
    {
        id: 1,
        type: 'source',
        label: 'Concessionaria',
        voltage: '13.8 kV',
        power: '500 kVA',
        x: 400,
        y: 50
    }
]);

const createDefaultSingleLineConnections = () => ([]);

const useProjectStore = create((set, get) => ({
    // Project metadata
    projectInfo: createDefaultProjectInfo(),

    // Canvas nodes (components)
    nodes: [],

    // Canvas edges (connections)
    edges: [],

    // Panel layout metadata
    panelInfo: createDefaultPanelInfo(),

    // Panel nodes (components)
    panelNodes: [],

    // Panel edges (connections)
    panelEdges: [],

    // Schematic metadata
    schematicInfo: createDefaultSchematicInfo(),

    // Schematic nodes (symbols)
    schematicNodes: [],

    // Schematic edges (wires)
    schematicEdges: [],

    // Ladder diagram data
    ladderRungs: createDefaultLadderRungs(),

    // Single-line diagram data
    singleLineElements: createDefaultSingleLineElements(),
    singleLineConnections: createDefaultSingleLineConnections(),

    // Selected elements
    selectedNode: null,
    selectedEdge: null,

    // History for undo/redo
    history: [],
    historyIndex: -1,

    // Actions
    setProjectInfo: (info) => set({ projectInfo: { ...get().projectInfo, ...info } }),
    setPanelInfo: (info) => set({ panelInfo: { ...get().panelInfo, ...info } }),
    setSchematicInfo: (info) => set({ schematicInfo: { ...get().schematicInfo, ...info } }),
    setLadderRungs: (ladderRungs) => set({ ladderRungs }),
    setSingleLineElements: (singleLineElements) => set({ singleLineElements }),
    setSingleLineConnections: (singleLineConnections) => set({ singleLineConnections }),

    addNode: (node) => {
        const newNode = {
            id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            position: { x: 100, y: 100 },
            ...node,
            data: {
                ...node.data,
                label: node.data?.label || node.data?.component?.name || 'Component'
            }
        };

        set((state) => ({
            nodes: [...state.nodes, newNode]
        }));

        get().saveToHistory();
    },

    updateNode: (nodeId, updates) => {
        set((state) => ({
            nodes: state.nodes.map((node) =>
                node.id === nodeId
                    ? { ...node, ...updates, data: { ...node.data, ...updates.data } }
                    : node
            )
        }));

        get().saveToHistory();
    },

    deleteNode: (nodeId) => {
        set((state) => ({
            nodes: state.nodes.filter((node) => node.id !== nodeId),
            edges: state.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
            selectedNode: state.selectedNode?.id === nodeId ? null : state.selectedNode
        }));

        get().saveToHistory();
    },

    setNodes: (nodes) => set({ nodes }),
    setPanelNodes: (panelNodes) => set({ panelNodes }),
    setSchematicNodes: (schematicNodes) => set({ schematicNodes }),

    addEdge: (edge) => {
        const newEdge = {
            id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'smoothstep',
            animated: true,
            ...edge
        };

        set((state) => ({
            edges: [...state.edges, newEdge]
        }));

        get().saveToHistory();
    },

    updateEdge: (edgeId, updates) => {
        set((state) => ({
            edges: state.edges.map((edge) =>
                edge.id === edgeId ? { ...edge, ...updates } : edge
            )
        }));

        get().saveToHistory();
    },

    deleteEdge: (edgeId) => {
        set((state) => ({
            edges: state.edges.filter((edge) => edge.id !== edgeId),
            selectedEdge: state.selectedEdge?.id === edgeId ? null : state.selectedEdge
        }));

        get().saveToHistory();
    },

    setEdges: (edges) => set({ edges }),
    setPanelEdges: (panelEdges) => set({ panelEdges }),
    setSchematicEdges: (schematicEdges) => set({ schematicEdges }),

    setSelectedNode: (node) => set({ selectedNode: node, selectedEdge: null }),

    setSelectedEdge: (edge) => set({ selectedEdge: edge, selectedNode: null }),

    clearSelection: () => set({ selectedNode: null, selectedEdge: null }),

    // Panel actions
    addPanelNode: (node) => {
        const newNode = {
            id: `panel-node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            position: { x: 100, y: 100 },
            ...node,
            data: {
                ...node.data,
                label: node.data?.label || node.data?.component?.name || 'Component'
            }
        };

        set((state) => ({
            panelNodes: [...state.panelNodes, newNode]
        }));

        get().saveToHistory();
    },

    updatePanelNode: (nodeId, updates) => {
        set((state) => ({
            panelNodes: state.panelNodes.map((node) =>
                node.id === nodeId
                    ? { ...node, ...updates, data: { ...node.data, ...updates.data } }
                    : node
            )
        }));

        get().saveToHistory();
    },

    deletePanelNode: (nodeId) => {
        set((state) => ({
            panelNodes: state.panelNodes.filter((node) => node.id !== nodeId),
            panelEdges: state.panelEdges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
        }));

        get().saveToHistory();
    },

    addPanelEdge: (edge) => {
        const newEdge = {
            id: `panel-edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'smoothstep',
            animated: false,
            ...edge
        };

        set((state) => ({
            panelEdges: [...state.panelEdges, newEdge]
        }));

        get().saveToHistory();
    },

    updatePanelEdge: (edgeId, updates) => {
        set((state) => ({
            panelEdges: state.panelEdges.map((edge) =>
                edge.id === edgeId ? { ...edge, ...updates } : edge
            )
        }));

        get().saveToHistory();
    },

    deletePanelEdge: (edgeId) => {
        set((state) => ({
            panelEdges: state.panelEdges.filter((edge) => edge.id !== edgeId)
        }));

        get().saveToHistory();
    },

    // Schematic actions
    addSchematicNode: (node) => {
        const newNode = {
            id: `schematic-node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            position: { x: 120, y: 120 },
            ...node,
            data: {
                ...node.data,
                label: node.data?.label || node.data?.component?.name || 'Componente'
            }
        };

        set((state) => ({
            schematicNodes: [...state.schematicNodes, newNode]
        }));

        get().saveToHistory();
    },

    updateSchematicNode: (nodeId, updates) => {
        set((state) => ({
            schematicNodes: state.schematicNodes.map((node) =>
                node.id === nodeId
                    ? { ...node, ...updates, data: { ...node.data, ...updates.data } }
                    : node
            )
        }));

        get().saveToHistory();
    },

    deleteSchematicNode: (nodeId) => {
        set((state) => ({
            schematicNodes: state.schematicNodes.filter((node) => node.id !== nodeId),
            schematicEdges: state.schematicEdges.filter(
                (edge) => edge.source !== nodeId && edge.target !== nodeId
            )
        }));

        get().saveToHistory();
    },

    addSchematicEdge: (edge) => {
        const newEdge = {
            id: `schematic-edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'smoothstep',
            animated: false,
            ...edge
        };

        set((state) => ({
            schematicEdges: [...state.schematicEdges, newEdge]
        }));

        get().saveToHistory();
    },

    updateSchematicEdge: (edgeId, updates) => {
        set((state) => ({
            schematicEdges: state.schematicEdges.map((edge) =>
                edge.id === edgeId ? { ...edge, ...updates } : edge
            )
        }));

        get().saveToHistory();
    },

    deleteSchematicEdge: (edgeId) => {
        set((state) => ({
            schematicEdges: state.schematicEdges.filter((edge) => edge.id !== edgeId)
        }));

        get().saveToHistory();
    },

    // History management
    saveToHistory: () => {
        const state = get();
        const snapshot = {
            nodes: state.nodes,
            edges: state.edges,
            panelNodes: state.panelNodes,
            panelEdges: state.panelEdges,
            schematicNodes: state.schematicNodes,
            schematicEdges: state.schematicEdges
        };

        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(snapshot);

        // Limit history to 50 items
        if (newHistory.length > 50) {
            newHistory.shift();
        }

        set({
            history: newHistory,
            historyIndex: newHistory.length - 1
        });
    },

    undo: () => {
        const state = get();
        if (state.historyIndex > 0) {
            const newIndex = state.historyIndex - 1;
            const snapshot = state.history[newIndex];

            set({
                nodes: snapshot.nodes,
                edges: snapshot.edges,
                panelNodes: snapshot.panelNodes || [],
                panelEdges: snapshot.panelEdges || [],
                schematicNodes: snapshot.schematicNodes || [],
                schematicEdges: snapshot.schematicEdges || [],
                historyIndex: newIndex
            });
        }
    },

    redo: () => {
        const state = get();
        if (state.historyIndex < state.history.length - 1) {
            const newIndex = state.historyIndex + 1;
            const snapshot = state.history[newIndex];

            set({
                nodes: snapshot.nodes,
                edges: snapshot.edges,
                panelNodes: snapshot.panelNodes || [],
                panelEdges: snapshot.panelEdges || [],
                schematicNodes: snapshot.schematicNodes || [],
                schematicEdges: snapshot.schematicEdges || [],
                historyIndex: newIndex
            });
        }
    },

    // Project management
    saveProject: () => {
        const state = get();
        const project = {
            projectInfo: state.projectInfo,
            nodes: state.nodes,
            edges: state.edges,
            panelInfo: state.panelInfo,
            panelNodes: state.panelNodes,
            panelEdges: state.panelEdges,
            schematicInfo: state.schematicInfo,
            schematicNodes: state.schematicNodes,
            schematicEdges: state.schematicEdges,
            ladderRungs: state.ladderRungs,
            singleLineElements: state.singleLineElements,
            singleLineConnections: state.singleLineConnections,
            savedAt: new Date().toISOString()
        };

        localStorage.setItem('electrical-project', JSON.stringify(project));
        return project;
    },

    loadProject: (project) => {
        if (project) {
            set({
                projectInfo: project.projectInfo || createDefaultProjectInfo(),
                nodes: project.nodes || [],
                edges: project.edges || [],
                panelInfo: project.panelInfo || createDefaultPanelInfo(),
                panelNodes: project.panelNodes || [],
                panelEdges: project.panelEdges || [],
                schematicInfo: project.schematicInfo || createDefaultSchematicInfo(),
                schematicNodes: project.schematicNodes || [],
                schematicEdges: project.schematicEdges || [],
                ladderRungs: Array.isArray(project.ladderRungs)
                    ? project.ladderRungs
                    : createDefaultLadderRungs(),
                singleLineElements: Array.isArray(project.singleLineElements)
                    ? project.singleLineElements
                    : createDefaultSingleLineElements(),
                singleLineConnections: Array.isArray(project.singleLineConnections)
                    ? project.singleLineConnections
                    : createDefaultSingleLineConnections(),
                selectedNode: null,
                selectedEdge: null
            });

            get().saveToHistory();
        }
    },

    loadFromLocalStorage: () => {
        try {
            const saved = localStorage.getItem('electrical-project');
            if (saved) {
                const project = JSON.parse(saved);
                get().loadProject(project);
                return true;
            }
        } catch (error) {
            console.error('Error loading project:', error);
        }
        return false;
    },

    newProject: () => {
        set({
            projectInfo: createDefaultProjectInfo(),
            nodes: [],
            edges: [],
            panelInfo: createDefaultPanelInfo(),
            panelNodes: [],
            panelEdges: [],
            schematicInfo: createDefaultSchematicInfo(),
            schematicNodes: [],
            schematicEdges: [],
            ladderRungs: createDefaultLadderRungs(),
            singleLineElements: createDefaultSingleLineElements(),
            singleLineConnections: createDefaultSingleLineConnections(),
            selectedNode: null,
            selectedEdge: null,
            history: [],
            historyIndex: -1
        });
    },

    // Export functions
    exportToJSON: () => {
        const state = get();
        return JSON.stringify({
            projectInfo: state.projectInfo,
            nodes: state.nodes,
            edges: state.edges,
            panelInfo: state.panelInfo,
            panelNodes: state.panelNodes,
            panelEdges: state.panelEdges,
            schematicInfo: state.schematicInfo,
            schematicNodes: state.schematicNodes,
            schematicEdges: state.schematicEdges,
            ladderRungs: state.ladderRungs,
            singleLineElements: state.singleLineElements,
            singleLineConnections: state.singleLineConnections
        }, null, 2);
    },

    importFromJSON: (jsonString) => {
        try {
            const project = JSON.parse(jsonString);
            get().loadProject(project);
            return true;
        } catch (error) {
            console.error('Error importing project:', error);
            return false;
        }
    },

    // Get bill of materials
    getBOM: () => {
        const state = get();
        const bom = {};

        state.nodes.forEach((node) => {
            if (node.data?.component) {
                const comp = node.data.component;
                const key = comp.id;

                if (bom[key]) {
                    bom[key].quantity += 1;
                } else {
                    bom[key] = {
                        ...comp,
                        quantity: 1
                    };
                }
            }
        });

        state.panelNodes.forEach((node) => {
            if (node.data?.component) {
                const comp = node.data.component;
                const key = comp.id;

                if (bom[key]) {
                    bom[key].quantity += 1;
                } else {
                    bom[key] = {
                        ...comp,
                        quantity: 1
                    };
                }
            }
        });

        return Object.values(bom);
    }
}));

export default useProjectStore;
