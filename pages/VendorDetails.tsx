import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Vendor, VendorSupply } from '../types';
import { SimpleModal } from '../components/SimpleModal';
import { Skeleton } from '../components/Skeleton';
import { ArrowLeftIcon, PencilSquareIcon, PlusIcon, TrashIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const VendorDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit Vendor Info Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
      name: '', contactPerson: '', phone: '', email: ''
  });

  // Add Supply Modal
  const [isAddSupplyOpen, setIsAddSupplyOpen] = useState(false);
  const [newSupplyName, setNewSupplyName] = useState('');
  const [newSupplyPrice, setNewSupplyPrice] = useState('');
  const [newSupplyUnit, setNewSupplyUnit] = useState('meters');

  useEffect(() => {
      loadVendor();
  }, [id]);

  const loadVendor = () => {
      setLoading(true);
      MockDb.getVendorById(id!).then(v => {
          setVendor(v || null);
          if (v) {
              setEditForm({
                  name: v.name,
                  contactPerson: v.contactPerson,
                  phone: v.phone,
                  email: v.email
              });
          }
          setLoading(false);
      });
  };

  const handleUpdateInfo = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!vendor) return;
      await MockDb.updateVendor(vendor.id, editForm);
      setIsEditOpen(false);
      loadVendor();
  };

  const handleAddSupply = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!vendor) return;
      
      const newSupply: VendorSupply = {
          id: Math.random().toString(36).substr(2, 9),
          name: newSupplyName,
          price: parseFloat(newSupplyPrice),
          unit: newSupplyUnit
      };

      const updatedSupplies = [...vendor.supplies, newSupply];
      await MockDb.updateVendor(vendor.id, { supplies: updatedSupplies });
      
      setIsAddSupplyOpen(false);
      setNewSupplyName('');
      setNewSupplyPrice('');
      loadVendor();
  };

  const handleDeleteSupply = async (supplyId: string) => {
      if(!vendor) return;
      const updatedSupplies = vendor.supplies.filter(s => s.id !== supplyId);
      await MockDb.updateVendor(vendor.id, { supplies: updatedSupplies });
      loadVendor();
  };

  if (loading) {
      return (
          <div className="space-y-6">
              <Skeleton className="h-8 w-48" />
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="grid grid-cols-2 gap-4">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                  </div>
              </div>
          </div>
      );
  }

  if (!vendor) return <div>Vendor not found</div>;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/vendors')} className="flex items-center text-gray-500 hover:text-gray-900">
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Vendors
      </button>

      <div className="flex justify-between items-start bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{vendor.name}</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 text-sm text-gray-600">
                  <p><span className="font-semibold text-gray-800">Contact:</span> {vendor.contactPerson}</p>
                  <p><span className="font-semibold text-gray-800">Email:</span> {vendor.email}</p>
                  <p><span className="font-semibold text-gray-800">Phone:</span> {vendor.phone}</p>
                  <p><span className="font-semibold text-gray-800">ID:</span> {vendor.id}</p>
              </div>
          </div>
          <button 
            onClick={() => setIsEditOpen(true)}
            className="flex items-center text-blue-600 hover:text-blue-800 border px-3 py-1 rounded hover:bg-blue-50"
          >
              <PencilSquareIcon className="h-4 w-4 mr-1" /> Edit Info
          </button>
      </div>

      <div>
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Supply Catalog</h2>
              <button 
                onClick={() => setIsAddSupplyOpen(true)}
                className="bg-blue-600 text-white px-3 py-2 rounded flex items-center hover:bg-blue-700"
              >
                  <PlusIcon className="h-4 w-4 mr-1" /> Add Supply
              </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price / Unit</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Trend</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                      {vendor.supplies.length === 0 ? (
                          <tr><td colSpan={5} className="p-4 text-center text-gray-500">No supplies listed.</td></tr>
                      ) : (
                          vendor.supplies.map((supply) => (
                              <tr key={supply.id} className="hover:bg-gray-50">
                                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{supply.name}</td>
                                  <td className="px-6 py-4 text-sm text-gray-500">{supply.unit}</td>
                                  <td className="px-6 py-4 text-sm text-right text-green-700 font-semibold">${supply.price.toFixed(2)}</td>
                                  <td className="px-6 py-4 text-center">
                                      <div className="flex items-end justify-center h-8 gap-1">
                                          {/* Mock Bar Chart */}
                                          <div className="w-1.5 bg-gray-300 rounded-t" style={{ height: '40%' }} title="2 months ago"></div>
                                          <div className="w-1.5 bg-gray-300 rounded-t" style={{ height: '60%' }} title="1 month ago"></div>
                                          <div className="w-1.5 bg-blue-500 rounded-t" style={{ height: '75%' }} title="Current"></div>
                                      </div>
                                      <span className="text-[10px] text-gray-400">Price Trend</span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      <button onClick={() => handleDeleteSupply(supply.id)} className="text-red-500 hover:text-red-700">
                                          <TrashIcon className="h-5 w-5" />
                                      </button>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </div>

      {/* Edit Modal */}
      <SimpleModal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Edit Vendor Details"
      >
          <form onSubmit={handleUpdateInfo} className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900" 
                    value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} required />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                  <input type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900" 
                    value={editForm.contactPerson} onChange={e => setEditForm({...editForm, contactPerson: e.target.value})} required />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900" 
                    value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} required />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900" 
                    value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} required />
               </div>
               <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Update</button>
              </div>
          </form>
      </SimpleModal>

      {/* Add Supply Modal */}
      <SimpleModal
        isOpen={isAddSupplyOpen}
        onClose={() => setIsAddSupplyOpen(false)}
        title="Add New Supply Item"
      >
          <form onSubmit={handleAddSupply} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Item Name</label>
                  <input type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={newSupplyName} onChange={e => setNewSupplyName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700">Price</label>
                      <input type="number" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newSupplyPrice} onChange={e => setNewSupplyPrice(e.target.value)} required />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700">Unit</label>
                      <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newSupplyUnit} onChange={e => setNewSupplyUnit(e.target.value)}>
                          <option value="meters">meters</option>
                          <option value="yards">yards</option>
                          <option value="pieces">pieces</option>
                          <option value="kg">kg</option>
                          <option value="rolls">rolls</option>
                      </select>
                  </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsAddSupplyOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Add Supply</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default VendorDetails;