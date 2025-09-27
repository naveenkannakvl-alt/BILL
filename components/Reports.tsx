
import React, { useState, useMemo, useContext } from 'react';
import { AppContext } from '../App';
import { Invoice } from '../types';

type FilterType = 'all' | 'daily' | 'monthly' | 'yearly';

const Reports: React.FC = () => {
    const context = useContext(AppContext);
    const { invoices } = context!;

    const [filter, setFilter] = useState<FilterType>('all');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    const filteredInvoices = useMemo(() => {
        const now = new Date(selectedDate);
        switch (filter) {
            case 'daily':
                return invoices.filter(inv => {
                    const invDate = new Date(inv.date);
                    return invDate.toISOString().split('T')[0] === now.toISOString().split('T')[0];
                });
            case 'monthly':
                 return invoices.filter(inv => {
                    const invDate = new Date(inv.date);
                    return invDate.getFullYear() === now.getFullYear() && invDate.getMonth() === now.getMonth();
                });
            case 'yearly':
                return invoices.filter(inv => new Date(inv.date).getFullYear() === now.getFullYear());
            case 'all':
            default:
                return invoices;
        }
    }, [invoices, filter, selectedDate]);
    
    const summary = useMemo(() => {
        const totalSales = filteredInvoices.reduce((acc, inv) => acc + inv.grandTotal, 0);
        const totalInvoices = filteredInvoices.length;
        const totalItemsSold = filteredInvoices.reduce((acc, inv) => acc + inv.items.reduce((itemAcc, item) => itemAcc + item.qty, 0), 0);
        return { totalSales, totalInvoices, totalItemsSold };
    }, [filteredInvoices]);

    const exportToCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Invoice #,Date,Customer,Amount,Payment Type\n";
        filteredInvoices.forEach(inv => {
            csvContent += `${inv.invoiceNumber},${inv.date},"${inv.customer.name}",${inv.grandTotal.toFixed(2)},${inv.paymentType}\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `sales_report_${filter}_${selectedDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <h2 className="mb-6 text-2xl font-bold text-text-primary">Sales Reports</h2>
            
            <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-3">
                <div className="p-4 bg-card rounded-lg shadow-md">
                    <h3 className="text-sm font-medium text-text-secondary">Total Sales</h3>
                    <p className="text-2xl font-semibold text-primary">₹{summary.totalSales.toFixed(2)}</p>
                </div>
                 <div className="p-4 bg-card rounded-lg shadow-md">
                    <h3 className="text-sm font-medium text-text-secondary">Total Invoices</h3>
                    <p className="text-2xl font-semibold text-primary">{summary.totalInvoices}</p>
                </div>
                 <div className="p-4 bg-card rounded-lg shadow-md">
                    <h3 className="text-sm font-medium text-text-secondary">Items Sold</h3>
                    <p className="text-2xl font-semibold text-primary">{summary.totalItemsSold}</p>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between p-4 mb-6 space-y-4 bg-card rounded-lg shadow-md md:space-y-0">
                <div className="flex space-x-2">
                    {(['all', 'daily', 'monthly', 'yearly'] as FilterType[]).map(f => (
                        <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-sm font-medium rounded-md capitalize ${filter === f ? 'bg-primary text-white' : 'bg-gray-200 text-text-secondary'}`}>
                            {f}
                        </button>
                    ))}
                </div>
                {filter !== 'all' && (
                    <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="p-2 border border-gray-300 rounded-md"/>
                )}
                <button onClick={exportToCSV} className="px-4 py-2 font-semibold text-white transition-colors rounded-md bg-secondary hover:bg-secondary/90">Export to CSV</button>
            </div>

            <div className="overflow-hidden bg-card rounded-lg shadow-md">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Invoice #</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Date</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Customer</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Amount</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-text-secondary uppercase">Payment</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredInvoices.map(invoice => (
                            <tr key={invoice.id}>
                                <td className="px-6 py-4 whitespace-nowrap">{invoice.invoiceNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{invoice.date}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{invoice.customer.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{invoice.grandTotal.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{invoice.paymentType}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reports;
