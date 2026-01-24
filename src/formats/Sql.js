import { Format } from '../Format.js';


export class Sql extends Format {
    static label = 'SQL';
    static extension = 'sql';
    static format = 'application/sql';
    esc(value) {
        return "'" + String(value || '').replace(/'/g, "''") + "'";
    }
    formatList(list) {
        const props = this.propsKeys;
        const columns = props.join(', ');
        const lines = [];
        for (const student of list) {
            lines.push(this.formatStudent(student));
        }
        return lines.join('\n');
    }
    formatStudent(student) {
        const props = this.propsKeys;
        const columns = props.join(', ');
        const values = props.map(prop => this.esc(student[prop])).join(", ");
        return 'INSERT INTO etudiants (' + columns + ') VALUES (' + values + ');';
    }
}
