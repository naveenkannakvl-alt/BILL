
import React, { useContext } from 'react';
import { AppContext } from '../App';
import { UserRole, View } from '../types';

const NavLink: React.FC<{ viewName: View; currentView: View; setView: (view: View) => void; children: React.ReactNode }> = ({ viewName, currentView, setView, children }) => (
  <button
    onClick={() => setView(viewName)}
    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      currentView === viewName
        ? 'bg-primary/10 text-primary'
        : 'text-text-secondary hover:bg-gray-200 hover:text-text-primary'
    }`}
  >
    {children}
  </button>
);


const Header: React.FC = () => {
  const context = useContext(AppContext);
  if (!context || !context.user) return null;

  const { user, view, setView, logout } = context;

  return (
    <header className="sticky top-0 z-10 bg-card shadow-md">
      <div className="container px-4 mx-auto sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
             <svg className="w-8 h-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
             </svg>
            <h1 className="text-xl font-bold text-primary">Gemini Billing Pro</h1>
          </div>
          <nav className="hidden space-x-2 md:flex">
            <NavLink viewName="invoice" currentView={view} setView={setView}>Create Bill</NavLink>
            <NavLink viewName="customers" currentView={view} setView={setView}>Customers</NavLink>
            {user.role === UserRole.Admin && (
              <>
                <NavLink viewName="items" currentView={view} setView={setView}>Manage Items</NavLink>
                <NavLink viewName="reports" currentView={view} setView={setView}>Reports</NavLink>
              </>
            )}
          </nav>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-text-primary">{user.username}</p>
              <p className="text-xs text-text-secondary">{user.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-2 text-text-secondary transition-colors rounded-full hover:bg-gray-200 hover:text-red-600"
              title="Logout"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
