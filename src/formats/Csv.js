import { Format } from '../Format.js';

export class Csv extends Format {
    static label = 'CSV';
    static extension = 'csv';
    static format = 'text/csv';
    toString() {
        return this.formatList(this.data);
    }
    formatHeader() {
        const header = this.propsLabels.map(h => this.quote(h)).join(';');
        return header;
    }
    formatList(list) {
        const header = this.formatHeader();
        const rows = [header];
        for (const student of list) {
            rows.push(this.formatStudent(student));
        }
        return rows.join('\n');
    }
    formatStudent(student) {
        const obj = (typeof student.toPlainObject === 'function') ? student.toPlainObject() : student;
        const data = this.propsKeys.map(prop => this.quote(obj[prop]));
        return data.join(';');
    }
    quote(v) {
        return `="${String(v || '')}"`;
    }
    static dom = Object.assign(Object.create(super.dom), {
        options() {
            const result = document.createElement('div');
            result.classList.add('options');
            
            result.appendChild(this.dom.copyBtn.call(this));
            const downloadLink = this.dom.downloadLink.call(this);
            result.appendChild(downloadLink);
            return result;
        },
        output() {
            const result = document.createElement('pre');
            result.id = this.format + 'Output';
            result.classList.add('output');
            result.textContent = '';
            return result;
        }
    });
}