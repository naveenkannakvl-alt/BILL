
import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { Product } from '../types';
import { generateDescription } from '../services/geminiService';

const ItemManagement: React.FC = () => {
  const context = useContext(AppContext);
  const { products, setProducts } = context!;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({ name: '', unit: '', price: 0, tax: 0, description: '' });
  const [isGenerating, setIsGenerating] = useState(false);

  const openModal = (product: Product | null) => {
    setEditingProduct(product);
    setFormData(product ? { ...product } : { name: '', unit: '', price: 0, tax: 0, description: '' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' || name === 'tax' ? parseFloat(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...editingProduct, ...formData } : p));
    } else {
      setProducts([...products, { id: `prod-${Date.now()}`, ...formData }]);
    }
    closeModal();
  };
  
  const handleDelete = (id: string) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
        setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.name) {
        alert("Please enter a product name first.");
        return;
    }
    setIsGenerating(true);
    try {
        const description = await generateDescription(formData.name);
        setFormData(prev => ({ ...prev, description }));
    } catch(error) {
        console.error("Failed to generate description:", error);
        alert("Could not generate description.");
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-text-primary">Manage Products</h2>
        <button onClick={() => openModal(null)} className="px-4 py-2 font-semibold text-white transition-colors rounded-md bg-primary hover:bg-primary/90">
          Add New Product
        </button>
      </div>

      <div className="overflow-hidden bg-card rounded-lg shadow-md">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Name</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Unit</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Price</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Tax (%)</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-text-secondary uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map(product => (
              <tr key={product.id}>
                <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{product.unit}</td>
                <td className="px-6 py-4 whitespace-nowrap">{product.price.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">{product.tax.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm font-medium text-right whitespace-nowrap">
                  <button onClick={() => openModal(product)} className="text-primary hover:text-primary/80">Edit</button>
                  <button onClick={() => handleDelete(product.id)} className="ml-4 text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-lg p-6 bg-card rounded-lg shadow-xl">
            <h3 className="mb-4 text-xl font-semibold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary">Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-text-secondary">Unit (e.g., kg, item)</label>
                  <input type="text" name="unit" value={formData.unit} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary">Price</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary">Tax (%)</label>
                  <input type="number" name="tax" value={formData.tax} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" required />
                </div>
              </div>
               <div>
                  <label className="block text-sm font-medium text-text-secondary">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md" rows={3}></textarea>
                   <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="inline-flex items-center px-3 py-1 mt-2 text-xs font-medium text-white transition-colors rounded-md bg-secondary hover:bg-secondary/90 disabled:bg-gray-400">
                    {isGenerating ? 'Generating...' : '✨ Suggest with AI'}
                   </button>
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

export default ItemManagement;
