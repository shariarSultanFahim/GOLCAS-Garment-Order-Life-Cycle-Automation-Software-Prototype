import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Batch, Customer } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { StatusBadge } from '../components/StatusBadge';
import { SimpleModal } from '../components/SimpleModal';
import { ClockIcon, CalendarIcon, PlusIcon } from '@heroicons/react/24/outline';

const BatchList: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // New Batch Form State
  const [newClient, setNewClient] = useState('');
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  
  const [newStartDate, setNewStartDate] = useState('');
  const [newDeliveryDate, setNewDeliveryDate] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadBatches();
    loadCustomers();
  }, []);

  const loadBatches = () => {
    setLoading(true);
    MockDb.getBatches().then((data) => {
        setBatches(data);
        setLoading(false);
    });
  };

  const loadCustomers = () => {
      MockDb.getCustomers().then(setCustomers);
  };

  const filteredBatches = batches.filter(b => {
    if (filter === 'ALL') return true;
    return b.status === filter;
  });

  const getDaysDiff = (targetDate: string) => {
      const now = new Date();
      const target = new Date(targetDate);
      const diffTime = target.getTime() - now.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
      e.preventDefault();
      await MockDb.addBatch({
          clientName: newClient,
          startDate: newStartDate,
          deliveryDate: newDeliveryDate
      });
      setIsCreateModalOpen(false);
      setNewClient('');
      setNewStartDate('');
      setNewDeliveryDate('');
      loadBatches();
  };

  // Filter customers for dropdown
  const filteredCustomers = customers.filter(c => 
      c.name.toLowerCase().includes(newClient.toLowerCase())
  );

  const columns: Column<Batch>[] = [
    { field: 'id', headerName: 'Order ID', width: '15%' },
    { field: 'clientName', headerName: 'Client', width: '25%' },
    { 
        field: 'startDate', 
        headerName: 'Schedule', 
        width: '20%',
        renderCell: (row) => {
            const daysToStart = getDaysDiff(row.startDate);
            const daysLeft = getDaysDiff(row.deliveryDate);
            
            if (row.status === 'COMPLETED') return <span className="text-gray-400 text-xs">Delivered</span>;

            if (row.status === 'PENDING') {
                 return daysToStart > 0 
                    ? <span className="text-blue-600 text-xs font-medium flex items-center"><CalendarIcon className="h-3 w-3 mr-1"/> Start in {daysToStart} days</span> 
                    : <span className="text-orange-600 text-xs font-medium">Overdue Start</span>;
            } else {
                 return daysLeft > 0 
                    ? <span className="text-purple-600 text-xs font-medium flex items-center"><ClockIcon className="h-3 w-3 mr-1"/> {daysLeft} days left</span>
                    : <span className="text-red-600 text-xs font-bold">Overdue</span>;
            }
        }
    },
    { field: 'totalStyles', headerName: 'Styles', align: 'center', width: '10%' },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: '20%',
      renderCell: (row) => <StatusBadge status={row.status} />
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Batch Orders</h2>
        
        <div className="flex gap-4">
            {/* Filter Controls */}
            <div className="flex bg-white rounded-md shadow-sm">
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
                <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 text-sm font-medium first:rounded-l-md last:rounded-r-md border border-gray-200 ${
                    filter === status 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                >
                {status.replace('_', ' ')}
                </button>
            ))}
            </div>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition"
            >
              <PlusIcon className="h-4 w-4 mr-2" /> New Batch
            </button>
        </div>
      </div>

      <TailwindDataGrid 
        rows={filteredBatches} 
        columns={columns} 
        onRowClick={(row) => navigate(`/batches/${row.id}`)}
        loading={loading}
      />

      <SimpleModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        title="Create New Batch Order"
      >
          <form onSubmit={handleCreateBatch} className="space-y-4">
              <div className="relative">
                  <label className="block text-sm font-medium text-gray-700">Client Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={newClient}
                    onChange={(e) => {
                        setNewClient(e.target.value);
                        setIsClientDropdownOpen(true);
                    }}
                    onFocus={() => setIsClientDropdownOpen(true)}
                    onBlur={() => setTimeout(() => setIsClientDropdownOpen(false), 200)}
                    placeholder="Search or select client"
                    autoComplete="off"
                  />
                  
                  {/* Dropdown List */}
                  {isClientDropdownOpen && (filteredCustomers.length > 0 || newClient) && (
                      <ul className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-40 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                          {filteredCustomers.length === 0 && (
                               <li className="text-gray-500 cursor-default select-none relative py-2 pl-3 pr-9 italic">No matching clients found</li>
                          )}
                          {filteredCustomers.map((customer) => (
                              <li
                                  key={customer.id}
                                  className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-600 hover:text-white text-gray-900 border-b border-gray-100 last:border-0"
                                  onMouseDown={(e) => {
                                      e.preventDefault(); // Prevent input blur so click registers
                                      setNewClient(customer.name);
                                      setIsClientDropdownOpen(false);
                                  }}
                              >
                                  <div className="flex justify-between items-center">
                                      <span className="block truncate font-medium">{customer.name}</span>
                                      <span className="text-xs opacity-70 bg-gray-100 text-gray-600 px-1 rounded">{customer.id}</span>
                                  </div>
                              </li>
                          ))}
                      </ul>
                  )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Production Start Date</label>
                    <input 
                        type="date" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newStartDate}
                        onChange={(e) => setNewStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Delivery Due Date</label>
                    <input 
                        type="date" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newDeliveryDate}
                        onChange={(e) => setNewDeliveryDate(e.target.value)}
                    />
                  </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create Order</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default BatchList;