import {
    Save,
    FolderOpen,
    FileText,
    Download,
    Undo2,
    Redo2,
    ZoomIn,
    ZoomOut,
    Grid3x3,
    Settings,
    Info,
    Code2,
    Calculator,
    Network,
    Share2
} from 'lucide-react';
import useProjectStore from '../store/projectStore';

export default function Toolbar({
    onExportPDF,
    onZoomIn,
    onZoomOut,
    onFitView,
    onToggleGrid,
    onOpenLadder,
    onOpenCalculator,
    onOpenSingleLine,
    onOpenPanel,
    onOpenSchematic,
    onExportCSV
}) {
    const {
        projectInfo,
        saveProject,
        newProject,
        undo,
        redo,
        history,
        historyIndex,
        exportToJSON
    } = useProjectStore();

    const handleSave = () => {
        saveProject();
        alert('Projeto salvo com sucesso!');
    };

    const handleNew = () => {
        if (confirm('Criar novo projeto? As alterações não salvas serão perdidas.')) {
            newProject();
        }
    };

    const handleExportJSON = () => {
        const json = exportToJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${projectInfo.name.replace(/\s+/g, '-')}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImportJSON = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const project = JSON.parse(event.target.result);
                        useProjectStore.getState().loadProject(project);
                        alert('Projeto importado com sucesso!');
                    } catch (error) {
                        alert('Erro ao importar projeto!');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    };

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < history.length - 1;

    return (
        <div className="toolbar">
            <div className="toolbar-section">
                <div className="toolbar-brand">
                    <Grid3x3 size={24} className="brand-icon" />
                    <div>
                        <div className="brand-title">ElectricCAD</div>
                        <div className="brand-subtitle">{projectInfo.name}</div>
                    </div>
                </div>
            </div>

            <div className="toolbar-section">
                <button className="btn btn-ghost btn-icon" onClick={handleNew} title="Novo Projeto">
                    <FileText size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={handleImportJSON} title="Abrir Projeto">
                    <FolderOpen size={18} />
                </button>
                <button className="btn btn-primary btn-icon" onClick={handleSave} title="Salvar Projeto">
                    <Save size={18} />
                </button>

                <div className="divider-vertical" style={{ margin: '0 0.5rem' }} />

                <button
                    className="btn btn-ghost btn-icon"
                    onClick={undo}
                    disabled={!canUndo}
                    title="Desfazer"
                >
                    <Undo2 size={18} />
                </button>
                <button
                    className="btn btn-ghost btn-icon"
                    onClick={redo}
                    disabled={!canRedo}
                    title="Refazer"
                >
                    <Redo2 size={18} />
                </button>
            </div>

            <div className="toolbar-section">
                <button className="btn btn-secondary" onClick={onOpenLadder}>
                    <Code2 size={18} />
                    Ladder
                </button>

                <button className="btn btn-secondary" onClick={onOpenSchematic} disabled={!onOpenSchematic}>
                    <Share2 size={18} />
                    Esquematico
                </button>

                <button className="btn btn-secondary" onClick={onOpenSingleLine}>
                    <Network size={18} />
                    Unifilar
                </button>

                <button className="btn btn-secondary" onClick={onOpenPanel} disabled={!onOpenPanel}>
                    <Grid3x3 size={18} />
                    Quadro
                </button>

                <button className="btn btn-secondary" onClick={onOpenCalculator}>
                    <Calculator size={18} />
                    Calculadora
                </button>

                <div className="divider-vertical" style={{ margin: '0 0.5rem' }} />

                <button className="btn btn-ghost btn-icon" onClick={onZoomIn} title="Aumentar Zoom">
                    <ZoomIn size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={onZoomOut} title="Diminuir Zoom">
                    <ZoomOut size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={onFitView} title="Ajustar Visualização">
                    <Grid3x3 size={18} />
                </button>

                <div className="divider-vertical" style={{ margin: '0 0.5rem' }} />

                <button className="btn btn-secondary" onClick={handleExportJSON}>
                    <Download size={18} />
                    JSON
                </button>
                <button className="btn btn-secondary" onClick={onExportCSV} disabled={!onExportCSV}>
                    <Download size={18} />
                    CSV
                </button>
                <button className="btn btn-secondary" onClick={onExportPDF}>
                    <Download size={18} />
                    PDF
                </button>
            </div>

            <div className="toolbar-section">
                <button className="btn btn-ghost btn-icon" title="Informações do Projeto">
                    <Info size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" title="Configurações">
                    <Settings size={18} />
                </button>
            </div>
        </div>
    );
}
