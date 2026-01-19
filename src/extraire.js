class StudentExtractor {
	static parse(text){
		const lines = (text||'').split(/\r?\n/);
		const students = [];
		let metadata = {code:'', cours:'', groupe:''};
		for(let i=0;i<lines.length;i++){
			const lineRaw = lines[i];
			const line = lineRaw.trim();
			if(!line) continue;
			// detect class-level code (e.g. 582-6B0-JR)
			const codeMatch = line.match(/^(\d{3}-[A-Za-z0-9-]+)$/);
			if(codeMatch){ metadata.code = codeMatch[1]; continue; }
			// detect cours (e.g. STAGE or 'Cours : STAGE')
			const coursMatch = line.match(/^(?:Cours\s*:)?\s*([A-Za-zÀ-ÖØ-öø-ÿ0-9 \-]+)$/i);
			if(coursMatch && /^[A-Z0-9 \-\u00C0-\u017F]+$/.test(line)){
				metadata.cours = coursMatch[1].trim();
				continue;
			}
			// detect groupe (e.g. groupe 00101)
			const groupeMatch = line.match(/groupe\s*[:\-]?\s*0*(\d+)/i);
			if(groupeMatch){ metadata.groupe = groupeMatch[1]; continue; }
			// detect student matricule in line
			const m = line.match(/\b(\d{7})\b/);
			if(m){
				const matricule = m[1];
				// chercher la ligne de nom (last, first) dans les quelques lignes suivantes
				let nameLine = null;
				for(let j=i+1;j<Math.min(i+8, lines.length); j++){
					const l = lines[j].trim();
					if(!l) continue;
					if(l.includes(',')) { nameLine = l; break; }
					if(/^[A-Za-zÀ-ÖØ-öø-ÿ'\-\. ]+$/.test(l) && l.split(' ').length<=4){ nameLine = l; break; }
				}
				if(!nameLine){
					for(let j=i-1;j>=Math.max(0,i-8);j--){
						const l = lines[j].trim();
						if(!l) continue;
						if(l.includes(',')){ nameLine = l; break; }
					}
				}
				let nom = '';
				let prenom = '';
				if(nameLine){
					const parts = nameLine.split(',');
					nom = parts[0].trim();
					prenom = parts.slice(1).join(',').trim();
				}
				students.push({matricule, nom, prenom, code: metadata.code, cours: metadata.cours, groupe: metadata.groupe});
			}
		}
		return students;
	}

	static formatJson(list){
		return JSON.stringify(list, null, 4);
	}

	static formatTsv(list){
		// CSV format requested with Excel-friendly ="value" and semicolon separator
		const rows = ['="Matricule";="Nom";="Prénom";="Code";="Cours";="Groupe"'];
		for(const s of list){
			const m = s.matricule||'';
			const n = s.nom||'';
			const p = s.prenom||'';
			const c = s.code||'';
			const crs = s.cours||'';
			const g = s.groupe||'';
			rows.push(`="${m}";="${n}";="${p}";="${c}";="${crs}";="${g}"`);
		}
		return rows.join('\n');
	}

	static escapeHtml(str){
		if(!str) return '';
		return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
	}

	static formatHtmlFragment(list){
		const rows = list.map(s => `        <tr><td>${StudentExtractor.escapeHtml(s.matricule||'')}</td><td>${StudentExtractor.escapeHtml(s.nom||'')}</td><td>${StudentExtractor.escapeHtml(s.prenom||'')}</td><td>${StudentExtractor.escapeHtml(s.code||'')}</td><td>${StudentExtractor.escapeHtml(s.cours||'')}</td><td>${StudentExtractor.escapeHtml(s.groupe||'')}</td></tr>`).join('\n');
		return `<table border="1" cellspacing="0" cellpadding="6">\n    <thead><tr><th>Matricule</th><th>Nom</th><th>Prénom</th><th>Code</th><th>Cours</th><th>Groupe</th></tr></thead>\n    <tbody>\n${rows}\n    </tbody>\n</table>`;
	}

	static formatHtmlFile(list){
		return `<!doctype html>\n<html lang="fr">\n<head><meta charset="utf-8"><title>Étudiants</title></head>\n<body>\n${StudentExtractor.formatHtmlFragment(list)}\n</body>\n</html>`;
	}

	static escapeSql(str){
		if(str === undefined || str === null) return '';
		return String(str).replace(/'/g, "''");
	}

	static formatSql(list){
		// simple INSERT statements
		const lines = [];
		for(const s of list){
			const m = StudentExtractor.escapeSql(s.matricule||'');
			const n = StudentExtractor.escapeSql(s.nom||'');
			const p = StudentExtractor.escapeSql(s.prenom||'');
			const c = StudentExtractor.escapeSql(s.code||'');
			const crs = StudentExtractor.escapeSql(s.cours||'');
			const g = StudentExtractor.escapeSql(s.groupe||'');
			lines.push(`INSERT INTO etudiants (matricule, nom, prenom, code, cours, groupe) VALUES ('${m}','${n}','${p}','${c}','${crs}','${g}');`);
		}
		return lines.join('\n');
	}

	static copy(text){
		return navigator.clipboard.writeText(text);
	}

	static formatMarkdown(list){
		const header = '| Matricule | Nom | Prénom | Code | Cours | Groupe |';
		const sep = '|---|---|---|---|---|---|';
		const rows = list.map(s => `| ${s.matricule||''} | ${s.nom||''} | ${s.prenom||''} | ${s.code||''} | ${s.cours||''} | ${s.groupe||''} |`);
		return [header, sep, ...rows].join('\n');
	}

	static escapeXml(str){
		if(str === undefined || str === null) return '';
		return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
	}

	static formatXml(list){
		const rows = list.map(s => `  <etudiant>\n    <matricule>${StudentExtractor.escapeXml(s.matricule||'')}</matricule>\n    <nom>${StudentExtractor.escapeXml(s.nom||'')}</nom>\n    <prenom>${StudentExtractor.escapeXml(s.prenom||'')}</prenom>\n    <code>${StudentExtractor.escapeXml(s.code||'')}</code>\n    <cours>${StudentExtractor.escapeXml(s.cours||'')}</cours>\n    <groupe>${StudentExtractor.escapeXml(s.groupe||'')}</groupe>\n  </etudiant>`).join('\n');
		return `<?xml version="1.0" encoding="UTF-8"?>\n<etudiants>\n${rows}\n</etudiants>`;
	}
}

const input = document.getElementById('inputText');
const btnParse = document.getElementById('btnParse');
// btnFillExample removed — no example filler
const jsonOut = document.getElementById('jsonOutput');
const tsvOut = document.getElementById('tsvOutput');
const htmlOut = document.getElementById('htmlOutput');
const sqlOut = document.getElementById('sqlOutput');
const mdOut = document.getElementById('mdOutput');
const xmlOut = document.getElementById('xmlOutput');
const btnCopyJson = document.getElementById('btnCopyJson');
const btnCopyTsv = document.getElementById('btnCopyTsv');
const btnCopyHtml = document.getElementById('btnCopyHtml');
const btnCopySql = document.getElementById('btnCopySql');
const btnCopyMd = document.getElementById('btnCopyMd');
const btnCopyXml = document.getElementById('btnCopyXml');
const downloadJson = document.getElementById('downloadJson');
const downloadTsv = document.getElementById('downloadTsv');
const downloadHtml = document.getElementById('downloadHtml');
const downloadSql = document.getElementById('downloadSql');
const downloadMd = document.getElementById('downloadMd');
const downloadXml = document.getElementById('downloadXml');
const countEl = document.getElementById('count');
let jsonUrl = null, tsvUrl = null, htmlUrl = null, sqlUrl = null, mdUrl = null, xmlUrl = null;

btnParse.addEventListener('click', ()=>{
	const parsed = StudentExtractor.parse(input.value || '');
	const jsonText = StudentExtractor.formatJson(parsed);
	const tsvText = StudentExtractor.formatTsv(parsed);
	const htmlFragment = StudentExtractor.formatHtmlFragment(parsed);
	const htmlFile = StudentExtractor.formatHtmlFile(parsed);
	const sqlText = StudentExtractor.formatSql(parsed);
	jsonOut.textContent = jsonText;
	tsvOut.textContent = tsvText;
	htmlOut.innerHTML = htmlFragment;
	sqlOut.textContent = sqlText;
	countEl.textContent = parsed.length? (parsed.length + ' étudiants trouvés') : '';

	// update download links (create blob URLs)
	try{
		if(jsonUrl) URL.revokeObjectURL(jsonUrl);
		if(tsvUrl) URL.revokeObjectURL(tsvUrl);
		if(htmlUrl) URL.revokeObjectURL(htmlUrl);
		if(sqlUrl) URL.revokeObjectURL(sqlUrl);
		if(mdUrl) URL.revokeObjectURL(mdUrl);
		if(xmlUrl) URL.revokeObjectURL(xmlUrl);
	}catch(e){}
	const bom = '\uFEFF';
	const jb = new Blob([bom + jsonText], {type: 'application/json;charset=utf-8'});
	const tb = new Blob([bom + tsvText], {type: 'text/csv;charset=utf-8'});
	const hb = new Blob([bom + htmlFile], {type: 'text/html;charset=utf-8'});
	const sb = new Blob([bom + sqlText], {type: 'text/sql;charset=utf-8'});
	const mb = new Blob([bom + StudentExtractor.formatMarkdown(parsed)], {type: 'text/markdown;charset=utf-8'});
	const xb = new Blob([bom + StudentExtractor.formatXml(parsed)], {type: 'application/xml;charset=utf-8'});
	jsonUrl = URL.createObjectURL(jb);
	tsvUrl = URL.createObjectURL(tb);
	htmlUrl = URL.createObjectURL(hb);
	sqlUrl = URL.createObjectURL(sb);
	mdUrl = URL.createObjectURL(mb);
	xmlUrl = URL.createObjectURL(xb);
	if(downloadJson){ downloadJson.href = jsonUrl; downloadJson.download = 'etudiants.json'; }
	if(downloadTsv){ downloadTsv.href = tsvUrl; downloadTsv.download = 'etudiants.csv'; }
	if(downloadHtml){ downloadHtml.href = htmlUrl; downloadHtml.download = 'etudiants.html'; }
	if(downloadSql){ downloadSql.href = sqlUrl; downloadSql.download = 'etudiants.sql'; }
	if(downloadMd){ downloadMd.href = mdUrl; downloadMd.download = 'etudiants.md'; }
	if(downloadXml){ downloadXml.href = xmlUrl; downloadXml.download = 'etudiants.xml'; }

	// update visible outputs for markdown and xml
	if(mdOut) mdOut.textContent = StudentExtractor.formatMarkdown(parsed);
	if(xmlOut) xmlOut.textContent = StudentExtractor.formatXml(parsed);
});

btnCopyJson.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(jsonOut.textContent); alert('JSON copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

btnCopyTsv.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(tsvOut.textContent); alert('CSV copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

btnCopyHtml.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(htmlOut.innerHTML); alert('HTML copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

btnCopySql.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(sqlOut.textContent); alert('SQL copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

btnCopyMd.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(mdOut.textContent); alert('Markdown copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

btnCopyXml.addEventListener('click', async ()=>{
	try{ await StudentExtractor.copy(xmlOut.textContent); alert('XML copié'); }
	catch(e){ alert('Échec copie: '+e); }
});

// Tab switching logic
function showPanel(format){
	const panels = document.querySelectorAll('.panel');
	panels.forEach(p => {
		if(p.getAttribute('data-format') === format) p.classList.add('active'); else p.classList.remove('active');
	});
	const tabs = document.querySelectorAll('.tab-btn');
	tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-format') === format));
}

document.querySelectorAll('.tab-btn').forEach(btn => {
	btn.addEventListener('click', ()=> showPanel(btn.getAttribute('data-format')));
});

// set default visible panel
showPanel('json');
