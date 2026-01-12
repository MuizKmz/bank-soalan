// src/common/services/export.service.ts
import { Injectable } from '@nestjs/common';
import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType, AlignmentType } from 'docx';
import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';

@Injectable()
export class ExportService {
  /**
   * Export JSU to Word Document
   */
  async exportJsuToWord(jsuData: any): Promise<Buffer> {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: 'JADUAL SPESIFIKASI UJIAN (JSU)',
              heading: 'Heading1',
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({ text: '' }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Modul: ', bold: true }),
                new TextRun(jsuData.modul?.nama || 'N/A'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Kod Modul: ', bold: true }),
                new TextRun(jsuData.modul?.kod || 'N/A'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Jenis JSU: ', bold: true }),
                new TextRun(jsuData.jenis || 'N/A'),
              ],
            }),
            new Paragraph({ text: '' }),
            
            // JSU Specifications Table
            new Table({
              width: {
                size: 100,
                type: WidthType.PERCENTAGE,
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ 
                      children: [new Paragraph({ 
                        children: [new TextRun({ text: 'Bilangan Soalan', bold: true })]
                      })] 
                    }),
                    new TableCell({ children: [new Paragraph({ text: String(jsuData.totalSoalan || 0) })] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ 
                      children: [new Paragraph({ 
                        children: [new TextRun({ text: 'Waktu Ujian (minit)', bold: true })]
                      })] 
                    }),
                    new TableCell({ children: [new Paragraph({ text: String(jsuData.examDuration || 0) })] }),
                  ],
                }),
              ],
            }),
            
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Taburan Aras Kesukaran:', heading: 'Heading2' }),
            ...this.createDistributionParagraphs(jsuData.difficultyDistribution),
            
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Taburan Kemahiran:', heading: 'Heading2' }),
            ...this.createDistributionParagraphs(jsuData.skillDistribution),
          ],
        },
      ],
    });

    return await Packer.toBuffer(doc);
  }

  /**
   * Export JSU to PDF
   */
  async exportJsuToPdf(jsuData: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(18).text('JADUAL SPESIFIKASI UJIAN (JSU)', { align: 'center' });
      doc.moveDown();

      // Module Info
      doc.fontSize(12);
      doc.text(`Modul: ${jsuData.modul?.nama || 'N/A'}`, { continued: false });
      doc.text(`Kod Modul: ${jsuData.modul?.kod || 'N/A'}`);
      doc.text(`Jenis JSU: ${jsuData.jenis || 'N/A'}`);
      doc.moveDown();

      // Specifications
      doc.fontSize(14).text('Spesifikasi Ujian', { underline: true });
      doc.fontSize(12);
      doc.text(`Bilangan Soalan: ${jsuData.totalSoalan || 0}`);
      doc.text(`Waktu Ujian: ${jsuData.examDuration || 0} minit`);
      doc.moveDown();

      // Difficulty Distribution
      if (jsuData.difficultyDistribution) {
        doc.fontSize(14).text('Taburan Aras Kesukaran', { underline: true });
        doc.fontSize(12);
        Object.entries(jsuData.difficultyDistribution).forEach(([key, value]) => {
          doc.text(`${key}: ${value}`);
        });
        doc.moveDown();
      }

      // Skill Distribution
      if (jsuData.skillDistribution) {
        doc.fontSize(14).text('Taburan Kemahiran', { underline: true });
        doc.fontSize(12);
        Object.entries(jsuData.skillDistribution).forEach(([key, value]) => {
          doc.text(`${key}: ${value}`);
        });
      }

      doc.end();
    });
  }

  /**
   * Export Exam Set to Excel
   */
  async exportExamSetToExcel(examSet: any): Promise<Buffer> {
    const workbook = XLSX.utils.book_new();
    
    // Exam Set Info Sheet
    const infoData = [
      ['Exam Set Information'],
      [],
      ['Set Name', examSet.nama || ''],
      ['Module', examSet.jsuSet?.modul?.nama || ''],
      ['Module Code', examSet.jsuSet?.modul?.kod || ''],
      ['Status', examSet.status || ''],
      ['Created At', examSet.createdAt ? new Date(examSet.createdAt).toLocaleDateString() : ''],
    ];
    const infoSheet = XLSX.utils.aoa_to_sheet(infoData);
    XLSX.utils.book_append_sheet(workbook, infoSheet, 'Info');

    // Items Sheet
    if (examSet.items && examSet.items.length > 0) {
      const itemsData = [
        ['No', 'Question', 'Type', 'Difficulty', 'Topic', 'Skill Category', 'Marks'],
        ...examSet.items.map((item: any, index: number) => [
          index + 1,
          item.item?.pertanyaan || '',
          item.item?.jenis || '',
          item.item?.tingkatKesulitan || '',
          item.item?.topik?.nama || '',
          item.item?.skillCategory || '',
          item.item?.markah || 0,
        ]),
      ];
      const itemsSheet = XLSX.utils.aoa_to_sheet(itemsData);
      XLSX.utils.book_append_sheet(workbook, itemsSheet, 'Items');
    }

    // Marking Scheme Sheet
    const markingData = [
      ['Marking Scheme'],
      [],
      ['Total Items', examSet.items?.length || 0],
      ['Total Marks', examSet.items?.reduce((sum: number, item: any) => sum + (item.item?.markah || 0), 0) || 0],
      [],
      ['Difficulty Distribution'],
      ['Rendah', examSet.items?.filter((item: any) => item.item?.tingkatKesulitan === 'RENDAH').length || 0],
      ['Sederhana', examSet.items?.filter((item: any) => item.item?.tingkatKesulitan === 'SEDERHANA').length || 0],
      ['Tinggi', examSet.items?.filter((item: any) => item.item?.tingkatKesulitan === 'TINGGI').length || 0],
    ];
    const markingSheet = XLSX.utils.aoa_to_sheet(markingData);
    XLSX.utils.book_append_sheet(workbook, markingSheet, 'Marking Scheme');

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }

  /**
   * Export Item Bank to Excel
   */
  async exportItemBankToExcel(items: any[]): Promise<Buffer> {
    const workbook = XLSX.utils.book_new();
    
    const itemsData = [
      ['No', 'Question', 'Answer', 'Type', 'Difficulty', 'Topic', 'Learning Outcome', 'Skill Category', 'Marks', 'Status'],
      ...items.map((item, index) => [
        index + 1,
        item.pertanyaan || '',
        item.jawapan || '',
        item.jenis || '',
        item.tingkatKesulitan || '',
        item.topik?.nama || '',
        item.learningOutcome || '',
        item.skillCategory || '',
        item.markah || 0,
        item.status || '',
      ]),
    ];
    
    const worksheet = XLSX.utils.aoa_to_sheet(itemsData);
    
    // Set column widths
    worksheet['!cols'] = [
      { wch: 5 },  // No
      { wch: 50 }, // Question
      { wch: 30 }, // Answer
      { wch: 15 }, // Type
      { wch: 12 }, // Difficulty
      { wch: 20 }, // Topic
      { wch: 30 }, // LO
      { wch: 15 }, // Skill
      { wch: 8 },  // Marks
      { wch: 12 }, // Status
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Item Bank');

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }

  /**
   * Helper method to create distribution paragraphs
   */
  private createDistributionParagraphs(distribution: any): Paragraph[] {
    if (!distribution) return [];
    
    return Object.entries(distribution).map(
      ([key, value]) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${key}: `, bold: true }),
            new TextRun(String(value)),
          ],
        }),
    );
  }
}
