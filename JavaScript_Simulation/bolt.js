const MAX_DISTANCE = 100;
const CLIENT_LOCATION = 40; 

class CarSelectionStrategy {
    select(clientLocation, vehicles) {
        const availableCars = vehicles.filter(v => 
            v.type === 'car' && v.isInTrip === false
        );
        
        const carsWithDistance = availableCars.map(car => ({
            ...car,
            distanceToClient: Math.abs(car.location - clientLocation)
        }));

        const closestCars = carsWithDistance
            .sort((a, b) => a.distanceToClient - b.distanceToClient)
            .slice(0, 3);

        return closestCars;
    }
}

class ScooterSelectionStrategy {
    select(clientLocation, vehicles, destinationDistance) {
        if (!destinationDistance) {
             throw new Error("Destination distance is required for scooter selection.");
        }

        const availableScooters = vehicles.filter(v => 
            v.type === 'scooter' && v.isInTrip === false
        );

        const scootersWithFeasibility = availableScooters.map(scooter => {
            const distanceToClient = Math.abs(scooter.location - clientLocation);
            
            const tripDistance = Math.abs(destinationDistance - clientLocation);
            const totalDistanceRequired = distanceToClient + tripDistance;
            const canCoverTrip = scooter.charge >= tripDistance; 

            const meetsFiftyPercentRule = scooter.charge >= (tripDistance * 0.5);

            const isValid = meetsFiftyPercentRule; 

            return {
                ...scooter,
                distanceToClient,
                tripDistance,
                canCoverTrip,
                meetsFiftyPercentRule,
                isValid
            };
        });

        const validScooters = scootersWithFeasibility.filter(s => s.isValid);

        const sortedScooters = validScooters
            .sort((a, b) => a.distanceToClient - b.distanceToClient);

        const closestScooters = sortedScooters.slice(0, 3);

        return closestScooters.map(scooter => ({
            ...scooter,
            rangeEstimate: Math.min(scooter.charge, MAX_DISTANCE - scooter.location),
        }));
    }
}


class BoltApp {
    constructor(selectionStrategy) {
        this.setStrategy(selectionStrategy);
    }

    setStrategy(selectionStrategy) {
        this.strategy = selectionStrategy;
    }

    findVehicles(clientLocation, vehicles, destinationDistance) {
        if (!this.strategy) {
            throw new Error("Selection strategy is not set.");
        }
        console.log(`\n--- Finding vehicles using ${this.strategy.constructor.name} ---`);
        return this.strategy.select(clientLocation, vehicles, destinationDistance);
    }
}

const VEHICLES = [
    { id: 'C1', type: 'car', location: 10, isInTrip: false }, 
    { id: 'S1', type: 'scooter', location: 25, charge: 50, isInTrip: false }, 
    { id: 'C2', type: 'car', location: 50, isInTrip: false }, 
    { id: 'S2', type: 'scooter', location: 65, charge: 15, isInTrip: false }, 
    { id: 'C3', type: 'car', location: 95, isInTrip: false }, 
    { id: 'C4', type: 'car', location: 5, isInTrip: true }, 
    { id: 'S3', type: 'scooter', location: 30, charge: 5, isInTrip: false }, 
    { id: 'C5', type: 'car', location: 80, isInTrip: false }, 
];

const DESTINATION_LOCATION = 80; 

console.log(`\n--- Bolt App Simulation ---`);
console.log(`Client Location: ${CLIENT_LOCATION}`);
console.log(`Destination Location: ${DESTINATION_LOCATION}`);
const tripDistance = Math.abs(DESTINATION_LOCATION - CLIENT_LOCATION);
console.log(`Required Trip Distance (excluding distance to vehicle): ${tripDistance}km`);

const carApp = new BoltApp(new CarSelectionStrategy());
const carOptions = carApp.findVehicles(CLIENT_LOCATION, VEHICLES, DESTINATION_LOCATION);

console.log("\n✅ Closest 3 Available Cars:");
carOptions.forEach(c => {
    console.log(`  - Car ${c.id} at ${c.location}. Distance to client: ${c.distanceToClient}km.`);
});

const scooterApp = new BoltApp(new ScooterSelectionStrategy());
const scooterOptions = scooterApp.findVehicles(CLIENT_LOCATION, VEHICLES, DESTINATION_LOCATION);

console.log("\n✅ Valid Scooter Options (Closest 3 meeting 50% rule):");
scooterOptions.forEach(s => {
   
    console.log(`  - Scooter ${s.id} at ${s.location}. Dist to client: ${s.distanceToClient}km. Charge: ${s.charge}km. 
    Can cover trip (${s.tripDistance}km)? **${s.canCoverTrip}**. Range Est: ${s.rangeEstimate}km.`);
});

console.log("\n--- Scooter Choice Example ---");
const S1 = VEHICLES.find(v => v.id === 'S1'); // Charge 50
const S3 = VEHICLES.find(v => v.id === 'S3'); // Charge 5

// Simulate client wants to go 3km
const destination3kmAway = CLIENT_LOCATION + 3; // Destination at 43
const newTripDistance = 3;
const fiftyPercent = newTripDistance * 0.5; 

console.log(`If I want to go ${newTripDistance}km, 50% rule requires charge >= ${fiftyPercent}km.`);

const shortTripScooters = scooterApp.findVehicles(CLIENT_LOCATION, [S1, S3], destination3kmAway);

console.log("\n✅ Short Trip Scooter Options (Closest 3 meeting 50% rule):");
shortTripScooters.forEach(s => {
    console.log(`  - Scooter ${s.id}. Charge: ${s.charge}km. Range Est: ${s.rangeEstimate}km.`);
});