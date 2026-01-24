import { Student } from './Student.js';
import * as Formats from './formats/index.js';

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
	static init() {
		// generate tab buttons dynamically
		const tabsContainer = document.querySelector('.tabs');
		const panelsContainer = document.querySelector('.tab-panels');
		this.outputs = {};
		for (const fmtKey in Formats) {
			const fmtClass = Formats[fmtKey];
			const btn = fmtClass.dom.button.call(fmtClass);
			tabsContainer.appendChild(btn);
			const panel = fmtClass.dom.panel.call(fmtClass);
			panelsContainer.appendChild(panel);
			this.outputs[fmtClass.format] = panel.querySelector('.output');
		}
	}
	static output(input) {
		const parsed = StudentExtractor.parse(input || '');
		for (const fmtKey in Formats) {
			const fmtClass = Formats[fmtKey];
			const fmtObj = new fmtClass(parsed);
			this.outputs[fmtClass.format].closest('.panel').formatObj = fmtObj;
			this.outputs[fmtClass.format].textContent = fmtObj.toString();
		}
	}
	static main() {
		// main logic if needed
		const input = document.getElementById('inputText');
		const btnParse = document.getElementById('btnParse');
		
		btnParse.addEventListener('click', () => {
			this.output(input.value || '');
		});
		
		
		document.querySelectorAll('.tab-btn').forEach(btn => {
			btn.addEventListener('click', () => this.showPanel(btn.getAttribute('data-format')));
		});
		
		// set default visible panel
		this.showPanel('application/json');
	}
	// Tab switching logic
	static showPanel(format) {
		const panels = document.querySelectorAll('.panel');
		panels.forEach(p => {
			if (p.getAttribute('data-format') === format) p.classList.add('active'); else p.classList.remove('active');
		});
		const tabs = document.querySelectorAll('.tab-btn');
		tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-format') === format));
	}
}
// initialize tab buttons
StudentExtractor.init();
StudentExtractor.main();
