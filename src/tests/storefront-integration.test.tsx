import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ConnectedShoppingBagDrawer } from "@/components/cart/connected-shopping-bag-drawer";
import { ProductGrid } from "@/components/catalog/product-grid";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConnectedWishlistPage } from "@/components/wishlist/connected-wishlist-page";
import { fetchProducts, fetchTaxonomy } from "@/lib/api-client";
import { makeStore } from "@/store";
import { addToCart, hydrateCart } from "@/store/slices/cart-slice";
import {
  hydrateWishlist,
  toggleWishlistItem,
} from "@/store/slices/wishlist-slice";
import { mockTrailShoe, storefrontHandlers } from "@/tests/msw/handlers";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/search",
}));

const server = setupServer(...storefrontHandlers);

describe("Storefront end-to-end UI integration (MSW)", () => {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: "error" });
  });

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    server.resetHandlers();
  });

  afterAll(() => {
    server.close();
  });

  it("fetches catalog via MSW, quick-adds to Redux cart, opens drawer, and applies promo", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(hydrateCart({ items: [], promoCode: null }));

    const [productsRes, taxonomyRes] = await Promise.all([
      fetchProducts({ q: "trail" }),
      fetchTaxonomy(),
    ]);
    expect(taxonomyRes.totalProducts).toBe(2840);
    expect(productsRes.items).toHaveLength(1);

    render(
      <Provider store={store}>
        <ThemeProvider>
          <TooltipProvider>
            <SiteHeader />
            <ProductGrid products={productsRes.items} view="grid" />
            <ConnectedShoppingBagDrawer />
          </TooltipProvider>
        </ThemeProvider>
      </Provider>,
    );

    await user.click(
      screen.getByRole("button", { name: /add salomon xt-6 trail shoe to cart/i }),
    );

    const cartTrigger = screen.getByRole("button", {
      name: /shopping cart, 1 items/i,
    });
    expect(cartTrigger).toBeInTheDocument();

    await user.click(cartTrigger);
    expect(screen.getByText("Shopping Cart (1)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+ Add Promo Code" }));
    await user.type(screen.getByRole("textbox", { name: "Promo code" }), "FOLIO10");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(store.getState().cart.promoCode).toBe("FOLIO10");
    expect(screen.getByText("-$18.50")).toBeInTheDocument();
  }, 15_000);

  it("moves saved wishlist item to cart and completes checkout against MSW /api/orders", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(hydrateCart({ items: [], promoCode: null }));
    store.dispatch(hydrateWishlist([]));
    store.dispatch(
      toggleWishlistItem({
        productId: mockTrailShoe.id,
        slug: mockTrailShoe.slug,
        title: mockTrailShoe.title,
        brand: mockTrailShoe.brand,
        imageUrl: mockTrailShoe.imageUrl,
        priceCents: mockTrailShoe.priceCents,
        originalPriceCents: mockTrailShoe.originalPriceCents,
        discountPercent: mockTrailShoe.discountPercent,
        rating: mockTrailShoe.rating,
        stockCount: mockTrailShoe.stockCount,
        defaultSize: "42",
        color: mockTrailShoe.baseColour,
      }),
    );

    const { rerender } = render(
      <Provider store={store}>
        <TooltipProvider>
          <ConnectedWishlistPage />
        </TooltipProvider>
      </Provider>,
    );

    await user.click(screen.getByRole("button", { name: "Move to Cart" }));
    expect(store.getState().wishlist.items).toHaveLength(0);
    expect(store.getState().cart.items).toHaveLength(1);

    rerender(
      <Provider store={store}>
        <TooltipProvider>
          <CheckoutForm />
        </TooltipProvider>
      </Provider>,
    );

    await user.type(screen.getByLabelText("Email"), "anna.berg@example.com");
    await user.type(screen.getByLabelText("First name"), "Anna");
    await user.type(screen.getByLabelText("Last name"), "Berg");
    await user.type(screen.getByLabelText("Street address"), "Drottninggatan 12");
    await user.type(screen.getByLabelText("City"), "Gothenburg");
    await user.type(screen.getByLabelText("Postal code"), "411 14");
    await user.click(screen.getByRole("tab", { name: "Apple Pay" }));
    await user.click(screen.getByRole("button", { name: /complete order/i }));

    expect(
      await screen.findByRole("heading", { name: "Thank you, Anna" }),
    ).toBeInTheDocument();
    expect(screen.getByText("FM-2026-MSW001")).toBeInTheDocument();
    expect(store.getState().cart.items).toHaveLength(0);
  }, 15_000);

  it("surfaces server stock-conflict errors from /api/orders without clearing cart", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(hydrateCart({ items: [], promoCode: null }));
    store.dispatch(
      addToCart({
        productId: mockTrailShoe.id,
        slug: mockTrailShoe.slug,
        title: mockTrailShoe.title,
        brand: mockTrailShoe.brand,
        imageUrl: mockTrailShoe.imageUrl,
        size: "42",
        color: mockTrailShoe.baseColour,
        unitPriceCents: mockTrailShoe.priceCents,
        quantity: 2,
        stockCount: mockTrailShoe.stockCount,
      }),
    );

    server.use(
      http.post("*/api/orders", () =>
        HttpResponse.json(
          { error: "Only 1 left in stock for Salomon XT-6 Trail Shoe" },
          { status: 409 },
        ),
      ),
    );

    render(
      <Provider store={store}>
        <TooltipProvider>
          <CheckoutForm />
        </TooltipProvider>
      </Provider>,
    );

    await user.type(screen.getByLabelText("Email"), "anna.berg@example.com");
    await user.type(screen.getByLabelText("First name"), "Anna");
    await user.type(screen.getByLabelText("Last name"), "Berg");
    await user.type(screen.getByLabelText("Street address"), "Drottninggatan 12");
    await user.type(screen.getByLabelText("City"), "Gothenburg");
    await user.type(screen.getByLabelText("Postal code"), "411 14");
    await user.click(screen.getByRole("tab", { name: "Klarna" }));
    await user.click(screen.getByRole("button", { name: /complete order/i }));

    expect(
      await screen.findByText(
        "Only 1 left in stock for Salomon XT-6 Trail Shoe",
      ),
    ).toBeInTheDocument();
    expect(store.getState().cart.items).toHaveLength(1);
  }, 15_000);
});
