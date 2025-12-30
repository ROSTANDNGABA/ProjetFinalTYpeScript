export class Event {
    constructor(title, description, date, place, category, capacity) {
        this.id = crypto.randomUUID();
        this.title = title;
        this.description = description;
        this.date = date;
        this.place = place;
        this.category = category;
        this.capacity = capacity;
    }
    isPassed() {
        return this.date.getTime() < Date.now();
    }
}
//# sourceMappingURL=Event.js.map