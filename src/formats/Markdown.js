import { Format } from '../Format.js';

export class Markdown extends Format {
    static props = {
        code: 'Code',
        cours: 'Cours',
        groupe: 'Groupe',
        nom: 'Nom',
        prenom: 'Prénom',
        matricule: 'Matricule',
    }
    static formatList(list) {
        const header = '| ' + Object.values(this.props).join(' | ') + ' |';
        const sep = '| ' + Object.values(this.props).map((prop) => '-'.repeat(prop.length)).join(' | ') + ' |';
        const rows = list.map(s => this.formatStudent(s));
        return [header, sep, ...rows].join('\n');
    }
    static formatStudent(student) {
        const props = Object.keys(this.props);
        const result = props.map(prop => student[prop] || '');
        return '| ' + result.join(' | ') + ' |';
    }
}
