import { type Locator, type Page } from '@playwright/test';

export interface BillingAddress {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
}

export class CartPage {
  readonly page: Page;
  readonly navCart: Locator;
  readonly cartQuantityBadge: Locator;
  readonly itemTitles: Locator;
  readonly itemQuantities: Locator;
  readonly itemPrices: Locator;
  readonly linePrices: Locator;
  readonly cartTotal: Locator;
  readonly proceedToCheckout1Button: Locator;
  readonly proceedToCheckout2Button: Locator;
  readonly countrySelect: Locator;
  readonly postalCodeInput: Locator;
  readonly houseNumberInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly proceedToCheckout3Button: Locator;
  readonly paymentMethodSelect: Locator;
  readonly finishButton: Locator;
  readonly paymentSuccessMessage: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navCart = page.locator('[data-test="nav-cart"]');
    this.cartQuantityBadge = page.locator('[data-test="cart-quantity"]');
    this.itemTitles = page.locator('[data-test="product-title"]');
    this.itemQuantities = page.locator('[data-test="product-quantity"]');
    this.itemPrices = page.locator('[data-test="product-price"]');
    this.linePrices = page.locator('[data-test="line-price"]');
    this.cartTotal = page.locator('[data-test="cart-total"]');
    this.proceedToCheckout1Button = page.locator('[data-test="proceed-1"]');
    this.proceedToCheckout2Button = page.locator('[data-test="proceed-2"]');
    this.countrySelect = page.locator('[data-test="country"]');
    this.postalCodeInput = page.locator('[data-test="postal_code"]');
    this.houseNumberInput = page.locator('[data-test="house_number"]');
    this.streetInput = page.locator('[data-test="street"]');
    this.cityInput = page.locator('[data-test="city"]');
    this.stateInput = page.locator('[data-test="state"]');
    this.proceedToCheckout3Button = page.locator('[data-test="proceed-3"]');
    this.paymentMethodSelect = page.locator('[data-test="payment-method"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.paymentSuccessMessage = page.locator('[data-test="payment-success-message"]');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async openCart(): Promise<void> {
    await this.navCart.click();
    await this.page.waitForURL(/\/checkout/);
  }

  async fillBillingAddressIfMissing(address: BillingAddress): Promise<void> {
    if (!(await this.countrySelect.inputValue())) {
      await this.countrySelect.selectOption({ label: address.country });
    }
    if (!(await this.postalCodeInput.inputValue())) {
      await this.postalCodeInput.fill(address.postalCode);
    }
    if (!(await this.houseNumberInput.inputValue())) {
      await this.houseNumberInput.fill(address.houseNumber);
    }
    if (!(await this.streetInput.inputValue())) {
      await this.streetInput.fill(address.street);
    }
    if (!(await this.cityInput.inputValue())) {
      await this.cityInput.fill(address.city);
    }
    if (!(await this.stateInput.inputValue())) {
      await this.stateInput.fill(address.state);
    }
  }

  async completeCashOnDeliveryPayment(): Promise<void> {
    await this.paymentMethodSelect.selectOption('cash-on-delivery');
    // Step 4 uses the same [data-test="finish"] button first to check payment, then to confirm the order
    await this.finishButton.click();
    await this.paymentSuccessMessage.waitFor({ state: 'visible' });
    await this.finishButton.click();
  }
}
