
import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { Customer } from '../types';

const CustomerManagement: React.FC = () => {
    const context = useContext(AppContext);
    const { customers, setCustomers } = context!;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [formData, setFormData] = useState<Omit<Customer, 'id'>>({ name: '', phone: '', address: '' });

    const openModal = (customer: Customer | null) => {
        setEditingCustomer(customer);
        setFormData(customer ? { ...customer } : { name: '', phone: '', address: '' });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCustomer(null);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingCustomer) {
            setCustomers(customers.map(c => c.id === editingCustomer.id ? { ...editingCustomer, ...formData } : c));
        } else {
            setCustomers([...customers, { id: `cust-${Date.now()}`, ...formData }]);
        }
        closeModal();
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            setCustomers(customers.filter(c => c.id !== id));
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-text-primary">Manage Customers</h2>
                <button onClick={() => openModal(null)} className="px-4 py-2 font-semibold text-white transition-colors rounded-md bg-primary hover:bg-primary/90">
                    Add New Customer
                </button>
            </div>

            <div className="overflow-hidden bg-card rounded-lg shadow-md">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Name</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Phone</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Address</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-text-secondary uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {customers.map(customer => (
                            <tr key={customer.id}>
                                <td className="px-6 py-4 whitespace-nowrap">{customer.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{customer.phone}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{customer.address}</td>
                                <td className="px-6 py-4 text-sm font-medium text-right whitespace-nowrap">
                                    <button onClick={() => openModal(customer)} className="text-primary hover:text-primary/80">Edit</button>
                                    <button onClick={() => handleDelete(customer.id)} className="ml-4 text-red-600 hover:text-red-800">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="w-full max-w-lg p-6 bg-card rounded-lg shadow-xl">
                        <h3 className="mb-4 text-xl font-semibold">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary">Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary">Phone</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary">Address</label>
                                <textarea name="address" value={formData.address} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" rows={3}></textarea>
                            </div>
                            <div className="flex justify-end space-x-4">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                                <button type="submit" className="px-4 py-2 font-semibold text-white rounded-md bg-primary hover:bg-primary/90">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerManagement;
