import { jsPDF } from "jspdf";
import { FormData, ImageData } from "../types";
import { VALE_LOGO_SVG } from "../constants";

const formatDateISOtoBR = (iso: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const loadImage = (dataUrl: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Erro ao carregar imagem'));
    img.src = dataUrl;
  });
};

export const generatePdf = async (data: FormData, images: ImageData[]): Promise<Blob> => {
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  let y = 15;

  // 1. Header Logo
  const logoBase64 = 'data:image/svg+xml;base64,' + btoa(VALE_LOGO_SVG);
  try {
    const logoWidth = 45;
    const logoHeight = 13.5; // Aspect ratio approx
    doc.addImage(logoBase64, 'SVG', margin, y, logoWidth, logoHeight, undefined, 'FAST');
    y += logoHeight + 5;
  } catch (e) {
    console.warn("Error adding logo", e);
  }

  // 2. Title
  doc.setFontSize(14);
  doc.setTextColor(0, 126, 122); // #007E7A
  doc.setFont('helvetica', 'bold');

  const titleLines = doc.splitTextToSize(
    'RELATÓRIO - GERENCIAMENTO DE PROJETO AUTOMAÇÃO PORTO | PELOTA | FERROVIA',
    pageWidth - (margin * 2)
  );
  const titleHeight = titleLines.length * 5;
  doc.text(titleLines, pageWidth / 2, y + (titleHeight / 2), { align: 'center' });
  y += titleHeight + 10;

  // 3. Table Header
  doc.setFontSize(9);
  const fieldWidth = pageWidth - (margin * 2);

  doc.setFillColor(0, 126, 122);
  doc.rect(margin, y, fieldWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORMAÇÕES DO PROJETO', pageWidth / 2, y + 5, { align: 'center' });
  y += 12;

  // 4. Table Rows
  doc.setTextColor(0, 0, 0);
  const fields = [
    { label: 'PROJETO (SPM)', value: data.projeto },
    { label: 'NOME DO (PPM)', value: data.nomePPM },
    { label: 'LOCAL', value: data.local },
    { label: 'TIPO DA ATIVIDADE', value: data.tipoAtividade },
    { label: 'DOCUMENTAÇÃO', value: data.documentacao },
    { label: 'NÚMERO DA ART', value: data.documentacao === 'ART' ? data.numeroART : 'Não se aplica' },
    { label: 'LÍDER TÉCNICO', value: data.liderTecnico },
    { label: 'ENGENHEIRO TÉCNICO', value: data.engenheiroTecnico },
    { label: 'PARCEIRO(S)', value: data.parceiros.join(', ') },
    { label: 'COLABORADORES', value: data.colaboradores.join(', ') },
    { label: 'FISCAL DE CAMPO', value: data.fiscalCampo.join(', ') },
    { label: 'TÉCNICO SEGURANÇA', value: data.tecnicoSeguranca.join(', ') },
    { label: 'DATA', value: formatDateISOtoBR(data.data) },
    { label: 'ATIVIDADE', value: data.atividadeExercida },
    { label: 'PORCENTAGEM EM ANDAMENTO', value: data.porcentagemAndamento ? data.porcentagemAndamento + '%' : '' },
    { label: 'MÃO DE OBRA ENVOLVIDA', value: data.maoObra },
    { label: 'ENCARREGADO', value: data.encarregado },
    { label: 'CARRO DE APOIO', value: data.carroApoio },
    { label: 'OBSERVAÇÕES ADICIONAIS', value: data.observacoes }
  ];

  const lineHeight = 4.5;
  const cellPadding = 3;
  const labelWidth = 60;
  const valueWidth = fieldWidth - labelWidth - (5 * 2); // 5 is approx table margin offset inside

  for (const field of fields) {
    if (y > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(240, 240, 240);
    doc.rect(margin, y, fieldWidth, 10, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(margin, y, fieldWidth, 10);

    doc.setFont('helvetica', 'bold');
    doc.text(field.label + ':', margin + cellPadding, y + 6);

    doc.setFont('helvetica', 'normal');
    const answerText = field.value && field.value.trim() !== '' ? field.value : 'Não informado';
    const answerLines = doc.splitTextToSize(answerText, valueWidth - (cellPadding * 2));

    const requiredHeight = Math.max(10, answerLines.length * lineHeight);
    
    // Redraw bg if taller than default
    if (requiredHeight > 10) {
        doc.setFillColor(240, 240, 240); // Reset fill color
        doc.rect(margin, y, fieldWidth, requiredHeight, 'F');
        doc.rect(margin, y, fieldWidth, requiredHeight); // Border
        
        // Re-render label
        doc.setFont('helvetica', 'bold');
        doc.text(field.label + ':', margin + cellPadding, y + 6);
    }

    doc.setFont('helvetica', 'normal');
    doc.text(answerLines, margin + labelWidth + cellPadding, y + 6);

    y += requiredHeight + 2;
  }

  // 5. Images
  if (images.length > 0) {
    if (y > doc.internal.pageSize.getHeight() - 25) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('REGISTRO FOTOGRÁFICO - IMAGENS DO PROJETO', pageWidth / 2, y, { align: 'center' });
    y += 8;

    const imagesPerRow = 2;
    const imageWidth = (pageWidth - (margin * 2) - 10) / imagesPerRow;
    const imageHeight = 40;

    for (let i = 0; i < images.length; i++) {
      if (i % imagesPerRow === 0) {
        if (y + imageHeight + 15 > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          y = 20;
        }
      }

      const imageData = images[i];
      const col = i % imagesPerRow;
      const xPos = margin + (col * (imageWidth + 5));

      try {
        // await loadImage(imageData.previewUrl); // Ensure loaded, although browser handles it usually
        doc.addImage(imageData.previewUrl, 'JPEG', xPos, y, imageWidth, imageHeight, undefined, 'MEDIUM');

        doc.setFontSize(7);
        const fileName = imageData.file.name.length > 25 ? imageData.file.name.substring(0, 22) + '...' : imageData.file.name;
        doc.text(fileName, xPos, y + imageHeight + 3);
        doc.text(`${imageData.quality.width}x${imageData.quality.height} | ${imageData.quality.overallScore}%`, xPos, y + imageHeight + 6);

        if (col === imagesPerRow - 1 || i === images.length - 1) {
           // Only increment Y when finishing a row or the list
           if (col === imagesPerRow - 1) {
              y += imageHeight + 15;
           } else if (i === images.length - 1) {
              y += imageHeight + 15;
           }
        }
      } catch (err) {
        console.error(err);
      }
    }
  }

  // 6. Footer/Summary
  if (y > doc.internal.pageSize.getHeight() - 30) {
    doc.addPage();
    y = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 126, 122);
  doc.text('RESUMO', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);

  const summary = [
    `Projeto: ${data.projeto || '-'}`,
    `Data: ${formatDateISOtoBR(data.data)}`,
    `Equipe: ${data.colaboradores.length + data.fiscalCampo.length + data.tecnicoSeguranca.length} pessoas`
  ];
  
  summary.forEach(line => {
    doc.text(line, margin, y);
    y += 5;
  });

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(100);
    doc.text(
      `Página ${i} de ${totalPages} | Gerado em ${new Date().toLocaleString('pt-BR')}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  return doc.output('blob');
};