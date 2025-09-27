
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { User, UserRole, View, Product, Customer, Invoice } from './types';
import Login from './components/Login';
import Header from './components/Header';
import InvoiceForm from './components/InvoiceForm';
import ItemManagement from './components/ItemManagement';
import Reports from './components/Reports';
import CustomerManagement from './components/CustomerManagement';
import useLocalStorage from './hooks/useLocalStorage';
import { initialProducts, initialCustomers, initialInvoices } from './constants';

export const AppContext = React.createContext<{
  user: User | null;
  setUser: (user: User | null) => void;
  view: View;
  setView: (view: View) => void;
  products: Product[];
  setProducts: (products: Product[]) => void;
  customers: Customer[];
  setCustomers: (customers: Customer[]) => void;
  invoices: Invoice[];
  setInvoices: (invoices: Invoice[]) => void;
  logout: () => void;
} | null>(null);


const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('invoice');

  const [products, setProducts] = useLocalStorage<Product[]>('products', initialProducts);
  const [customers, setCustomers] = useLocalStorage<Customer[]>('customers', initialCustomers);
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoices', initialInvoices);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const appContextValue = useMemo(() => ({
    user,
    setUser,
    view,
    setView,
    products,
    setProducts,
    customers,
    setCustomers,
    invoices,
    setInvoices,
    logout,
  }), [user, view, products, customers, invoices, setProducts, setCustomers, setInvoices, logout]);

  useEffect(() => {
    if (user) {
      setView('invoice');
    }
  }, [user]);

  const renderContent = () => {
    if (!user) {
      return <Login />;
    }
    switch (view) {
      case 'invoice':
        return <InvoiceForm />;
      case 'items':
        return user.role === UserRole.Admin ? <ItemManagement /> : <p className="text-center text-red-500">Access Denied</p>;
      case 'reports':
        return user.role === UserRole.Admin ? <Reports /> : <p className="text-center text-red-500">Access Denied</p>;
      case 'customers':
        return <CustomerManagement />;
      default:
        return <InvoiceForm />;
    }
  };

  return (
    <AppContext.Provider value={appContextValue}>
      <div className="min-h-screen bg-background text-text-primary">
        {user && <Header />}
        <main className="p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </AppContext.Provider>
  );
};

export default App;
