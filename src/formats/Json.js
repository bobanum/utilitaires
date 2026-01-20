import { Format } from '../Format.js';

export class Json extends Format {
  static formatList(list){
    console.log(list[0].toPlainObject);
    
    const objs = list.map(s => (typeof s.toPlainObject === 'function') ? s.toPlainObject() : s);
    return JSON.stringify(objs, null, 4);
  }
}
