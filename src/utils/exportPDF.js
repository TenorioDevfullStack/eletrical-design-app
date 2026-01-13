import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportToPDF(projectInfo, canvasElement, bom) {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;
    let yPosition = margin;

    // ============================================
    // PAGE 1: COVER PAGE
    // ============================================

    // Header
    pdf.setFillColor(37, 99, 235); // Primary blue
    pdf.rect(0, 0, pageWidth, 40, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ElectricCAD', margin, 20);

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Projeto de Automação e Elétrica', margin, 30);

    // Project info
    yPosition = 60;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Informações do Projeto', margin, yPosition);

    yPosition += 15;
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');

    const infoLines = [
        ['Nome do Projeto:', projectInfo.name],
        ['Cliente:', projectInfo.client || 'N/A'],
        ['Local:', projectInfo.location || 'N/A'],
        ['Engenheiro Responsável:', projectInfo.engineer || 'N/A'],
        ['Data:', projectInfo.date],
        ['Revisão:', projectInfo.revision]
    ];

    infoLines.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, margin, yPosition);
        pdf.setFont('helvetica', 'normal');
        pdf.text(value, margin + 60, yPosition);
        yPosition += 8;
    });

    // Footer
    pdf.setFontSize(8);
    pdf.setTextColor(128, 128, 128);
    pdf.text(
        `Gerado em ${new Date().toLocaleString('pt-BR')}`,
        margin,
        pageHeight - 10
    );
    pdf.text(
        'ElectricCAD - Sistema de Projetos Elétricos',
        pageWidth - margin - 70,
        pageHeight - 10
    );

    // ============================================
    // PAGE 2: DIAGRAM
    // ============================================

    if (canvasElement) {
        pdf.addPage();

        // Header
        pdf.setFillColor(37, 99, 235);
        pdf.rect(0, 0, pageWidth, 15, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Diagrama do Projeto', margin, 10);

        try {
            // Capture canvas
            const canvas = await html2canvas(canvasElement, {
                backgroundColor: '#0f172a',
                scale: 2,
                logging: false
            });

            const imgData = canvas.toDataURL('image/png');
            const imgWidth = pageWidth - 2 * margin;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            // Check if image fits on page
            const maxHeight = pageHeight - 40;
            const finalHeight = Math.min(imgHeight, maxHeight);
            const finalWidth = (canvas.width * finalHeight) / canvas.height;

            pdf.addImage(imgData, 'PNG', margin, 25, finalWidth, finalHeight);
        } catch (error) {
            console.error('Error capturing canvas:', error);
            pdf.setTextColor(255, 0, 0);
            pdf.setFontSize(11);
            pdf.text('Erro ao capturar diagrama', margin, 40);
        }
    }

    // ============================================
    // PAGE 3: BILL OF MATERIALS (BOM)
    // ============================================

    if (bom && bom.length > 0) {
        pdf.addPage();

        // Header
        pdf.setFillColor(37, 99, 235);
        pdf.rect(0, 0, pageWidth, 15, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Lista de Materiais (BOM)', margin, 10);

        yPosition = 25;

        // Table header
        pdf.setFillColor(241, 245, 249);
        pdf.rect(margin, yPosition, pageWidth - 2 * margin, 10, 'F');

        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');

        const colWidths = [15, 50, 40, 30, 20, 25];
        const colX = [margin, margin + 15, margin + 65, margin + 105, margin + 135, margin + 155];
        const headers = ['Qtd', 'Descrição', 'Fabricante', 'Modelo', 'P/N', 'Preço Unit.'];

        headers.forEach((header, i) => {
            pdf.text(header, colX[i], yPosition + 7);
        });

        yPosition += 10;

        // Table rows
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);

        let totalPrice = 0;

        bom.forEach((item, index) => {
            // Check if we need a new page
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = margin;
            }

            // Alternate row colors
            if (index % 2 === 0) {
                pdf.setFillColor(249, 250, 251);
                pdf.rect(margin, yPosition, pageWidth - 2 * margin, 8, 'F');
            }

            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;

            pdf.text(item.quantity.toString(), colX[0], yPosition + 6);
            pdf.text(truncate(item.name, 30), colX[1], yPosition + 6);
            pdf.text(truncate(item.manufacturer, 20), colX[2], yPosition + 6);
            pdf.text(truncate(item.type, 18), colX[3], yPosition + 6);
            pdf.text(truncate(item.partNumber, 12), colX[4], yPosition + 6);
            pdf.text(`R$ ${item.price.toFixed(2)}`, colX[5], yPosition + 6);

            yPosition += 8;
        });

        // Total
        yPosition += 5;
        pdf.setFillColor(37, 99, 235);
        pdf.rect(margin, yPosition, pageWidth - 2 * margin, 10, 'F');

        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('TOTAL:', margin + 5, yPosition + 7);
        pdf.text(`R$ ${totalPrice.toFixed(2)}`, colX[5], yPosition + 7);

        // Summary
        yPosition += 20;
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Total de itens: ${bom.length}`, margin, yPosition);
        pdf.text(`Quantidade total de componentes: ${bom.reduce((sum, item) => sum + item.quantity, 0)}`, margin, yPosition + 6);
    }

    // Save PDF
    const fileName = `${projectInfo.name.replace(/\s+/g, '-')}_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);

    return fileName;
}

function truncate(str, maxLength) {
    if (!str) return '';
    return str.length > maxLength ? str.substring(0, maxLength - 3) + '...' : str;
}
