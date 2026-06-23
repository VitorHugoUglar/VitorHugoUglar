import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatBRL, formatPct, formatDateTime } from './format'
import { getPlatform, getRegime, APP_NAME } from './constants'

const AZUL = [59, 130, 246]
const VERDE = [16, 185, 129]
const CINZA = [107, 114, 128]

/**
 * Gera um PDF profissional de uma precificação.
 * `produto` contém { nome, plataformaId, regimeId, inputs, resultado }
 */
export function exportarPDF(produto) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 44

  // ---- Cabeçalho com "logo" desenhada ----
  doc.setFillColor(13, 13, 13)
  doc.roundedRect(margin, y - 18, 26, 26, 6, 6, 'F')
  doc.setTextColor(...AZUL)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('P', margin + 8, y + 1)
  doc.setTextColor(20, 20, 20)
  doc.text(APP_NAME, margin + 36, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...CINZA)
  doc.text('Relatório de precificação', margin + 36, y + 13)
  doc.setTextColor(...CINZA)
  doc.text(formatDateTime(new Date().toISOString()), pageW - margin, y, { align: 'right' })

  y += 30
  doc.setDrawColor(230, 230, 230)
  doc.line(margin, y, pageW - margin, y)
  y += 24

  // ---- Nome do produto ----
  doc.setTextColor(20, 20, 20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text(produto.nome || 'Produto sem nome', margin, y)
  y += 8

  const plat = getPlatform(produto.plataformaId)
  const reg = getRegime(produto.regimeId)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...CINZA)
  doc.text(`Plataforma: ${plat.nome}   •   Regime: ${reg.nome}`, margin, y + 12)
  y += 30

  const r = produto.resultado
  const inp = r.inputs

  // ---- Tabela: dados de entrada ----
  autoTable(doc, {
    startY: y,
    head: [['Dados de entrada', 'Valor']],
    body: [
      ['Custo do produto', formatBRL(inp.custo)],
      ['Frete de entrada / aquisição', formatBRL(inp.freteEntrada)],
      ['Custo de embalagem', formatBRL(inp.embalagem)],
      ['Frete de saída / envio', formatBRL(inp.freteSaida)],
      ['Taxa da plataforma', formatPct(inp.taxaPlataforma)],
      ['Alíquota de imposto', formatPct(inp.aliquota)],
      ['Margem de lucro desejada', formatPct(inp.margemDesejada)],
      ['Preço do concorrente', inp.precoConcorrente ? formatBRL(inp.precoConcorrente) : '—'],
    ],
    theme: 'striped',
    headStyles: { fillColor: AZUL, textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 10, cellPadding: 6 },
    margin: { left: margin, right: margin },
    columnStyles: { 1: { halign: 'right' } },
  })
  y = doc.lastAutoTable.finalY + 22

  // ---- Os 3 preços ----
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(20, 20, 20)
  doc.text('Resultados', margin, y)
  y += 12

  const cardW = (pageW - margin * 2 - 20) / 3
  const cards = [
    { titulo: 'PREÇO MÍNIMO', valor: r.minimoInviavel ? '—' : formatBRL(r.precoMinimo), cor: [234, 179, 8] },
    { titulo: 'PREÇO SUGERIDO', valor: r.sugeridoInviavel ? '—' : formatBRL(r.precoSugerido), cor: VERDE },
    {
      titulo: 'PREÇO COMPETITIVO',
      valor: r.competitivo ? formatBRL(r.competitivo.preco) : '—',
      cor: AZUL,
    },
  ]
  cards.forEach((c, i) => {
    const x = margin + i * (cardW + 10)
    doc.setFillColor(248, 248, 250)
    doc.roundedRect(x, y, cardW, 56, 8, 8, 'F')
    doc.setFillColor(...c.cor)
    doc.roundedRect(x, y, 4, 56, 2, 2, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...CINZA)
    doc.text(c.titulo, x + 12, y + 18)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(20, 20, 20)
    doc.text(c.valor, x + 12, y + 40)
  })
  y += 56 + 22

  // ---- Breakdown do preço sugerido ----
  const b = r.breakdown
  autoTable(doc, {
    startY: y,
    head: [['Composição do preço sugerido', 'Valor']],
    body: [
      ['Custo total (fixos)', formatBRL(b.custoFixo)],
      ['Impostos', formatBRL(b.impostoReais)],
      ['Taxa da plataforma', formatBRL(b.taxaPlataformaReais)],
      ['Lucro (R$)', formatBRL(b.lucroReais)],
      ['Lucro / Margem (%)', formatPct(b.margemPct)],
    ],
    theme: 'grid',
    headStyles: { fillColor: VERDE, textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 10, cellPadding: 6 },
    margin: { left: margin, right: margin },
    columnStyles: { 1: { halign: 'right' } },
  })
  y = doc.lastAutoTable.finalY + 16

  if (r.competitivo) {
    const c = r.competitivo
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...CINZA)
    const txt = c.atingeMargem
      ? `Análise competitiva: ao preço do concorrente, a margem é de ${formatPct(c.margemPct)} — viável manter a margem desejada.`
      : c.lucrativo
      ? `Análise competitiva: ao preço do concorrente, a margem cai para ${formatPct(c.margemPct)} — lucrativo, porém abaixo da margem desejada.`
      : `Análise competitiva: ao preço do concorrente haveria prejuízo (margem ${formatPct(c.margemPct)}).`
    doc.text(doc.splitTextToSize(txt, pageW - margin * 2), margin, y)
  }

  // ---- Rodapé ----
  doc.setFontSize(8)
  doc.setTextColor(...CINZA)
  doc.text(
    `Gerado por ${APP_NAME} • precificação inteligente para revendedores brasileiros`,
    pageW / 2,
    doc.internal.pageSize.getHeight() - 24,
    { align: 'center' },
  )

  const nomeArquivo = `precocerto_${slug(produto.nome || 'produto')}.pdf`
  doc.save(nomeArquivo)
}

