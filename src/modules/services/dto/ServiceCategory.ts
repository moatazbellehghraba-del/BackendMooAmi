import { registerEnumType } from '@nestjs/graphql';

export enum ServiceCategory {
  HAIRCUT = 'HAIRCUT',
  COLORING = 'COLORING',
  BEARD = 'BEARD',
  SPA = 'SPA',
}

// Register the enum with GraphQL
registerEnumType(ServiceCategory, {
  name: 'ServiceCategory', // This is what will appear in your GraphQL schema
  description: 'Available service categories', // Optional description
});