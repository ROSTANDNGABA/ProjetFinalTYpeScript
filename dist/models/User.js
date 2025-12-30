export class User {
    constructor(name, email) {
        this.id = crypto.randomUUID();
        this.name = name;
        this.email = email.toLowerCase().trim(); // Normaliser l'email
    }
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const institutionRegex = /@.*\.(com|ac\.|univ\.|institution\.)/i;
        return emailRegex.test(email) && institutionRegex.test(email);
    }
}
//# sourceMappingURL=User.js.map