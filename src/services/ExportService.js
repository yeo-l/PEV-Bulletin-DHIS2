import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell } from 'docx'
import PptxGenJS from 'pptxgenjs'

class ExportService {
  constructor() {
    this.diseaseLabels = {
      polio: 'Poliomyélite',
      measles: 'Rougeole',
      yellowFever: 'Fièvre Jaune',
      nnt: 'Tétanos Néonatal'
    }
  }

  async exportToPDF(bulletinData) {
    const { diseases, period, generatedAt, summary, config } = bulletinData
    const pdf = new jsPDF('p', 'mm', 'a4')
    
    // Configuration
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 20
    let yPosition = margin

    // En-tête avec logo
    this.addPDFHeader(pdf, period, generatedAt, margin, pageWidth)
    yPosition = 60

    // Résumé exécutif
    yPosition = this.addPDFSummary(pdf, summary, margin, yPosition, pageWidth)

    // Données par maladie
    for (const disease of diseases) {
      if (yPosition > pageHeight - 60) {
        pdf.addPage()
        yPosition = margin
      }
      yPosition = this.addPDFDiseaseSection(pdf, disease, margin, yPosition, pageWidth)
    }

    // Graphiques (si présents)
    if (diseases.length > 0) {
      pdf.addPage()
      await this.addPDFCharts(pdf, diseases, margin, pageWidth)
    }

    // Pied de page
    this.addPDFFooter(pdf, pageHeight, pageWidth)

    // Téléchargement
    const filename = `bulletin-pev-${period.replace('W', '-S')}.pdf`
    pdf.save(filename)
  }

  addPDFHeader(pdf, period, generatedAt, margin, pageWidth) {
    // Titre principal
    pdf.setFontSize(18)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(25, 118, 210) // Bleu DHIS2
    pdf.text('BULLETIN HEBDOMADAIRE DE SURVEILLANCE PEV', pageWidth/2, 25, { align: 'center' })
    
    // Sous-titre
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(100, 100, 100)
    pdf.text('Programme Élargi de Vaccination', pageWidth/2, 35, { align: 'center' })
    
    // Informations période
    pdf.setFontSize(10)
    pdf.setTextColor(0, 0, 0)
    pdf.text(`Période: ${this.formatPeriod(period)}`, margin, 50)
    pdf.text(`Généré le: ${generatedAt.toLocaleDateString('fr-FR')}`, pageWidth - margin, 50, { align: 'right' })
    
    // Ligne de séparation
    pdf.setDrawColor(200, 200, 200)
    pdf.line(margin, 55, pageWidth - margin, 55)
  }

  addPDFSummary(pdf, summary, margin, yPosition, pageWidth) {
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(25, 118, 210)
    pdf.text('RÉSUMÉ EXÉCUTIF', margin, yPosition)
    yPosition += 10

    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(0, 0, 0)

    // Points clés
    summary.keyFindings.forEach((finding, index) => {
      pdf.text(`• ${finding}`, margin + 5, yPosition)
      yPosition += 6
    })

    yPosition += 5
    return yPosition
  }

  addPDFDiseaseSection(pdf, disease, margin, yPosition, pageWidth) {
    // Titre de la maladie
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(25, 118, 210)
    pdf.text(this.diseaseLabels[disease.disease] || disease.disease, margin, yPosition)
    yPosition += 10

    // Statistiques principales
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(0, 0, 0)

    const stats = [
      `Nouveaux cas: ${disease.newCases}`,
      `Total des cas: ${disease.totalCases}`, 
      `Cas confirmés: ${disease.confirmedCases}`,
      `Cas suspects: ${disease.suspectedCases}`
    ]

    stats.forEach(stat => {
      pdf.text(stat, margin + 10, yPosition)
      yPosition += 5
    })

    // Répartition régionale
    if (disease.regions && disease.regions.length > 0) {
      yPosition += 5
      pdf.setFont('helvetica', 'bold')
      pdf.text('Répartition par région:', margin + 10, yPosition)
      yPosition += 5

      pdf.setFont('helvetica', 'normal')
      disease.regions.slice(0, 5).forEach(region => {
        pdf.text(`• ${region.name}: ${region.cases} cas`, margin + 15, yPosition)
        yPosition += 4
      })
    }

    yPosition += 10
    return yPosition
  }

