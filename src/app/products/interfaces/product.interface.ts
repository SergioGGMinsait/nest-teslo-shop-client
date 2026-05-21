import { User } from '@auth/interfaces/user.interface';

export interface ProductsResponse {
  count: number;
  pages: number;
  products: Product[];
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  slug: string;
  stock: number;
  sizes: string[];
  gender: string;
  tags: string[];
  images: string[];
  user: User;
}

// export enum Tag {
//   Hoodie = "hoodie",
//   Shirt = "shirt",
// }

export enum Gender {
  Man = 'man',
  Woman = 'woman',
  Kid = 'kid',
  Unisex = 'unisex',
}

export enum Email {
  Test1GoogleCOM = 'test1@google.com',
}

export enum FullName {
  TestOne = 'Test One',
}

export enum Role {
  Admin = 'admin',
}
