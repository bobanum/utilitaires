import { Format } from '../Format.js';

export class Excel extends Format {
    static label = 'Excel';
    static extension = 'xls';
    static format = 'application/vnd.ms-excel';
    formatList(list) {
        const header = this.propsLabels.map(h => this.quote(h)).join('\t');
        const rows = [header];
        for (const student of list) {
            rows.push(this.formatStudent(student));
        }
        return rows.join('\n');
    }
    formatStudent(student) {
        const obj = (typeof student.toPlainObject === 'function') ? student.toPlainObject() : student;
        const data = this.propsKeys.map(prop => this.quote(obj[prop]));
        return data.join('\t');
    }
    quote(v) {
        return `="${String(v || '')}"`;
    }
}
