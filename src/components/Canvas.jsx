import { useCallback, useRef } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    applyNodeChanges,
    applyEdgeChanges,
    BackgroundVariant
} from 'reactflow';
import 'reactflow/dist/style.css';

import useProjectStore from '../store/projectStore';
import ElectricalNode from './electrical/ElectricalNode';

const nodeTypes = {
    componentNode: ElectricalNode
};

export default function Canvas({ reactFlowWrapper, onViewportReady }) {
    const reactFlowInstance = useRef(null);

    const {
        nodes: storeNodes,
        edges: storeEdges,
        setNodes: setStoreNodes,
        setEdges: setStoreEdges,
        saveToHistory,
        addNode,
        addEdge: addStoreEdge,
        setSelectedNode,
        setSelectedEdge,
        clearSelection
    } = useProjectStore();

    // Sync with store
    const handleNodesChange = useCallback((changes) => {
        setStoreNodes(applyNodeChanges(changes, storeNodes));
        if (changes.some((change) => change.type === 'remove')) {
            saveToHistory();
        }
    }, [saveToHistory, setStoreNodes, storeNodes]);

    const handleEdgesChange = useCallback((changes) => {
        setStoreEdges(applyEdgeChanges(changes, storeEdges));
        if (changes.some((change) => change.type === 'remove')) {
            saveToHistory();
        }
    }, [saveToHistory, setStoreEdges, storeEdges]);

    const onConnect = useCallback((params) => {
        const newEdge = {
            ...params,
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#3b82f6', strokeWidth: 2 }
        };

        addStoreEdge(newEdge);
    }, [addStoreEdge]);

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback((event) => {
        event.preventDefault();

        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
        const data = event.dataTransfer.getData('application/reactflow');

        if (!data) return;

        const { type, component } = JSON.parse(data);
        const position = reactFlowInstance.current.project({
            x: event.clientX - reactFlowBounds.left,
            y: event.clientY - reactFlowBounds.top,
        });

        const newNode = {
            type,
            position,
            data: {
                component,
                label: component.name,
                tag: ''
            }
        };

        addNode(newNode);
    }, [addNode, reactFlowWrapper]);

    const onNodeClick = useCallback((event, node) => {
        setSelectedNode(node);
    }, [setSelectedNode]);

    const onEdgeClick = useCallback((event, edge) => {
        setSelectedEdge(edge);
    }, [setSelectedEdge]);

    const onPaneClick = useCallback(() => {
        clearSelection();
    }, [clearSelection]);

    const handleNodeDragStop = useCallback(() => {
        saveToHistory();
    }, [saveToHistory]);

    const handleInit = useCallback((instance) => {
        reactFlowInstance.current = instance;
        if (onViewportReady) {
            onViewportReady({
                zoomIn: (options) => instance.zoomIn?.(options),
                zoomOut: (options) => instance.zoomOut?.(options),
                fitView: (options) => instance.fitView?.(options)
            });
        }
    }, [onViewportReady]);

    return (
        <div className="canvas-container" ref={reactFlowWrapper}>
            <ReactFlow
                nodes={storeNodes}
                edges={storeEdges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={onNodeClick}
                onEdgeClick={onEdgeClick}
                onPaneClick={onPaneClick}
                onNodeDragStop={handleNodeDragStop}
                onInit={handleInit}
                nodeTypes={nodeTypes}
                fitView
                snapToGrid
                snapGrid={[15, 15]}
                defaultEdgeOptions={{
                    type: 'smoothstep',
                    animated: true,
                    style: { stroke: '#3b82f6', strokeWidth: 2 }
                }}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={15}
                    size={1}
                    color="#334155"
                />
                <Controls />
                <MiniMap
                    nodeColor={(node) => {
                        const category = node.data?.component?.category;
                        const colorMap = {
                            plc: '#3b82f6',
                            inverter: '#f97316',
                            protection: '#ef4444',
                            contactor: '#8b5cf6',
                            sensor: '#10b981',
                            actuator: '#06b6d4'
                        };
                        return colorMap[category] || '#6b7280';
                    }}
                    maskColor="rgba(0, 0, 0, 0.6)"
                />
            </ReactFlow>
        </div>
    );
}
