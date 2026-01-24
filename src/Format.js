import { Student } from "./Student.js";

export class Format {
    constructor(data) {
        this.data = data;
    }
    toString() {
        return this.formatList(this.data);
    }
    get propsLabels() {
        return Student.propsLabels;
    }
    get propsKeys() {
        return Student.propsKeys;
    }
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
    toBlob() {
        return new Blob(['\uFEFF' + this.toString()], { type: `${this.constructor.format};charset=utf-8` });
    }
    dataUrl() {
        return URL.createObjectURL(this.toBlob());
    }
    static dom = {
        button() {
            const result = document.createElement('button');
            result.classList.add('tab-btn');
            result.dataset.format = this.format;

            result.textContent = this.label;
            return result;
        },
        panel() {
            {/* <div class="panel" data-format="json">
							<header>
								<h1>Format JSON</h1>
								<div class="options">
									<button id="btnCopyJson">Copier JSON</button>
									<a id="downloadJson" class="btn" download> Télécharger JSON</a>
								</div>
							</header>
							<pre id="jsonOutput">[]</pre>
						</div> */}
            const result = document.createElement('div');
            result.classList.add('panel');
            result.dataset.format = this.format;
            const header = document.createElement('header');
            const h1 = document.createElement('h1');
            h1.textContent = `Format ${this.label}`;
            header.appendChild(h1);
            header.appendChild(this.dom.options.call(this));
            result.appendChild(header);
            result.appendChild(this.dom.output.call(this));
            return result;
        },
        options() {
            const result = document.createElement('div');
            // result.textContent = 'Options div called';
            // return result;
            result.classList.add('options');
            const btnCopy = document.createElement('button');
            btnCopy.id = 'btnCopy' + this.label;
            btnCopy.textContent = 'Copier ' + this.label;
            result.appendChild(btnCopy);
            const downloadLink = this.dom.downloadLink.call(this);
            result.appendChild(downloadLink);
            return result;
        },
        output() {
            const result = document.createElement('pre');
            result.classList.add('output');
            result.id = this.format + 'Output';
            result.textContent = '';
            return result;
        },
        downloadLink() {
            const result = document.createElement('a');
            result.id = 'download' + this.label;
            result.classList.add('btn');
            result.download = '';
            result.textContent = ' Télécharger ' + this.label;
            result.download = 'etudiants.' + this.extension;
            result.addEventListener('click', (e) => {
                const that = result.closest('.panel').formatObj;

                result.href = that.dataUrl();
            });
            return result;
        },
        copyBtn() {
            const result = document.createElement('button');
            result.id = 'btnCopy' + this.label;
            result.textContent = 'Copier ' + this.label;
            result.addEventListener('click', async () => {
                const that = result.closest('.panel').formatObj;
                try {
                    navigator.clipboard.writeText(that.toString());
                    // await StudentExtractor.copy(jsonOut.textContent);
                    result.textContent = 'Copié !';
                    setTimeout(() => {
                        result.textContent = 'Copier ' + this.label;
                    }, 2000);
                }
                catch (e) {
                    alert('Échec copie: ' + e);
                }
            });
            return result;
        },
    };
}