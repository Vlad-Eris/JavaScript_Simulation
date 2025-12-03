
class Client {
    constructor(id) {
        this.id = id;
        this.isOnline = true;
        this.offlineMessages = [];
        this.observers = []; 
    }

    subscribe(observer) {
        this.observers.push(observer);
    }

    notify(message) {
        this.observers.forEach(observer => observer.update(this, message));
    }

    goOffline() {
        this.isOnline = false;
        console.log(`[${this.id}] went **offline**.`);
    }

    goOnline() {
        this.isOnline = true;
        console.log(`[${this.id}] went **online**. Syncing ${this.offlineMessages.length} offline messages...`);
        this.syncOfflineMessages();
    }

    sendMessage(recipientId, content) {
        const message = {
            sender: this.id,
            recipient: recipientId,
            content: content,
            timestamp: new Date().toLocaleTimeString()
        };

        if (this.isOnline) {
            console.log(`[${this.id}] -> [${recipientId}]: "${content}" (ONLINE)`);
            this.notify(message); 
        } else {
            this.offlineMessages.push(message);
            console.log(`[${this.id}] -> [${recipientId}]: "${content}" (OFFLINE - Stored)`);
        }
    }

    syncOfflineMessages() {
        if (this.offlineMessages.length > 0) {
            this.offlineMessages.forEach(message => {
                this.notify(message); // Notify store/server
            });
            this.offlineMessages = []; // Clear local store after syncing
            console.log(`[${this.id}] Synced all offline messages.`);
        }
    }
}

class MessageStore {
    constructor() {
        this.allMessages = [];
    }

    update(client, message) {
        this.allMessages.push(message);
        console.log(`[MESSAGE STORE] Received and saved message from ${client.id} at ${message.timestamp}.`);
    }
}

console.log("--- Chat App Simulation ---");

const store = new MessageStore();
const clientA = new Client('Alice');
const clientB = new Client('Bob');

clientA.subscribe(store);
clientB.subscribe(store);

clientA.sendMessage('Bob', "Hey, are you free this evening?");

clientA.goOffline();
clientB.goOffline();

clientA.sendMessage('Bob', "I'm heading to the gym soon.");
clientB.sendMessage('Alice', "Sorry, I missed your call.");

clientA.goOnline();
clientB.goOnline();

console.log("\n--- Final Message Log (Store) ---");
console.log(store.allMessages);