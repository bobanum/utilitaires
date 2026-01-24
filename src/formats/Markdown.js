import { Format } from '../Format.js';

export class Markdown extends Format {
    static label = 'Markdown';
    static extension = 'md';
    static format = 'text/markdown';
    formatList(list) {
        const header = '| ' + this.propsLabels.join(' | ') + ' |';
        const sep = '| ' + this.propsLabels.map((prop) => '-'.repeat(prop.length)).join(' | ') + ' |';
        const rows = list.map(s => this.formatStudent(s));
        return [header, sep, ...rows].join('\n');
    }
    formatStudent(student) {
        const props = this.propsKeys;
        const result = props.map(prop => student[prop] || '');
        return '| ' + result.join(' | ') + ' |';
    }
}
