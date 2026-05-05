const typeDefs = `#graphql
  scalar DateTime

  enum TransactionType {
    INCOME
    EXPENSE
  }

  type User {
    id: ID!
    name: String!
    email: String!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Category {
    id: ID!
    title: String!
    description: String
    iconName: String!
    color: String!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Transaction {
    id: ID!
    type: TransactionType!
    description: String!
    date: DateTime!
    value: Float!
    createdAt: DateTime!
    updatedAt: DateTime!
    category: Category!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input UpdateUserInput {
    name: String!
  }

  input CreateCategoryInput {
    title: String!
    description: String
    iconName: String!
    color: String!
  }

  input UpdateCategoryInput {
    title: String
    description: String
    iconName: String
    color: String
  }

  input CreateTransactionInput {
    type: TransactionType!
    description: String!
    date: String!
    value: Float!
    categoryId: ID!
  }

  input UpdateTransactionInput {
    type: TransactionType
    description: String
    date: String
    value: Float
    categoryId: ID
  }

  type Query {
    me: User!
    categories: [Category!]!
    transactions: [Transaction!]!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    updateUser(input: UpdateUserInput!): User!

    createCategory(input: CreateCategoryInput!): Category!
    updateCategory(id: ID!, input: UpdateCategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    createTransaction(input: CreateTransactionInput!): Transaction!
    updateTransaction(id: ID!, input: UpdateTransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`;

export { typeDefs };
