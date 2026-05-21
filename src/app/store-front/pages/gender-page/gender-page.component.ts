import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsService } from '@products/services/products.service';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-gender-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './gender-page.component.html',
})
export class GenderPageComponent {
  activatedRoute = inject(ActivatedRoute);
  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);

  currentPage = this.paginationService.currentPage;

  gender = toSignal(
    this.activatedRoute.params.pipe(map((params) => params['gender'])),
  );

  productsResource = rxResource({
    params: () => ({ gender: this.gender(), page: this.currentPage() - 1 }),
    stream: ({ params }) => {
      return this.productsService.getProducts({
        gender: this.gender(),
        offset: params.page * 9,
      });
    },
  });
}
