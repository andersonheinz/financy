import { gql } from "@apollo/client";

export const ME_QUERY = gql`
  query Me {
    me {
      id
      name
      email
    }
  }
`;

export const CATEGORIES_QUERY = gql`
  query Categories {
    categories {
      id
      title
      description
      iconName
      color
    }
  }
`;

export const TRANSACTIONS_QUERY = gql`
  query Transactions {
    transactions {
      id
      type
      description
      date
      value
      createdAt
      category {
        id
        title
        description
        iconName
        color
      }
    }
  }
`;
