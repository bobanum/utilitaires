import { Format } from '../Format.js';
import { Student } from '../Student.js';

export class Html extends Format {
    static formatList(list) {
        const groups = (typeof window !== 'undefined' && window.__lastParsedGroups) || (typeof __lastParsedGroups !== 'undefined' && __lastParsedGroups) || null;
        const labels = Object.values(Student.props);
        let result = [];
        if (groups && groups.length) {
            for (const group of groups) {
                result.push(...this.formatGroup(group));
            }
        } else {
            const rows = list.map(s => this.formatStudent(s));
            result.push(
                '<tbody>',
                rows,
                '</tbody>'
            );
        }
        result = [
            '<table border="1" cellspacing="0" cellpadding="6">',
            this.thead(labels),
            result,
            '</table>',
        ];
        result.toString = function () {
            return this.join('\n');
        };
        return this.indent.call(result);
    }
    static formatGroup(group) {
        const rows = group.students.map(student => {
            return this.formatStudent(student);
        });
        const result = [
            '<tbody>',
            ...rows,
            '</tbody>'
        ];
        return result;
    }
    static formatStudent(student) {
        const props = Object.keys(Student.props);
        const result = [
            '<tr>',
            props.map(prop => '<td>' + this.escapeHtml(student[prop]) + '</td>'),
            '</tr>'
        ]
        return result;
    }

    static formatFile(list) {
        const result = [
            '<!DOCTYPE html>',
            '<html lang="fr">',
            '<head>',
            '<meta charset="utf-8">',
            '<title>Étudiants</title>',
            '</head>',
            '<body>',
            this.formatList(list),
            '</body>',
            '</html>',
        ];
        result.toString = function () {
            return this.join('\n');
        };

        this.indent.call(result);
        return result;
    }
    static escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    static thead(labels = []) {
        let result = [
            '<thead>',
            ['<tr>',
                labels.map(label => '<th>' + this.escapeHtml(label) + '</th>'),
                '</tr>'
            ],
            '</thead>',
        ];
        return result;
    }
}
