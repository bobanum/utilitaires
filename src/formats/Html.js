import { Format } from '../Format.js';

export class Html extends Format {
    static label = 'HTML';
    static extension = 'html';
    static format = 'text/html';
    formatList(list) {
        const groups = (typeof window !== 'undefined' && window.__lastParsedGroups) || (typeof __lastParsedGroups !== 'undefined' && __lastParsedGroups) || null;
        const labels = this.propsLabels;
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
        return Html.indent.call(result);
    }
    formatGroup(group) {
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
    formatStudent(student) {
        const props = this.propsKeys;
        const result = [
            '<tr>',
            props.map(prop => '<td>' + this.escapeHtml(student[prop]) + '</td>'),
            '</tr>'
        ];
        return result;
    }

    formatFile(list) {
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

        Html.indent.call(result);
        return result;
    }
    escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    thead(labels = []) {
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
