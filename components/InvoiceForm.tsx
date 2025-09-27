import React, { useState, useEffect, useContext, useMemo } from 'react';
// FIX: Switched to a default import for `jspdf` to resolve module augmentation issues.
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { AppContext } from '../App';
import { Invoice, InvoiceItem, Customer, Product, PaymentType } from '../types';

// Helper to define autoTable typings for jsPDF
// FIX: Correctly augmented the 'jspdf' module to include types for the 'jspdf-autotable' plugin.
declare module 'jspdf' {
    interface jsPDF {
        autoTable: (options: any) => jsPDF;
        lastAutoTable: {
            finalY?: number;
        };
    }
}

const InvoiceForm: React.FC = () => {
    const context = useContext(AppContext);
    const { products, customers, invoices, setInvoices } = context!;

    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
    const [customer, setCustomer] = useState<Customer>({ id: '', name: '', phone: '' });
    const [items, setItems] = useState<InvoiceItem[]>([]);
    const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.Cash);
    const [amountReceived, setAmountReceived] = useState(0);

    useEffect(() => {
        const lastInvNum = invoices.length > 0 ? parseInt(invoices[invoices.length - 1].invoiceNumber.split('-')[1]) : 0;
        setInvoiceNumber(`INV-${(lastInvNum + 1).toString().padStart(3, '0')}`);
    }, [invoices]);

    const handleCustomerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const custId = e.target.value;
        setSelectedCustomerId(custId);
        const selected = customers.find(c => c.id === custId);
        if (selected) {
            setCustomer(selected);
        } else {
            setCustomer({ id: '', name: '', phone: '' });
        }
    };
    
    const handleAddNewItem = () => {
        if (products.length === 0) return;
        const firstProduct = products[0];
        const newItem: InvoiceItem = {
            productId: firstProduct.id,
            name: firstProduct.name,
            qty: 1,
            unit: firstProduct.unit,
            price: firstProduct.price,
            discount: 0,
            tax: firstProduct.tax,
            total: firstProduct.price + (firstProduct.price * firstProduct.tax / 100)
        };
        setItems([...items, newItem]);
    };

    const handleItemChange = <T,>(index: number, field: keyof InvoiceItem, value: T) => {
        const updatedItems = [...items];
        const item = { ...updatedItems[index], [field]: value };

        if (field === 'productId') {
            const product = products.find(p => p.id === value);
            if (product) {
                item.name = product.name;
                item.unit = product.unit;
                item.price = product.price;
                item.tax = product.tax;
            }
        }
        
        const priceAfterDiscount = item.price * (1 - item.discount / 100);
        item.total = item.qty * (priceAfterDiscount + (priceAfterDiscount * item.tax / 100));

        updatedItems[index] = item;
        setItems(updatedItems);
    };

    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const calculations = useMemo(() => {
        const subTotal = items.reduce((acc, item) => acc + item.qty * item.price, 0);
        const totalDiscount = items.reduce((acc, item) => acc + (item.qty * item.price * item.discount / 100), 0);
        const totalTax = items.reduce((acc, item) => {
            const priceAfterDiscount = item.price * (1 - item.discount / 100);
            return acc + (item.qty * priceAfterDiscount * item.tax / 100);
        }, 0);
        const grandTotal = subTotal - totalDiscount + totalTax;
        const balance = grandTotal - amountReceived;
        return { subTotal, totalDiscount, totalTax, grandTotal, balance };
    }, [items, amountReceived]);
    
    const resetForm = () => {
        setDate(new Date().toISOString().split('T')[0]);
        setSelectedCustomerId('');
        setCustomer({ id: '', name: '', phone: '' });
        setItems([]);
        setPaymentType(PaymentType.Cash);
        setAmountReceived(0);
        const lastInvNum = invoices.length > 0 ? parseInt(invoices[invoices.length - 1].invoiceNumber.split('-')[1]) : 0;
        setInvoiceNumber(`INV-${(lastInvNum + 1).toString().padStart(3, '0')}`);
    }

    const handleSaveInvoice = () => {
        if (!customer.name || !customer.phone || items.length === 0) {
            alert('Please fill customer details and add at least one item.');
            return;
        }

        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber,
            date,
            customer,
            items,
            ...calculations,
            amountReceived,
            paymentType,
        };
        setInvoices([...invoices, newInvoice]);
        alert('Invoice saved successfully!');
        resetForm();
    };
    
    const generatePDF = () => {
        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();

        // --- HEADER ---
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.text("Gemini Billing Pro", 15, 20);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text("123 AI Avenue, Tech City, 54321", 15, 27);
        doc.text("contact@geminibilling.pro", 15, 32);

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text("INVOICE", pageWidth - 15, 25, { align: 'right' });

        doc.setLineWidth(0.5);
        doc.line(15, 40, pageWidth - 15, 40);

        // --- INVOICE INFO ---
        let currentY = 50;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(`Invoice #: ${invoiceNumber}`, 15, currentY);
        doc.text(`Date: ${date}`, pageWidth - 15, currentY, { align: 'right' });
        currentY += 10;

        doc.setFont('helvetica', 'bold');
        doc.text("BILL TO:", 15, currentY);
        doc.setFont('helvetica', 'normal');
        doc.text(customer.name, 15, currentY + 7);
        doc.text(`Phone: ${customer.phone}`, 15, currentY + 14);

        // --- ITEMS TABLE ---
        doc.autoTable({
            startY: currentY + 25,
            head: [['Item', 'Qty', 'Unit', 'Price', 'Discount (%)', 'Tax (%)', 'Total']],
            body: items.map(item => [item.name, item.qty, item.unit, item.price.toFixed(2), item.discount.toFixed(2), item.tax.toFixed(2), item.total.toFixed(2)]),
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229] },
        });
    
        // --- SUMMARY ---
        // FIX: Removed `as any` cast by using the correctly augmented jspdf types.
        const finalY = doc.lastAutoTable.finalY || 100;
        doc.setFontSize(12);
        const summaryX = 130;
        let summaryY = finalY + 10;
        
        doc.text(`Subtotal:`, summaryX, summaryY);
        doc.text(`${calculations.subTotal.toFixed(2)}`, 195, summaryY, { align: 'right' });
        summaryY += 7;
    
        doc.text(`Discount:`, summaryX, summaryY);
        doc.text(`- ${calculations.totalDiscount.toFixed(2)}`, 195, summaryY, { align: 'right' });
        summaryY += 7;
    
        doc.text(`Tax:`, summaryX, summaryY);
        doc.text(`+ ${calculations.totalTax.toFixed(2)}`, 195, summaryY, { align: 'right' });
        summaryY += 7;
    
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`Grand Total:`, summaryX, summaryY);
        doc.text(`${calculations.grandTotal.toFixed(2)}`, 195, summaryY, { align: 'right' });
        summaryY += 10;
        doc.setFont('helvetica', 'normal');
        
        doc.setFontSize(12);
        doc.text(`Amount Received:`, summaryX, summaryY);
        doc.text(`${amountReceived.toFixed(2)}`, 195, summaryY, { align: 'right' });
        summaryY += 7;

        doc.setFont('helvetica', 'bold');
        doc.text(`Balance:`, summaryX, summaryY);
        doc.text(`${calculations.balance.toFixed(2)}`, 195, summaryY, { align: 'right' });

        // --- FOOTER ---
        const footerY = pageHeight - 20;
        doc.setLineWidth(0.5);
        doc.line(15, footerY, pageWidth - 15, footerY);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text("Thank you for your business!", pageWidth / 2, footerY + 10, { align: 'center' });

        doc.save(`Invoice-${invoiceNumber}.pdf`);
    };

    const sendWhatsApp = () => {
        if (!customer.phone) {
            alert("Please select a customer with a phone number.");
            return;
        }
    
        let message = `Hello ${customer.name},\n\nHere is your invoice ${invoiceNumber} dated ${date}.\n\n`;
        items.forEach(item => {
            message += `${item.name} - ${item.qty} ${item.unit} x ${item.price.toFixed(2)} = ${item.total.toFixed(2)}\n`;
        });
        message += `\nSubtotal: ${calculations.subTotal.toFixed(2)}`;
        message += `\nTotal Discount: ${calculations.totalDiscount.toFixed(2)}`;
        message += `\nTotal Tax: ${calculations.totalTax.toFixed(2)}`;
        message += `\n*Grand Total: ${calculations.grandTotal.toFixed(2)}*`;
        message += `\nAmount Received: ${amountReceived.toFixed(2)}`;
        message += `\nBalance: ${calculations.balance.toFixed(2)}`;
        message += `\n\nThank you for your business!`;
    
        const whatsappUrl = `https://wa.me/${customer.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="p-6 bg-card rounded-lg shadow-md">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary">Invoice #</label>
                        <input type="text" value={invoiceNumber} readOnly className="w-full p-2 mt-1 bg-gray-100 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary">Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 mt-1 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary">Customer</label>
                         <select value={selectedCustomerId} onChange={handleCustomerChange} className="w-full p-2 mt-1 border border-gray-300 rounded-md focus:ring-primary focus:border-primary">
                            <option value="">Select Customer</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-card rounded-lg shadow-md">
                <h3 className="mb-4 text-lg font-semibold text-text-primary">Items</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b">
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Product</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Qty</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Unit</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Price</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Discount (%)</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Tax (%)</th>
                                <th className="px-2 py-3 text-sm font-semibold text-left text-text-secondary">Total</th>
                                <th className="px-2 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => (
                                <tr key={index} className="border-b">
                                    <td className="p-2">
                                        <select value={item.productId} onChange={e => handleItemChange(index, 'productId', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="p-2"><input type="number" value={item.qty} min="1" onChange={e => handleItemChange(index, 'qty', parseFloat(e.target.value))} className="w-20 p-2 border border-gray-300 rounded-md" /></td>
                                    <td className="p-2">{item.unit}</td>
                                    <td className="p-2"><input type="number" value={item.price} onChange={e => handleItemChange(index, 'price', parseFloat(e.target.value))} className="w-24 p-2 border border-gray-300 rounded-md" /></td>
                                    <td className="p-2"><input type="number" value={item.discount} min="0" max="100" onChange={e => handleItemChange(index, 'discount', parseFloat(e.target.value))} className="w-20 p-2 border border-gray-300 rounded-md" /></td>
                                    <td className="p-2"><input type="number" value={item.tax} min="0" onChange={e => handleItemChange(index, 'tax', parseFloat(e.target.value))} className="w-20 p-2 border border-gray-300 rounded-md" /></td>
                                    <td className="p-2 font-semibold text-right">{item.total.toFixed(2)}</td>
                                    <td className="p-2 text-center"><button onClick={() => handleRemoveItem(index)} className="text-red-500 hover:text-red-700">&times;</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <button onClick={handleAddNewItem} className="px-4 py-2 mt-4 font-semibold text-white transition-colors rounded-md bg-secondary hover:bg-secondary/90">Add Item</button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                 <div className="p-6 bg-card rounded-lg shadow-md">
                    <h3 className="mb-4 text-lg font-semibold text-text-primary">Payment Details</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary">Payment Type</label>
                            <select value={paymentType} onChange={e => setPaymentType(e.target.value as PaymentType)} className="w-full p-2 mt-1 border border-gray-300 rounded-md">
                                {Object.values(PaymentType).map(pt => <option key={pt} value={pt}>{pt}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-text-secondary">Amount Received</label>
                            <input type="number" value={amountReceived} onChange={e => setAmountReceived(parseFloat(e.target.value) || 0)} className="w-full p-2 mt-1 border border-gray-300 rounded-md" />
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-3 text-lg bg-card rounded-lg shadow-md">
                    <div className="flex justify-between"><span>Subtotal:</span><span>{calculations.subTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm text-text-secondary"><span>Discount:</span><span>- {calculations.totalDiscount.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm text-text-secondary"><span>Tax:</span><span>+ {calculations.totalTax.toFixed(2)}</span></div>
                    <hr/>
                    <div className="flex justify-between font-bold text-primary"><span>Grand Total:</span><span>{calculations.grandTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Amount Received:</span><span>{amountReceived.toFixed(2)}</span></div>
                    <div className={`flex justify-between font-bold ${calculations.balance < 0 ? 'text-green-600' : 'text-red-600'}`}><span>Balance:</span><span>{calculations.balance.toFixed(2)}</span></div>
                </div>
            </div>
            
            <div className="flex flex-wrap justify-end gap-4 p-4 bg-card rounded-lg shadow-md">
                <button onClick={handleSaveInvoice} className="px-6 py-2 font-bold text-white transition-colors rounded-md bg-primary hover:bg-primary/90">Save Invoice</button>
                <button onClick={generatePDF} className="px-6 py-2 font-bold text-white transition-colors bg-gray-700 rounded-md hover:bg-gray-800">Generate PDF</button>
                <button onClick={sendWhatsApp} className="px-6 py-2 font-bold text-white transition-colors bg-green-500 rounded-md hover:bg-green-600">Send WhatsApp</button>
            </div>
        </div>
    );
};

export default InvoiceForm;