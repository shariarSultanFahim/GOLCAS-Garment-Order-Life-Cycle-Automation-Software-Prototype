import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Vendor, VendorSupply } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { SimpleModal } from '../components/SimpleModal';
import { PlusIcon, MagnifyingGlassIcon, TrashIcon } from '@heroicons/react/24/outline';

const VendorManager: React.FC = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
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
  });
  
  // New supply state for creation
  const [newSupplies, setNewSupplies] = useState<VendorSupply[]>([]);
  const [tempSupplyName, setTempSupplyName] = useState('');
  const [tempSupplyPrice, setTempSupplyPrice] = useState('');
  const [tempSupplyUnit, setTempSupplyUnit] = useState('meters');

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = () => {
    setLoading(true);
    MockDb.getVendors().then((data) => {
      setVendors(data);
      setLoading(false);
    });
  };

  const handleOpenModal = () => {
      setFormData({ name: '', contactPerson: '', phone: '', email: '' });
      setNewSupplies([]);
      setIsModalOpen(true);
  };

  const handleAddTempSupply = () => {
      if(!tempSupplyName || !tempSupplyPrice) return;
      setNewSupplies([
          ...newSupplies,
          {
              id: Math.random().toString(36).substr(2, 9),
              name: tempSupplyName,
              price: parseFloat(tempSupplyPrice),
              unit: tempSupplyUnit
          }
      ]);
      setTempSupplyName('');
      setTempSupplyPrice('');
  };

  const removeTempSupply = (id: string) => {
      setNewSupplies(newSupplies.filter(s => s.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await MockDb.addVendor({
        ...formData,
        supplies: newSupplies
    });
    
    setIsModalOpen(false);
    loadVendors();
  };

  // Filter items based on search query
  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.supplies.some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const TAG_COLORS = [
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-orange-100 text-orange-800 border-orange-200',
      'bg-teal-100 text-teal-800 border-teal-200',
      'bg-pink-100 text-pink-800 border-pink-200'
  ];

  const columns: Column<Vendor>[] = [
    { field: 'name', headerName: 'Company Name', width: '20%' },
    { field: 'contactPerson', headerName: 'Contact Person', width: '15%' },
    { field: 'phone', headerName: 'Phone', width: '15%' },
    { field: 'email', headerName: 'Email', width: '20%' },
    { 
        field: 'supplies', 
        headerName: 'Supplies', 
        width: '30%',
        renderCell: (row) => (
            <div className="flex flex-wrap gap-1">
                {row.supplies.slice(0, 3).map((s, i) => (
                    <span key={i} className={`px-2 py-0.5 text-xs rounded border ${TAG_COLORS[i % TAG_COLORS.length]}`}>
                        {s.name}
                    </span>
                ))}
                {row.supplies.length > 3 && <span className="text-xs text-gray-400">+{row.supplies.length - 3} more</span>}
            </div>
        )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">Vendor Directory</h2>
            <p className="text-sm text-gray-500 mt-1">Manage suppliers and their details.</p>
        </div>
        <div className="flex gap-3">
             <button
              onClick={handleOpenModal}
              className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition"
            >
              <PlusIcon className="h-4 w-4 mr-2" /> Add Vendor
            </button>
        </div>
      </div>

      <div className="relative rounded-md shadow-sm max-w-md">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
        </div>
        <input
          type="text"
          className="block w-full rounded-md border-gray-300 border py-2 pl-10 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-white text-gray-900"
          placeholder="Search vendors or supplies..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <TailwindDataGrid 
        rows={filteredVendors} 
        columns={columns} 
        loading={loading}
        onRowClick={(row) => navigate(`/vendors/${row.id}`)}
      />

      <SimpleModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Vendor"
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
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
              </div>

              <div className="border-t pt-4">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Add Supplies</label>
                  <div className="flex gap-2 mb-2">
                      <input 
                        type="text"
                        placeholder="Item Name"
                        className="flex-1 rounded-md border-gray-300 shadow-sm border p-2 text-sm bg-white text-gray-900"
                        value={tempSupplyName}
                        onChange={(e) => setTempSupplyName(e.target.value)}
                      />
                      <input 
                        type="number"
                        placeholder="Price"
                        className="w-20 rounded-md border-gray-300 shadow-sm border p-2 text-sm bg-white text-gray-900"
                        value={tempSupplyPrice}
                        onChange={(e) => setTempSupplyPrice(e.target.value)}
                      />
                      <select
                        className="w-24 rounded-md border-gray-300 shadow-sm border p-2 text-sm bg-white text-gray-900"
                        value={tempSupplyUnit}
                        onChange={(e) => setTempSupplyUnit(e.target.value)}
                      >
                          <option value="meters">meters</option>
                          <option value="yards">yards</option>
                          <option value="pieces">pieces</option>
                          <option value="kg">kg</option>
                      </select>
                      <button 
                        type="button" 
                        onClick={handleAddTempSupply}
                        className="bg-green-600 text-white p-2 rounded hover:bg-green-700"
                      >
                          <PlusIcon className="h-5 w-5" />
                      </button>
                  </div>
                  
                  {/* Supplies List */}
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                      {newSupplies.map(s => (
                          <div key={s.id} className="flex justify-between items-center bg-gray-50 p-2 rounded text-sm">
                              <span>{s.name}</span>
                              <div className="flex items-center gap-2">
                                  <span className="font-semibold text-green-700">${s.price}/{s.unit}</span>
                                  <button type="button" onClick={() => removeTempSupply(s.id)} className="text-red-500">
                                      <TrashIcon className="h-4 w-4" />
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3 border-t">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Vendor</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default VendorManager;