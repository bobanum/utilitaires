export class Format {
    static indent(n = 0, char = '   ') {
        let newArray = this.reduce((acc, line) => {
            if (Array.isArray(line)) {
                acc.push(...Format.indent.call(line, n + 1));
            } else {
                acc.push(char.repeat(n) + line);
            }
            return acc;
        }, []);
        this.splice(0, this.length, ...newArray);
        return this;
    }
}