  async addPDFCharts(pdf, diseases, margin, pageWidth) {
    // Titre
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(25, 118, 210)
    pdf.text('GRAPHIQUES ET ANALYSES', margin, 30)

    // Note: Dans un environnement réel, ici on capturerait les graphiques DOM
    // Pour la simulation, on ajoute un texte explicatif
    let yPos = 50
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(0, 0, 0)
    
    diseases.forEach(disease => {
      pdf.text(`Graphique d'évolution - ${this.diseaseLabels[disease.disease]}`, margin, yPos)
      yPos += 20
    })
  }

  addPDFFooter(pdf, pageHeight, pageWidth) {
    const totalPages = pdf.internal.getNumberOfPages()
    
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i)
      pdf.setFontSize(8)
      pdf.setTextColor(100, 100, 100)
      pdf.text('Bulletin généré automatiquement - Programme PEV', pageWidth/2, pageHeight - 10, { align: 'center' })
      pdf.text(`Page ${i} sur ${totalPages}`, pageWidth - 20, pageHeight - 10, { align: 'right' })
    }
  }

  async exportToWord(bulletinData) {
    const { diseases, period, generatedAt, summary } = bulletinData

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // En-tête
          new Paragraph({
            text: "BULLETIN HEBDOMADAIRE DE SURVEILLANCE PEV",
            heading: HeadingLevel.TITLE,
            alignment: 'center'
          }),
          new Paragraph({
            text: "Programme Élargi de Vaccination",
            alignment: 'center',
            spacing: { after: 200 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Période: ${this.formatPeriod(period)}` }),
              new TextRun({ text: `\tGénéré le: ${generatedAt.toLocaleDateString('fr-FR')}` })
            ],
            spacing: { after: 400 }
          }),

          // Résumé exécutif
          new Paragraph({
            text: "RÉSUMÉ EXÉCUTIF",
            heading: HeadingLevel.HEADING_1
          }),
          ...summary.keyFindings.map(finding => 
            new Paragraph({
              text: `• ${finding}`,
              spacing: { after: 100 }
            })
          ),

          // Données par maladie
          ...diseases.flatMap(disease => [
            new Paragraph({
              text: this.diseaseLabels[disease.disease] || disease.disease,
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400 }
            }),
            new Paragraph({
              text: `Nouveaux cas: ${disease.newCases}`
            }),
            new Paragraph({
              text: `Total des cas: ${disease.totalCases}`
            }),
            new Paragraph({
              text: `Cas confirmés: ${disease.confirmedCases}`
            }),
            new Paragraph({
              text: `Cas suspects: ${disease.suspectedCases}`,
              spacing: { after: 200 }
            }),
            
            // Tableau des régions
            ...(disease.regions && disease.regions.length > 0 ? [
              new Paragraph({
                text: "Répartition par région:",
                spacing: { before: 200, after: 100 }
              }),
              new Table({
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: "Région" })] }),
                      new TableCell({ children: [new Paragraph({ text: "Cas" })] }),
                      new TableCell({ children: [new Paragraph({ text: "Incidence" })] })
                    ]
                  }),
                  ...disease.regions.slice(0, 5).map(region =>
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph({ text: region.name })] }),
                        new TableCell({ children: [new Paragraph({ text: region.cases.toString() })] }),
                        new TableCell({ children: [new Paragraph({ text: region.incidence })] })
                      ]
                    })
                  )
                ]
              })
            ] : [])
          ])
        ]
      }]
    })

    const buffer = await Packer.toBuffer(doc)
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
    })
    
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bulletin-pev-${period.replace('W', '-S')}.docx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  async exportToPowerPoint(bulletinData) {
    const { diseases, period, generatedAt, summary } = bulletinData
    const pptx = new PptxGenJS()

    // Configuration
    pptx.layout = 'LAYOUT_16x9'

    // Slide de titre
    const titleSlide = pptx.addSlide()
    titleSlide.addText('BULLETIN HEBDOMADAIRE PEV', {
      x: 1, y: 2, w: 8, h: 1,
      fontSize: 32, bold: true, align: 'center',
      color: '1976d2'
    })
    titleSlide.addText('Programme Élargi de Vaccination', {
      x: 1, y: 3, w: 8, h: 0.5,
      fontSize: 18, align: 'center',
      color: '666666'
    })
    titleSlide.addText(`${this.formatPeriod(period)} | ${generatedAt.toLocaleDateString('fr-FR')}`, {
      x: 1, y: 4, w: 8, h: 0.5,
      fontSize: 14, align: 'center'
    })

    // Slide résumé
    const summarySlide = pptx.addSlide()
    summarySlide.addText('RÉSUMÉ EXÉCUTIF', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 24, bold: true, color: '1976d2'
    })
    
    summary.keyFindings.forEach((finding, index) => {
      summarySlide.addText(`• ${finding}`, {
        x: 1, y: 1.5 + (index * 0.6), w: 8, h: 0.5,
        fontSize: 16
      })
    })

    // Slides par maladie
    diseases.forEach((disease, index) => {
      const slide = pptx.addSlide()
      
      // Titre
      slide.addText(this.diseaseLabels[disease.disease] || disease.disease, {
        x: 0.5, y: 0.5, w: 9, h: 0.8,
        fontSize: 24, bold: true, color: '1976d2'
      })
      
      // Statistiques principales
      const stats = [
        ['Nouveaux cas', disease.newCases],
        ['Total des cas', disease.totalCases],
        ['Cas confirmés', disease.confirmedCases],
        ['Cas suspects', disease.suspectedCases]
      ]

      slide.addTable(stats, {
        x: 1, y: 2, w: 4, h: 2.5,
        fontSize: 14,
        border: { pt: 1, color: 'cccccc' },
        fill: { color: 'f8f9fa' }
      })

      // Graphique simulé (à remplacer par vrais données)
      if (disease.trends && disease.trends.length > 0) {
        const chartData = disease.trends.slice(0, 8).map(item => ({
          name: item.week,
          values: [item.cases]
        }))

        slide.addChart(pptx.ChartType.line, chartData, {
          x: 5.5, y: 2, w: 3.5, h: 2.5,
          title: 'Évolution des cas'
        })
      }

      // Répartition régionale
      if (disease.regions && disease.regions.length > 0) {
        const regionData = disease.regions.slice(0, 5).map(region => [
          region.name, 
          region.cases.toString(),
          region.incidence
        ])

        slide.addTable([
          ['Région', 'Cas', 'Incidence'],
          ...regionData
        ], {
          x: 1, y: 5, w: 8, h: 1.5,
          fontSize: 12,
          border: { pt: 1, color: 'cccccc' }
        })
      }
    })

    // Slide de conclusion
    const conclusionSlide = pptx.addSlide()
    conclusionSlide.addText('RECOMMANDATIONS', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 24, bold: true, color: '1976d2'
    })

    const recommendations = [
      'Poursuivre la surveillance active',
      'Renforcer les investigations de cas',
      'Maintenir la couverture vaccinale ≥95%',
      'Sensibiliser les communautés'
    ]

    recommendations.forEach((rec, index) => {
      conclusionSlide.addText(`• ${rec}`, {
        x: 1, y: 2 + (index * 0.6), w: 8, h: 0.5,
        fontSize: 16
      })
    })

    // Téléchargement
    const filename = `bulletin-pev-${period.replace('W', '-S')}.pptx`
    await pptx.writeFile({ fileName: filename })
  }

  formatPeriod(period) {
    // Format: 2024W15 -> Semaine 15, 2024
    const [year, week] = period.split('W')
    return `Semaine ${week}, ${year}`
  }

  getDiseaseLabel(disease) {
    return this.diseaseLabels[disease] || disease
  }
}

export default ExportService