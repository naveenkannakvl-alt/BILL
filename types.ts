
export enum UserRole {
  Admin = 'Admin',
  Staff = 'Staff',
}

export interface User {
  username: string;
  role: UserRole;
}

export type View = 'invoice' | 'items' | 'reports' | 'customers';

export interface Product {
  id: string;
  name: string;
  unit: string;
  price: number;
  tax: number; // as percentage
  description?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
}

export interface InvoiceItem {
  productId: string;
  name: string;
  qty: number;
  unit: string;
  price: number;
  discount: number; // as percentage
  tax: number; // as percentage
  total: number;
}

export enum PaymentType {
  Cash = 'Cash',
  Credit = 'Credit',
  UPI = 'UPI',
  Card = 'Card',
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customer: Customer;
  items: InvoiceItem[];
  subTotal: number;
  totalDiscount: number;
  totalTax: number;
  grandTotal: number;
  amountReceived: number;
  balance: number;
  paymentType: PaymentType;
}