/** Exporta um único produto como CSV (abre no Excel). */
export function exportarCSVProduto(produto) {
  const r = produto.resultado
  const inp = r.inputs
  const plat = getPlatform(produto.plataformaId)
  const reg = getRegime(produto.regimeId)
  const linhas = [
    ['Campo', 'Valor'],
    ['Produto', produto.nome || ''],
    ['Plataforma', plat.nome],
    ['Regime tributário', reg.nome],
    ['Custo do produto', csvNum(inp.custo)],
    ['Frete de entrada', csvNum(inp.freteEntrada)],
    ['Embalagem', csvNum(inp.embalagem)],
    ['Frete de saída', csvNum(inp.freteSaida)],
    ['Taxa da plataforma (%)', csvNum(inp.taxaPlataforma)],
    ['Alíquota de imposto (%)', csvNum(inp.aliquota)],
    ['Margem desejada (%)', csvNum(inp.margemDesejada)],
    ['Preço do concorrente', csvNum(inp.precoConcorrente)],
    ['Preço mínimo', csvNum(r.precoMinimo)],
    ['Preço sugerido', csvNum(r.precoSugerido)],
    ['Preço competitivo', csvNum(r.competitivo ? r.competitivo.preco : 0)],
    ['Custo total', csvNum(r.breakdown.custoFixo)],
    ['Impostos (R$)', csvNum(r.breakdown.impostoReais)],
    ['Taxa plataforma (R$)', csvNum(r.breakdown.taxaPlataformaReais)],
    ['Lucro (R$)', csvNum(r.breakdown.lucroReais)],
    ['Margem (%)', csvNum(r.breakdown.margemPct)],
  ]
  baixarCSV(linhas, `precocerto_${slug(produto.nome || 'produto')}.csv`)
}

/** Exporta a lista completa do histórico como CSV. */
export function exportarCSVHistorico(produtos) {
  const head = [
    'Produto',
    'Plataforma',
    'Regime',
    'Custo total',
    'Preço sugerido',
    'Margem (%)',
    'Lucro (R$)',
    'Data',
  ]
  const linhas = [head]
  produtos.forEach((p) => {
    const r = p.resultado
    linhas.push([
      p.nome || '',
      getPlatform(p.plataformaId).nome,
      getRegime(p.regimeId).nome,
      csvNum(r.breakdown.custoFixo),
      csvNum(r.precoSugerido),
      csvNum(r.breakdown.margemPct),
      csvNum(r.breakdown.lucroReais),
      formatDateTime(p.criadoEm),
    ])
  })
  baixarCSV(linhas, 'precocerto_historico.csv')
}

/* ----------------------------- helpers ----------------------------- */
function csvNum(v) {
  // Padrão BR usa vírgula decimal; usamos ; como separador de coluna.
  return String(Number(v || 0).toFixed(2)).replace('.', ',')
}

function baixarCSV(linhas, nomeArquivo) {
  const conteudo = linhas
    .map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
    .join('\n')
  // BOM para acentuação correta no Excel
  const blob = new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomeArquivo
  a.click()
  URL.revokeObjectURL(url)
}

function slug(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40)
}
