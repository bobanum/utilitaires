import { Format } from '../Format.js';

export class Json extends Format {
    static label = 'JSON';
    static extension = 'json';
    static format = 'application/json';
    toString() {
        return this.formatList(this.data);
    }
    formatList(list) {
        const objs = list.map(s => (typeof s.toPlainObject === 'function') ? s.toPlainObject() : s);
        return JSON.stringify(objs, null, 4);
    }
}
