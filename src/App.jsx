import { useState, useRef, useEffect } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { Code2, Calculator, Network } from 'lucide-react';
import Toolbar from './components/Toolbar';
import ComponentLibrary from './components/ComponentLibrary';
import Canvas from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import LadderDiagram from './components/diagrams/LadderDiagram';
import SingleLineDiagram from './components/diagrams/SingleLineDiagram';
import ElectricalCalculator from './components/tools/ElectricalCalculator';
import PanelBuilder from './components/panel/PanelBuilder';
import SchematicBuilder from './components/schematic/SchematicBuilder';
import useProjectStore from './store/projectStore';
import { exportToPDF } from './utils/exportPDF';
import { exportBOMToCSV } from './utils/exportCSV';

function App() {
  const reactFlowWrapper = useRef(null);
  const { loadFromLocalStorage, projectInfo, getBOM } = useProjectStore();
  const [viewportActions, setViewportActions] = useState(null);
  const [showLadder, setShowLadder] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showSingleLine, setShowSingleLine] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [showSchematic, setShowSchematic] = useState(false);

  useEffect(() => {
    // Load saved project on mount
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  const handleExportPDF = async () => {
    const canvasElement = reactFlowWrapper.current?.querySelector('.react-flow');
    const bom = getBOM();

    try {
      const fileName = await exportToPDF(projectInfo, canvasElement, bom);
      alert(`PDF exportado com sucesso: ${fileName}`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Erro ao exportar PDF. Verifique o console para mais detalhes.');
    }
  };

  const handleExportCSV = () => {
    const bom = getBOM();

    try {
      const fileName = exportBOMToCSV(projectInfo, bom);
      alert(`CSV exportado com sucesso: ${fileName}`);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Erro ao exportar CSV. Verifique se há itens no projeto.');
    }
  };

  const handleZoomIn = () => {
    viewportActions?.zoomIn?.();
  };

  const handleZoomOut = () => {
    viewportActions?.zoomOut?.();
  };

  const handleFitView = () => {
    viewportActions?.fitView?.({ padding: 0.2 });
  };

  return (
    <div className="app">
      <Toolbar
        onExportPDF={handleExportPDF}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onOpenLadder={() => setShowLadder(true)}
        onOpenCalculator={() => setShowCalculator(true)}
        onOpenSingleLine={() => setShowSingleLine(true)}
        onOpenPanel={() => setShowPanel(true)}
        onOpenSchematic={() => setShowSchematic(true)}
        onExportCSV={handleExportCSV}
      />

      <div className="app-content">
        <ComponentLibrary />

        <ReactFlowProvider>
          <Canvas
            reactFlowWrapper={reactFlowWrapper}
            onViewportReady={setViewportActions}
          />
        </ReactFlowProvider>

        <PropertiesPanel />
      </div>

      {/* Ladder Diagram Modal */}
      {showLadder && (
        <div className="modal-overlay" onClick={() => setShowLadder(false)}>
          <div className="modal-content ladder-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowLadder(false)}>
              ×
            </button>
            <LadderDiagram projectName={projectInfo.name} />
          </div>
        </div>
      )}

      {/* Electrical Calculator Modal */}
      {showCalculator && (
        <div className="modal-overlay" onClick={() => setShowCalculator(false)}>
          <div className="modal-content ladder-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCalculator(false)}>
              ×
            </button>
            <ElectricalCalculator />
          </div>
        </div>
      )}

      {/* Single-Line Diagram Modal */}
      {showSingleLine && (
        <div className="modal-overlay" onClick={() => setShowSingleLine(false)}>
          <div className="modal-content ladder-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSingleLine(false)}>
              ×
            </button>
            <SingleLineDiagram projectName={projectInfo.name} />
          </div>
        </div>
      )}

      {/* Panel Builder Modal */}
      {showPanel && (
        <div className="modal-overlay" onClick={() => setShowPanel(false)}>
          <div className="modal-content ladder-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPanel(false)}>
              ×
            </button>
            <PanelBuilder />
          </div>
        </div>
      )}

      {/* Schematic Builder Modal */}
      {showSchematic && (
        <div className="modal-overlay" onClick={() => setShowSchematic(false)}>
          <div className="modal-content ladder-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSchematic(false)}>
              ×
            </button>
            <SchematicBuilder />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
