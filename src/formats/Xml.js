import { Format } from '../Format.js';


export class Xml extends Format {
    static label = 'XML';
    static extension = 'xml';
    static format = 'application/xml';
    escapeXml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    formatList(list) {
        const rows = list.map(student => this.formatStudent(student));
        const result = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<etudiants>',
            ...rows,
            '</etudiants>'
        ];
        Xml.indent.call(result);
        result.toString = function () {
            return this.join('\n');
        };
        return result;
    }
    formatStudent(student) {
        const props = this.propsKeys;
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
