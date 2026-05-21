import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import {
  Gender,
  Product,
  ProductsResponse,
} from '@products/interfaces/product.interface';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Kid,
  tags: [],
  images: [],
  user: {} as User,
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;

    const cacheKey = `${limit}-${offset}-${gender}`;
    if (this.productsCache.has(cacheKey)) {
      return of(this.productsCache.get(cacheKey)!);
    }

    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`, {
        params: {
          limit: limit.toString(),
          offset: offset.toString(),
          gender: gender,
        },
      })
      .pipe(
        tap((response) => {
          this.productsCache.set(cacheKey, response);
          console.log('ProductsResponse:', response);
        }),
      );
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {
    if (this.productCache.has(idSlug)) {
      return of(this.productCache.get(idSlug)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${idSlug}`).pipe(
      tap((product) => {
        this.productCache.set(idSlug, product);
      }),
    );
  }

  getProductById(id: string): Observable<Product> {
    if (id === 'new') {
      return of(emptyProduct);
    }

    if (this.productCache.has(id)) {
      return of(this.productCache.get(id)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${id}`).pipe(
      tap((product) => {
        this.productCache.set(id, product);
      }),
    );
  }

  updateProduct(
    id: string,
    productLike: Partial<Product>,
    imageFileList?: FileList,
  ): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((ImageNames) => ({
        ...productLike,
        images: [...currentImages, ...ImageNames],
      })),
      switchMap((updatedProduct) =>
        this.http.patch<Product>(`${baseUrl}/products/${id}`, updatedProduct),
      ),
      tap((product) => this.updateProductCache(product)),
    );

    //   return this.http
    // .patch<Product>(`${baseUrl}/products/${id}`, productLike)
    // .pipe(
    //   tap((product) => {
    //     this.updateProductCache(product);
    //   }),
    // );
  }

  updateProductCache(product: Product) {
    const productId = product.id;
    if (!productId) return;

    this.productCache.set(productId, product);

    this.productsCache.forEach((productResponse) => {
      productResponse.products = productResponse.products.map(
        (currentProduct) => {
          return currentProduct.id === product.id ? product : currentProduct;
        },
      );
    });
  }

  createProduct(
    productLike: Partial<Product>,
    imageFileList?: FileList,
  ): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((ImageNames) => ({
        ...productLike,
        images: [...currentImages, ...ImageNames],
      })),
      switchMap((productToCreate) =>
        this.http.post<Product>(`${baseUrl}/products/`, productToCreate),
      ),
      tap((product) => this.updateProductCache(product)),
    );

    // return this.http.post<Product>(`${baseUrl}/products`, productLike).pipe(
    //   tap((created) => {
    //     this.updateProductCache(created);
    //   }),
    // );
  }

  uploadImages(images?: FileList): Observable<string[]> {
    if (!images) return of([]);

    const uploadObservables = Array.from(images).map((image) =>
      this.uploadImage(image),
    );
    return forkJoin(uploadObservables).pipe(
      tap((fileNames) => {
        console.log('Uploaded file names:', fileNames);
      }),
    );
  }

  uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
      .post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
      .pipe(map((response) => response.fileName));
  }
}
