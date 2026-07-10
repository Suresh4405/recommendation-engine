import gql from "graphql-tag";

export const typeDefs = gql`
  type Product {
    id: ID!
    name: String!
    description: String
    category: String!
    brand: String
    price: Float!
    discountPercent: Int!
    imageUrl: String!
    inStock: Boolean!
    stockCount: Int!
    sortOrder: Int!
    featured: Boolean!
    createdAt: String!
  }

  type ProductEdge {
    cursor: String!
    node: Product!
  }

  type PageInfo {
    endCursor: String
    hasNextPage: Boolean!
  }

  type ProductConnection {
    edges: [ProductEdge!]!
    pageInfo: PageInfo!
  }

  type RecommendationRow {
    title: String!
    reason: String!
    products: [Product!]!
  }

  input ProductInput {
    name: String!
    description: String
    category: String!
    brand: String
    price: Float!
    discountPercent: Int
    imageUrl: String!
    inStock: Boolean
    stockCount: Int
    featured: Boolean
  }

  type Query {
    products(first: Int, after: String, category: String): ProductConnection!
    product(id: ID!): Product
    recommendedProducts(guestId: String, count: Int): RecommendationRow!
    similarProducts(productId: ID!): [Product!]!
    adminProductList: [Product!]!
  }

  type Mutation {
    addProduct(input: ProductInput!): Product!
    updateProduct(id: ID!, input: ProductInput!): Product!
    deleteProduct(id: ID!): Boolean!
    trackView(guestId: String!, productId: ID!): Boolean!
   
    moveProduct(id: ID!, direction: String!): Boolean!
  
    setProductPosition(id: ID!, position: Int!): Boolean!
    
    toggleFeatured(id: ID!, featured: Boolean!): Boolean!
  }
`;
