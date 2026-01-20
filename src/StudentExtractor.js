import { Student } from './Student.js';
import { Json as FormatJson } from './formats/Json.js';
import { Csv as FormatCsv } from './formats/Csv.js';
import { Html as FormatHtml } from './formats/Html.js';
import { Sql as FormatSql } from './formats/Sql.js';
import { Markdown as FormatMarkdown } from './formats/Markdown.js';
import { Xml as FormatXml } from './formats/Xml.js';
import { Format } from './Format.js';

export class StudentExtractor {
	static parse(text) {
		const lines = (text || '').split(/\r?\n/);
		const students = [];
		let metadata = { code: '', cours: '', groupe: '' };
		const groups = [];
		for (let i = 0; i < lines.length; i++) {
			const lineRaw = lines[i];
			const line = lineRaw.trim();
			if (!line) continue;
			// detect class-level code (e.g. 582-6B0-JR) possibly followed by course/group info
			const codeMatch = line.match(/^(\d{3}-[A-Za-z0-9-]+)(?:\s+(.+))?$/);
			if (codeMatch) {
				metadata.code = codeMatch[1];
				if (codeMatch[2]) {
					const rest = codeMatch[2].trim();
					// try to extract groupe from 'classe' or 'groupe' keywords inside the same line
					const grpInline = rest.match(/(?:groupe|classe)\s*[:\-]?\s*0*(\d+)/i);
					if (grpInline) { metadata.groupe = grpInline[1]; }
					// attempt to extract cours from the remainder (before 'classe'/'groupe')
					let coursCandidate = rest.replace(/(?:classe|groupe)\s*[:\-]?\s*0*\d+/i, '').trim();
					if (coursCandidate) {
						metadata.cours = coursCandidate.replace(/\s+classe.*$/i, '').trim();
					}
				}
				continue;
			}
			// detect cours (e.g. STAGE or 'Cours : STAGE' or lines containing 'stage')
			const coursMatch = line.match(/^(?:Cours\s*:)?\s*([A-Za-zÀ-ÖØ-öø-ÿ0-9 \-]+)$/i);
			if (coursMatch && (/(?:^Cours\s*:)|(?:stage)/i.test(line) || /^[A-Z0-9 \-\u00C0-\u017F]+$/.test(line))) {
				metadata.cours = coursMatch[1].trim();
				continue;
			}
			// detect groupe (e.g. groupe 00101 or 'classe 00101')
			const groupeMatch = line.match(/(?:groupe|classe)\s*[:\-]?\s*0*(\d+)/i);
			if (groupeMatch) { metadata.groupe = groupeMatch[1]; continue; }
			// detect student matricule in line
			const m = line.match(/\b(\d{7})\b/);
			if (m) {
				const matricule = m[1];
				// chercher la ligne de nom (last, first) dans les quelques lignes suivantes
				let nameLine = null;
				for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
					const l = lines[j].trim();
					if (!l) continue;
					if (l.includes(',')) { nameLine = l; break; }
					if (/^[A-Za-zÀ-ÖØ-öø-ÿ'\-\. ]+$/.test(l) && l.split(' ').length <= 4) { nameLine = l; break; }
				}
				if (!nameLine) {
					for (let j = i - 1; j >= Math.max(0, i - 8); j--) {
						const l = lines[j].trim();
						if (!l) continue;
						if (l.includes(',')) { nameLine = l; break; }
					}
				}
				let nom = '';
				let prenom = '';
				if (nameLine) {
					const parts = nameLine.split(',');
					nom = parts[0].trim();
					prenom = parts.slice(1).join(',').trim();
				}
				// push Student instance with requested field order: code, cours, groupe, nom, prenom, matricule
				const studentObj = new Student({ code: metadata.code, cours: metadata.cours, groupe: metadata.groupe, nom, prenom, matricule });
				students.push(studentObj);
				// decide group membership: if last group metadata equals current, append, else create new group
				const lastGroup = groups.length ? groups[groups.length - 1] : null;
				const metaKey = `${metadata.code}||${metadata.cours}||${metadata.groupe}`;
				if (!lastGroup || lastGroup.metaKey !== metaKey) {
					groups.push({ metaKey, metadata: { ...metadata }, students: [studentObj] });
				} else {
					lastGroup.students.push(studentObj);
				}
			}
		}
		// store lastGroups for HTML renderer
		try { window.__lastParsedGroups = groups; } catch (e) { __lastParsedGroups = groups; }
		return students;
	}
	static copy(text) {
		return navigator.clipboard.writeText(text);
	}
}

const input = document.getElementById('inputText');
const btnParse = document.getElementById('btnParse');
// btnFillExample removed — no example filler
const jsonOut = document.getElementById('jsonOutput');
const csvOut = document.getElementById('csvOutput');
const htmlOut = document.getElementById('htmlOutput');
const sqlOut = document.getElementById('sqlOutput');
const mdOut = document.getElementById('mdOutput');
const xmlOut = document.getElementById('xmlOutput');
const btnCopyJson = document.getElementById('btnCopyJson');
const btnCopyCsv = document.getElementById('btnCopyCsv');
const btnCopyHtml = document.getElementById('btnCopyHtml');
const btnCopySql = document.getElementById('btnCopySql');
const btnCopyMd = document.getElementById('btnCopyMd');
const btnCopyXml = document.getElementById('btnCopyXml');
const downloadJson = document.getElementById('downloadJson');
const downloadCsv = document.getElementById('downloadCsv');
const downloadHtml = document.getElementById('downloadHtml');
const downloadSql = document.getElementById('downloadSql');
const downloadMd = document.getElementById('downloadMd');
const downloadXml = document.getElementById('downloadXml');
const countEl = document.getElementById('count');
let jsonUrl = null, csvUrl = null, htmlUrl = null, sqlUrl = null, mdUrl = null, xmlUrl = null;

btnParse.addEventListener('click', () => {
	const parsed = StudentExtractor.parse(input.value || '');
	const jsonText = FormatJson.formatList(parsed);
	const csvText = FormatCsv.formatList(parsed);
	const htmlList = FormatHtml.formatList(parsed);

	const htmlFile = FormatHtml.formatFile(parsed);
	const sqlText = FormatSql.formatList(parsed);
	jsonOut.textContent = jsonText;
	csvOut.textContent = csvText;
	htmlOut.innerHTML = htmlList;
	sqlOut.textContent = sqlText;
	countEl.textContent = parsed.length ? (parsed.length + ' étudiants trouvés') : '';

	// update download links (create blob URLs)
	try {
		if (jsonUrl) URL.revokeObjectURL(jsonUrl);
		if (csvUrl) URL.revokeObjectURL(csvUrl);
		if (htmlUrl) URL.revokeObjectURL(htmlUrl);
		if (sqlUrl) URL.revokeObjectURL(sqlUrl);
		if (mdUrl) URL.revokeObjectURL(mdUrl);
		if (xmlUrl) URL.revokeObjectURL(xmlUrl);
	} catch (e) { }
	const bom = '\uFEFF';
	const jb = new Blob([bom + jsonText], { type: 'application/json;charset=utf-8' });
	const tb = new Blob([bom + csvText], { type: 'text/csv;charset=utf-8' });
	const hb = new Blob([bom + htmlFile], { type: 'text/html;charset=utf-8' });
	const sb = new Blob([bom + sqlText], { type: 'text/sql;charset=utf-8' });
	const mb = new Blob([bom + FormatMarkdown.formatList(parsed)], { type: 'text/markdown;charset=utf-8' });
	const xb = new Blob([bom + FormatXml.formatList(parsed)], { type: 'application/xml;charset=utf-8' });
	jsonUrl = URL.createObjectURL(jb);
	csvUrl = URL.createObjectURL(tb);
	htmlUrl = URL.createObjectURL(hb);
	sqlUrl = URL.createObjectURL(sb);
	mdUrl = URL.createObjectURL(mb);
	xmlUrl = URL.createObjectURL(xb);
	if (downloadJson) {
		downloadJson.href = jsonUrl;
		downloadJson.download = 'etudiants.json';
	}
	if (downloadCsv) {
		downloadCsv.href = csvUrl;
		downloadCsv.download = 'etudiants.csv';
	}
	if (downloadHtml) {
		downloadHtml.href = htmlUrl;
		downloadHtml.download = 'etudiants.html';
	}
	if (downloadSql) {
		downloadSql.href = sqlUrl;
		downloadSql.download = 'etudiants.sql';
	}
	if (downloadMd) {
		downloadMd.href = mdUrl;
		downloadMd.download = 'etudiants.md';
	}
	if (downloadXml) {
		downloadXml.href = xmlUrl;
		downloadXml.download = 'etudiants.xml';
	}
	// update visible outputs for markdown and xml
	if (mdOut) mdOut.textContent = FormatMarkdown.formatList(parsed);
	if (xmlOut) xmlOut.textContent = FormatXml.formatList(parsed);
});

btnCopyJson.addEventListener('click', async () => {
	try { await StudentExtractor.copy(jsonOut.textContent); alert('JSON copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

btnCopyCsv.addEventListener('click', async () => {
	try { await StudentExtractor.copy(csvOut.textContent); alert('CSV copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

btnCopyHtml.addEventListener('click', async () => {
	try { await StudentExtractor.copy(htmlOut.innerHTML); alert('HTML copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

btnCopySql.addEventListener('click', async () => {
	try { await StudentExtractor.copy(sqlOut.textContent); alert('SQL copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

btnCopyMd.addEventListener('click', async () => {
	try { await StudentExtractor.copy(mdOut.textContent); alert('Markdown copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

btnCopyXml.addEventListener('click', async () => {
	try { await StudentExtractor.copy(xmlOut.textContent); alert('XML copié'); }
	catch (e) { alert('Échec copie: ' + e); }
});

// Tab switching logic
function showPanel(format) {
	const panels = document.querySelectorAll('.panel');
	panels.forEach(p => {
		if (p.getAttribute('data-format') === format) p.classList.add('active'); else p.classList.remove('active');
	});
	const tabs = document.querySelectorAll('.tab-btn');
	tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-format') === format));
}

document.querySelectorAll('.tab-btn').forEach(btn => {
	btn.addEventListener('click', () => showPanel(btn.getAttribute('data-format')));
});

// set default visible panel
showPanel('json');
