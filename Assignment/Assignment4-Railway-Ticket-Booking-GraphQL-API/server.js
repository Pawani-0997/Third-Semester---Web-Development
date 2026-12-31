const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema, GraphQLError } = require('graphql');
const app = express();
const PORT = 3004;

const schema = buildSchema(`
  enum SeatClass { SLEEPER AC_3 AC_2 }
  type Train { id: ID!, trainNumber: String!, name: String!, source: String!, destination: String!, availableSeats: Int! }
  type Passenger { id: ID!, name: String!, age: Int!, bookings: [Booking!]! }
  type Booking { pnr: ID!, train: Train!, passenger: Passenger!, seatClass: SeatClass!, status: String! }
  input BookingInput { trainId: ID!, passengerName: String!, passengerAge: Int!, seatClass: SeatClass! }
  type Query {
    searchTrains(source: String!, destination: String!): [Train!]!
    bookingByPNR(pnr: ID!): Booking
  }
  type Mutation {
    bookTicket(input: BookingInput!): Booking!
    cancelTicket(pnr: ID!): Booking!
  }
`);

const trains = [
  { id: 'T1', trainNumber: '12001', name: 'Shatabdi Express', source: 'Delhi', destination: 'Lucknow', availableSeats: 3 },
  { id: 'T2', trainNumber: '12002', name: 'Jan Shatabdi', source: 'Delhi', destination: 'Lucknow', availableSeats: 2 },
  { id: 'T3', trainNumber: '12301', name: 'Howrah Express', source: 'Delhi', destination: 'Kolkata', availableSeats: 4 }
];
const passengers = [];
const bookings = [];
let nextPassengerId = 1;
let nextPNR = 100001;

const root = {
  searchTrains: ({ source, destination }) => trains.filter(t => t.source.toLowerCase() === source.toLowerCase() && t.destination.toLowerCase() === destination.toLowerCase()),
  bookingByPNR: ({ pnr }) => bookings.find(b => b.pnr === String(pnr)) || null,
  bookTicket: ({ input }) => {
    const train = trains.find(t => t.id === input.trainId);
    if (!train) throw new GraphQLError('Train not found. Please provide a valid trainId.');
    if (!input.passengerName.trim()) throw new GraphQLError('Passenger name is required.');
    if (!Number.isInteger(input.passengerAge) || input.passengerAge < 1) throw new GraphQLError('Passenger age must be a positive integer.');
    if (train.availableSeats <= 0) throw new GraphQLError('No seats available on this train.');

    let passenger = passengers.find(p => p.name.toLowerCase() === input.passengerName.trim().toLowerCase() && p.age === input.passengerAge);
    if (!passenger) {
      passenger = { id: String(nextPassengerId++), name: input.passengerName.trim(), age: input.passengerAge, bookings: [] };
      passengers.push(passenger);
    }
    train.availableSeats -= 1;
    const booking = { pnr: String(nextPNR++), train, passenger, seatClass: input.seatClass, status: 'CONFIRMED' };
    bookings.push(booking); passenger.bookings.push(booking);
    return booking;
  },
  cancelTicket: ({ pnr }) => {
    const booking = bookings.find(b => b.pnr === String(pnr));
    if (!booking) throw new GraphQLError('Booking not found for the given PNR.');
    if (booking.status === 'CANCELLED') throw new GraphQLError('This ticket has already been cancelled.');
    booking.status = 'CANCELLED';
    booking.train.availableSeats += 1;
    return booking;
  }
};

app.use('/graphql', graphqlHTTP({ schema, rootValue: root, graphiql: true }));
app.listen(PORT, () => console.log(`GraphiQL available at http://localhost:${PORT}/graphql`));
