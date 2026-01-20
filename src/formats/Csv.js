import { Format } from '../Format.js';
import { Student } from '../Student.js';

export class Csv extends Format {
    static formatList(list) {
        const header = Object.values(Student.props).map(h => this.quote(h)).join(';');
        const rows = [header];
        for (const student of list) {
            rows.push(this.formatStudent(student));
        }
        return rows.join('\n');
    }
    static formatStudent(student) {
        const obj = (typeof student.toPlainObject === 'function') ? student.toPlainObject() : student;
        const data = Object.keys(Student.props).map(prop => this.quote(obj[prop]));
        return data.join(';');
    }
    static quote(v) {
        return `="${String(v || '')}"`;
    }
}
