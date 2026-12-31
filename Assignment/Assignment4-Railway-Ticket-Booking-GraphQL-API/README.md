# Assignment 4 - Railway Ticket Booking GraphQL API

Run `npm install` and `npm start`, then open `http://localhost:3004/graphql` for the GraphiQL interface.

Example train search:
```graphql
{ searchTrains(source: "Delhi", destination: "Lucknow") { id trainNumber name availableSeats } }
```

Example booking mutation:
```graphql
mutation {
  bookTicket(input: { trainId: "T1", passengerName: "Asha", passengerAge: 20, seatClass: AC_3 }) {
    pnr status seatClass train { name availableSeats } passenger { name age }
  }
}
```

Example PNR lookup:
```graphql
{ bookingByPNR(pnr: "100001") { pnr status train { name source destination } passenger { name age } } }
```

Example cancellation:
```graphql
mutation { cancelTicket(pnr: "100001") { pnr status train { availableSeats } } }
```

Data is stored in memory for demonstration and resets when the server restarts.
