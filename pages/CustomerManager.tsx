import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Customer } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { SimpleModal } from '../components/SimpleModal';
import { PlusIcon, MagnifyingGlassIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';

const CustomerManager: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = () => {
    setLoading(true);
    MockDb.getCustomers().then((data) => {
      setCustomers(data);
      setLoading(false);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await MockDb.addCustomer(formData);
    setIsModalOpen(false);
    setFormData({ name: '', contactPerson: '', phone: '', email: '', address: '', status: 'ACTIVE' }); // Reset
    loadCustomers();
  };

  // Filter logic
  const filteredCustomers = customers.filter(cust => {
    return cust.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           cust.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
           cust.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const columns: Column<Customer>[] = [
    { 
        field: 'id', 
        headerName: 'Client ID', 
        width: '10%',
        renderCell: (row) => <span className="font-mono text-xs text-gray-500">{row.id}</span>
    },
    { 
        field: 'name', 
        headerName: 'Company Name', 
        width: '25%',
        renderCell: (row) => (
            <div className="flex items-center">
                <BuildingOffice2Icon className="h-6 w-6 text-gray-400 mr-2" />
                <span className="font-medium text-gray-900">{row.name}</span>
            </div>
        )
    },
    { field: 'contactPerson', headerName: 'Contact', width: '20%' },
    { field: 'email', headerName: 'Email', width: '20%' },
    { field: 'phone', headerName: 'Phone', width: '15%' },
    { 
        field: 'status', 
        headerName: 'Status', 
        width: '10%',
        align: 'center',
        renderCell: (row) => (
            <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
                row.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
                {row.status}
            </span>
        )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">Customer Directory</h2>
            <p className="text-sm text-gray-500 mt-1">Manage client profiles and view order histories.</p>
        </div>
        <div className="flex gap-3">
             <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition"
            >
              <PlusIcon className="h-4 w-4 mr-2" /> Add Customer
            </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="relative max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              className="block w-full rounded-md border-gray-300 border py-2 pl-10 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-gray-50 text-gray-900"
              placeholder="Search by company, name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
      </div>

      <TailwindDataGrid 
        rows={filteredCustomers} 
        columns={columns} 
        loading={loading}
        onRowClick={(row) => navigate(`/customers/${row.id}`)}
      />

      {/* Add Customer Modal */}
      <SimpleModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Customer"
      >
          <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                    <input 
                        type="text" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={formData.contactPerson}
                        onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input 
                        type="text" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input 
                    type="email" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <textarea 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
                  >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                  </select>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3 border-t">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Register</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default CustomerManager;