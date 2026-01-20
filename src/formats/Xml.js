import { Format } from '../Format.js';


export class Xml extends Format {
    static props = {
        code: 'Code',
        cours: 'Cours',
        groupe: 'Groupe',
        nom: 'Nom',
        prenom: 'Prénom',
        matricule: 'Matricule',
    }
    static escapeXml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    static formatList(list) {
        const rows = list.map(student => this.formatStudent(student));
        const result = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<etudiants>',
            ...rows,
            '</etudiants>'
        ];
        this.indent.call(result);
        result.toString = function () {
            return this.join('\n');
        };
        return result;
    }
    static formatStudent(student) {
        const props = Object.keys(this.props);
        const result = [
            '<etudiant>',
            props.map(prop => {
                return '<' + prop + '>' + this.escapeXml(student[prop]) + '</' + prop + '>';
            }),
            '</etudiant>',
        ];
        return result;
    }
}
