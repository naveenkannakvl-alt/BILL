
import { Product, Customer, Invoice, PaymentType } from './types';

export const initialProducts: Product[] = [
  { id: 'prod-1', name: 'Organic Apples', unit: 'kg', price: 150, tax: 5, description: 'Fresh, crisp organic apples from the orchard.' },
  { id: 'prod-2', name: 'Whole Wheat Bread', unit: 'loaf', price: 50, tax: 5, description: 'Healthy and delicious whole wheat bread.' },
  { id: 'prod-3', name: 'Fresh Milk', unit: 'litre', price: 60, tax: 0, description: 'Pasteurized full-cream milk.' },
  { id: 'prod-4', name: 'Free-Range Eggs', unit: 'dozen', price: 120, tax: 0, description: 'Farm-fresh free-range brown eggs.' },
  { id: 'prod-5', name: 'Basmati Rice', unit: 'kg', price: 200, tax: 5, description: 'Premium quality long-grain Basmati rice.' },
];

export const initialCustomers: Customer[] = [
  { id: 'cust-1', name: 'John Doe', phone: '9876543210', address: '123 Main St, Anytown' },
  { id: 'cust-2', name: 'Jane Smith', phone: '8765432109', address: '456 Oak Ave, Othertown' },
];

export const initialInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-001',
    date: '2023-10-26',
    customer: initialCustomers[0],
    items: [
      { productId: 'prod-1', name: 'Organic Apples', qty: 2, unit: 'kg', price: 150, discount: 0, tax: 5, total: 315 },
      { productId: 'prod-2', name: 'Whole Wheat Bread', qty: 1, unit: 'loaf', price: 50, discount: 0, tax: 5, total: 52.5 },
    ],
    subTotal: 350,
    totalDiscount: 0,
    totalTax: 17.5,
    grandTotal: 367.5,
    amountReceived: 400,
    balance: -32.5,
    paymentType: PaymentType.Cash,
  },
];
