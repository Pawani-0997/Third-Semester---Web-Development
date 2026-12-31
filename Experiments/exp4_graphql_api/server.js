// Install dependencies: npm install express express-graphql graphql
const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();

// Define GraphQL schema
const schema = buildSchema(`
  type Query {
    hello: String
    greet(name: String!): String
  }
`);

// Define root resolvers
const root = {
  hello: () => 'Hello world from GraphQL!',
  greet: ({ name }) => `Hello, ${name}! Welcome to GraphQL API.`
};

app.use('/graphql', graphqlHTTP({
  schema: schema,
  rootValue: root,
  graphiql: true
}));

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
});
