/**
 * Order Flow Test Data
 * Test data for e-commerce order flow scenarios
 */

export interface DeliveryAddress {
  fullName: string
  phone: string
  address: string
  city: string
  state: string
  postalCode: string
}

export interface OrderTestData {
  productQuantity: number
  deliveryAddress: DeliveryAddress
  paymentMethod: 'cash' | 'credit_card' | 'paypal'
}

export const DEFAULT_DELIVERY_ADDRESS: DeliveryAddress = {
  fullName: 'Test User',
  phone: '0905111222',
  address: '123 Test Street',
  city: 'Danang',
  state: 'Danang',
  postalCode: '55555',
}

export const ALTERNATIVE_DELIVERY_ADDRESS: DeliveryAddress = {
  fullName: 'Jane Smith',
  phone: '0905222333',
  address: '456 Commerce Ave',
  city: 'Danang',
  state: 'Danang',
  postalCode: '55555',
}

export const ORDER_TEST_SCENARIOS = {
  SINGLE_PRODUCT: {
    productQuantity: 1,
    deliveryAddress: DEFAULT_DELIVERY_ADDRESS,
    paymentMethod: 'cash' as const,
  },
  MULTIPLE_QUANTITY: {
    productQuantity: 3,
    deliveryAddress: DEFAULT_DELIVERY_ADDRESS,
    paymentMethod: 'cash' as const,
  },
  MULTIPLE_PRODUCTS: {
    productQuantity: 2,
    deliveryAddress: ALTERNATIVE_DELIVERY_ADDRESS,
    paymentMethod: 'cash' as const,
  },
} as const

export const PRODUCT_TEST_DATA = {
  DEFAULT_QUANTITY: 1,
  MAX_QUANTITY: 10,
  TEST_QUANTITY: 3,
} as const

export interface ProductTestItem {
  id: number
  name: string
  quantity: number
  price: number
}

export const TEST_PRODUCTS = {
  STORY_BOOK_COLLECTION: {
    id: 2,
    name: 'Story Book Collection',
    quantity: 5,
    price: 19.99,
  },
  EDUCATIONAL_TABLET: {
    id: 3,
    name: 'Educational Tablet',
    quantity: 3,
    price: 129.99,
  },
  SCIENCE_KIT: {
    id: 1,
    name: "Beginner's Science Kit",
    quantity: 1,
    price: 49.99,
  },
} as const satisfies Record<string, ProductTestItem>
