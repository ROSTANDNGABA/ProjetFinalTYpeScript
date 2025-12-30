export class Registration {
    constructor(eventId, userId) {
        this.id = crypto.randomUUID();
        this.eventId = eventId;
        this.userId = userId;
        this.timestamp = new Date();
    }
}
//# sourceMappingURL=Registration.js.map