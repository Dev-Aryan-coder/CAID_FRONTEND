import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

const MARGIN = 16;
const SOURCES = {
  live: 'Written by AI and checked against the evidence',
  cached: 'Saved AI answer for the same evidence, checked against the evidence',
  template: 'Rule-based summary, no AI was used',
  offline: 'Rule-based summary, the AI service was offline',
};

// The built-in PDF fonts cover Western European characters only.
function plain(value) {
  return String(value ?? '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/\u2192/g, '->')
    .replace(/\u2026/g, '...')
    .replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g, '?');
}

const time = (iso) => plain(iso).replace('T', ' ').replace(/(\.\d+)?Z$/, '');

/** Builds the PDF for one incident from the same data the dashboard shows. */
export function buildIncidentReport(detail, now = new Date()) {
  const { incident, events = [], caseFile, actions = [], score_breakdown: score } = detail;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const width = doc.internal.pageSize.getWidth() - MARGIN * 2;
  const bottom = doc.internal.pageSize.getHeight() - 18;
  let y = 20;

  const room = (height) => {
    if (y + height > bottom) {
      doc.addPage();
      y = 20;
    }
  };
  const heading = (text) => {
    room(18);
    y += 5;
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(20, 40, 80);
    doc.text(text, MARGIN, y);
    y += 6;
  };
  const paragraph = (text, color = [40, 40, 40]) => {
    doc.setFont('helvetica', 'normal').setFontSize(10);
    for (const line of doc.splitTextToSize(plain(text), width)) {
      room(5);
      doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...color);
      doc.text(line, MARGIN, y);
      y += 4.8;
    }
    y += 1.5;
  };
  const table = (head, body, columnStyles = {}) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body: body.map((row) => row.map(plain)),
      margin: { left: MARGIN, right: MARGIN, bottom: 18 },
      styles: { fontSize: 8, cellPadding: 1.6, overflow: 'linebreak' },
      headStyles: { fillColor: [20, 40, 80] },
      rowPageBreak: 'avoid',
      columnStyles,
    });
    y = doc.lastAutoTable.finalY + 4;
  };

  doc.setFont('helvetica', 'bold').setFontSize(17).setTextColor(20, 40, 80);
  doc.text(`Incident report ${plain(incident.incident_id)}`, MARGIN, y);
  y += 8;
  doc.setFontSize(11).setTextColor(40, 40, 40);
  const title = doc.splitTextToSize(plain(incident.title), width);
  doc.text(title, MARGIN, y);
  y += title.length * 5 + 2;

  table(
    ['Severity', 'Risk score', 'Status', 'Main account', 'First event (UTC)', 'Last event (UTC)'],
    [[incident.severity, `${incident.risk_score}/100`, incident.status.replace('_', ' '), incident.primary_entity_id,
      time(events[0]?.timestamp), time(events[events.length - 1]?.timestamp)]]
  );

  heading('What happened');
  const audit = caseFile?.falsifier_results_json;
  if (caseFile) {
    paragraph(caseFile.final_report_json?.executive_summary || caseFile.template_fallback_text);
    paragraph(`Source: ${SOURCES[caseFile.answer_source] || 'Not recorded'}.`, [110, 110, 110]);
    const removed = (audit?.claims || []).filter((c) => c.source === 'summary' && !c.supported).length;
    if (removed) {
      paragraph(`${removed} AI sentence(s) were removed because the evidence did not support them.`, [160, 60, 20]);
    }
  } else {
    paragraph('The investigation has not finished yet.');
  }

  heading('Timeline');
  table(
    ['Time (UTC)', 'Source', 'Account', 'Action', 'System', 'Technique', 'Why it was flagged'],
    events.map((e) => [time(e.timestamp), e.source_system, e.raw_actor, e.action, e.target_asset_id,
      e.mitre_technique || '-', e.rule_name || 'Unusual behaviour (ML)']),
    { 0: { cellWidth: 19 }, 5: { cellWidth: 18 } }
  );

  if (score) {
    heading('Why this score');
    table(
      ['Part', 'Points', 'Reason'],
      [
        ...score.parts.map((p) => [p.name, `${p.points.toFixed(1)} of ${p.max}`, p.reason]),
        ...(score.visibility_cost > 0
          ? [['Missing log sources', `-${score.visibility_cost.toFixed(1)}`, `${Math.round(score.visibility * 100)}% of log sources were visible`]]
          : []),
        ['Total', `${score.total} of 100`, 'Rounded'],
      ]
    );
  }

  heading('Recommended actions');
  if (actions.length) {
    table(
      ['Action', 'Target', 'Reason', 'Decision', 'Decided by'],
      actions.map((a) => [a.action_type.replaceAll('_', ' '), a.target, a.rationale, a.approval_status, a.approved_by || '-'])
    );
    paragraph('CAID records decisions only. Approved actions must be carried out by the security team.', [110, 110, 110]);
  } else {
    paragraph('No actions were recommended.');
  }

  heading('Checks on the summary');
  if (audit?.checks?.length) {
    table(['Check', 'Result', 'Detail'], audit.checks.map((c) => [c.check_name, c.passed ? 'Passed' : 'Corrected', c.detail]), {
      0: { cellWidth: 48 },
    });
  } else {
    paragraph('The checks were not run. Treat the summary as unchecked.');
  }

  heading('Evidence');
  paragraph(`Event IDs: ${events.map((e) => e.event_id).join(', ')}`);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i += 1) {
    doc.setPage(i).setFont('helvetica', 'normal').setFontSize(8).setTextColor(120, 120, 120);
    doc.text(`CAID, created ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC. Confidential.`, MARGIN, bottom + 9);
    doc.text(`Page ${i} of ${pages}`, MARGIN + width, bottom + 9, { align: 'right' });
  }
  return doc;
}
