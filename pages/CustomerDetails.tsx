import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Customer, Batch } from '../types';
import { SimpleModal } from '../components/SimpleModal';
import { Skeleton } from '../components/Skeleton';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { StatusBadge } from '../components/StatusBadge';
import { ArrowLeftIcon, PencilSquareIcon, BuildingOffice2Icon, PhoneIcon, EnvelopeIcon, MapPinIcon, CalendarIcon, ClockIcon } from '@heroicons/react/24/outline';

const CustomerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
      name: '', contactPerson: '', phone: '', email: '', address: '', status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    const cust = await MockDb.getCustomerById(id!);
    const allBatches = await MockDb.getBatches();
    
    setCustomer(cust || null);
    if (cust) {
        setEditForm({
            name: cust.name,
            contactPerson: cust.contactPerson,
            phone: cust.phone,
            email: cust.email,
            address: cust.address,
            status: cust.status
        });
        // Filter orders by client name
        setOrders(allBatches.filter(b => b.clientName === cust.name));
    }
    setLoading(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!customer) return;
      await MockDb.updateCustomer(customer.id, editForm);
      setIsEditOpen(false);
      loadData();
  };

  const getDaysDiff = (targetDate: string) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diffTime = target.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  };

  const batchColumns: Column<Batch>[] = [
    { field: 'id', headerName: 'Order ID', width: '20%' },
    { 
        field: 'startDate', 
        headerName: 'Schedule', 
        width: '25%',
        renderCell: (row) => {
            const daysLeft = getDaysDiff(row.deliveryDate);
            if (row.status === 'COMPLETED') return <span className="text-gray-400 text-xs">Delivered</span>;
            return daysLeft > 0 
                ? <span className="text-purple-600 text-xs font-medium flex items-center"><ClockIcon className="h-3 w-3 mr-1"/> {daysLeft} days left</span>
                : <span className="text-red-600 text-xs font-bold">Overdue</span>;
        }
    },
    { field: 'totalStyles', headerName: 'Styles', align: 'center', width: '15%' },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: '20%',
      renderCell: (row) => <StatusBadge status={row.status} />
    },
    { field: 'date', headerName: 'Order Date', width: '20%' }
  ];

  if (loading) {
      return (
        <div className="space-y-6">
            <Skeleton className="h-8 w-48" />
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <Skeleton className="h-32 w-full" />
            </div>
             <Skeleton className="h-64 w-full" />
        </div>
      );
  }

  if (!customer) {
      return <div>Customer not found</div>;
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/customers')} className="flex items-center text-gray-500 hover:text-gray-900">
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Directory
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-slate-800 p-6 flex justify-between items-center text-white">
              <div className="flex items-center">
                  <div className="h-16 w-16 bg-slate-700 rounded-lg flex items-center justify-center mr-4">
                    <BuildingOffice2Icon className="h-10 w-10 text-gray-400" />
                  </div>
                  <div>
                      <h1 className="text-3xl font-bold">{customer.name}</h1>
                      <div className="flex items-center mt-2 space-x-3 text-sm text-gray-300">
                          <span className="font-mono bg-slate-700 px-2 rounded text-xs py-0.5">{customer.id}</span>
                          <span>•</span>
                          <span>Active since {new Date(customer.joinedDate).getFullYear()}</span>
                      </div>
                  </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${customer.status === 'ACTIVE' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                      {customer.status}
                  </span>
                  <button 
                    onClick={() => setIsEditOpen(true)}
                    className="flex items-center text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition"
                  >
                      <PencilSquareIcon className="h-4 w-4 mr-2" /> Edit Profile
                  </button>
              </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Contact Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center text-gray-700">
                        <span className="font-semibold w-32">Contact Person:</span>
                        <span>{customer.contactPerson}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                        <PhoneIcon className="h-5 w-5 mr-3 text-gray-400" />
                        <span>{customer.phone}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                        <EnvelopeIcon className="h-5 w-5 mr-3 text-gray-400" />
                        <span className="text-blue-600">{customer.email}</span>
                    </div>
                    <div className="flex items-start text-gray-700">
                        <MapPinIcon className="h-5 w-5 mr-3 text-gray-400 mt-0.5" />
                        <span className="max-w-xs">{customer.address}</span>
                    </div>
                  </div>
              </div>

              <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Account Overview</h3>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-3 rounded border border-gray-100">
                          <span className="block text-gray-500 text-xs uppercase font-bold">Total Orders</span>
                          <span className="text-2xl font-bold text-gray-900">{orders.length}</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded border border-gray-100">
                          <span className="block text-gray-500 text-xs uppercase font-bold">Active Orders</span>
                          <span className="text-2xl font-bold text-blue-600">
                              {orders.filter(o => o.status !== 'COMPLETED').length}
                          </span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded border border-gray-100">
                          <span className="block text-gray-500 text-xs uppercase font-bold">Completed</span>
                          <span className="text-2xl font-bold text-green-600">
                              {orders.filter(o => o.status === 'COMPLETED').length}
                          </span>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Order History</h2>
          <TailwindDataGrid 
            rows={orders} 
            columns={batchColumns} 
            onRowClick={(row) => navigate(`/batches/${row.id}`)}
          />
      </div>

      {/* Edit Modal */}
      <SimpleModal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Edit Customer Profile"
      >
          <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.contactPerson}
                    onChange={(e) => setEditForm({...editForm, contactPerson: e.target.value})}
                  />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input 
                        type="text" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input 
                    type="email" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <textarea 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    rows={2}
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.status}
                    onChange={(e) => setEditForm({...editForm, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
                  >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                  </select>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3 border-t">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Changes</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default CustomerDetails;