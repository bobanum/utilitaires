import { Format } from '../Format.js';


export class Sql extends Format {
    static props = {
        code: 'Code',
        cours: 'Cours',
        groupe: 'Groupe',
        nom: 'Nom',
        prenom: 'Prénom',
        matricule: 'Matricule',
    }
    static esc(value) {
        return "'" + String(value || '').replace(/'/g, "''") + "'";
    }
    static formatList(list) {
        const props = Object.keys(this.props);
        const columns = props.join(', ');
        const lines = [];
        for (const student of list) {
            lines.push(this.formatStudent(student));
        }
        return lines.join('\n');
    }
    static formatStudent(student) {
        const props = Object.keys(this.props);
        const columns = props.join(', ');
        const values = props.map(prop => this.esc(student[prop])).join(", ");
        return 'INSERT INTO etudiants (' + columns + ') VALUES (' + values + ');';
    }
}
