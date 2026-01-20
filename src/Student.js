export class Student {
    static props = {
        code: 'Code',
        cours: 'Cours',
        groupe: 'Groupe',
        nom: 'Nom',
        prenom: 'Prénom',
        matricule: 'Matricule',
    }
	constructor(obj = {}){
        Object.keys(Student.props).forEach(prop => {
            this[prop] = obj[prop] ?? '';
        });
	}

	toPlainObject(){
		return {
            code: this.code, 
            cours: this.cours, 
            groupe: this.groupe, 
            nom: this.nom, 
            prenom: this.prenom, 
            matricule: this.matricule
        };
	}
}