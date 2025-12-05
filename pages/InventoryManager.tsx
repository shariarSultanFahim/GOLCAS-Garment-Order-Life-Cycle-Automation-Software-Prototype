import React, { useEffect, useState } from 'react';
import { MockDb } from '../services/mockDb';
import { InventoryItem, InventoryCategory } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { SimpleModal } from '../components/SimpleModal';
import { PlusIcon, PencilSquareIcon, MagnifyingGlassIcon, ExclamationTriangleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface InventoryManagerProps {
  category: InventoryCategory;
  title: string;
}

const UNITS = [
  'meters',
  'yards',
  'pieces',
  'gross',
  'rolls',
  'kg',
  'cones',
  'sheets',
  'packets'
];

const InventoryManager: React.FC<InventoryManagerProps> = ({ category, title }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Form State
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemUnit, setNewItemUnit] = useState(UNITS[0]);
  const [newItemQuantity, setNewItemQuantity] = useState(0);
  const [editQuantity, setEditQuantity] = useState(0);

  useEffect(() => {
    loadInventory();
  }, [category]);

  const loadInventory = () => {
    setLoading(true);
    MockDb.getInventory(category).then((data) => {
      setItems(data);
      setLoading(false);
    });
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemUnit) return;

    await MockDb.addInventoryItem({
        name: newItemName,
        category,
        quantity: newItemQuantity,
        unit: newItemUnit
    });
    
    // Reset and close
    setNewItemName('');
    setNewItemUnit(UNITS[0]);
    setNewItemQuantity(0);
    setIsAddModalOpen(false);
    loadInventory();
  };

  const openEditModal = (item: InventoryItem) => {
      setSelectedItem(item);
      setEditQuantity(item.quantity);
      setIsEditModalOpen(true);
  };

  const handleUpdateQuantity = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedItem) return;

      await MockDb.updateInventoryItem(selectedItem.id, { quantity: editQuantity });
      setIsEditModalOpen(false);
      setSelectedItem(null);
      loadInventory();
  };

  // Filter items based on search query
  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns: Column<InventoryItem>[] = [
    { field: 'id', headerName: 'ID', width: '15%' },
    { field: 'name', headerName: 'Type Name', width: '35%' },
    { field: 'unit', headerName: 'Unit', width: '15%' },
    { 
        field: 'quantity', 
        headerName: 'Available Qty', 
        width: '20%',
        align: 'right',
        renderCell: (row) => {
            const isLow = row.quantity < 100;
            const isCritical = row.quantity < 50;
            
            return (
                <div className={`flex items-center justify-end gap-2 h-full ${isCritical ? 'ring-2 ring-red-500 rounded px-2' : ''}`}>
                    {isLow && (
                        <div className={`flex items-center text-xs px-2 py-0.5 rounded border ${isCritical ? 'bg-red-600 text-white border-red-700' : 'bg-red-50 text-red-600 border-red-100'}`} title="Stock Warning">
                            {isCritical ? <ExclamationCircleIcon className="h-3 w-3 mr-1" /> : <ExclamationTriangleIcon className="h-3 w-3 mr-1" />}
                            {isCritical ? 'CRITICAL' : 'Low Stock'}
                        </div>
                    )}
                    <span className={`font-semibold ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                        {row.quantity.toLocaleString()}
                    </span>
                </div>
            );
        }
    },
    {
        field: 'actions',
        headerName: 'Actions',
        width: '15%',
        align: 'center',
        renderCell: (row) => (
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(row);
                }}
                className="text-blue-600 hover:text-blue-900 flex items-center justify-center w-full"
            >
                <PencilSquareIcon className="h-5 w-5 mr-1" /> Edit Qty
            </button>
        )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">{title} Inventory</h2>
            <p className="text-sm text-gray-500 mt-1">Manage stock for {title.toLowerCase()} types.</p>
        </div>
        <div className="flex gap-3">
             <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 active:bg-blue-900 focus:outline-none focus:border-blue-900 focus:ring ring-blue-300 disabled:opacity-25 transition"
            >
              <PlusIcon className="h-4 w-4 mr-2" /> Create New {title}
            </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative rounded-md shadow-sm max-w-md">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
        </div>
        <input
          type="text"
          className="block w-full rounded-md border-gray-300 border py-2 pl-10 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-white text-gray-900"
          placeholder="Search by name or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <TailwindDataGrid 
        rows={filteredItems} 
        columns={columns} 
        loading={loading}
      />

      {/* Add Item Modal */}
      <SimpleModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title={`Add New ${title} Type`}
      >
          <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Name / Description</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="e.g. Silk Chiffon, YKK Zipper"
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Unit of Measure</label>
                    <select
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newItemUnit}
                        onChange={(e) => setNewItemUnit(e.target.value)}
                    >
                        {UNITS.map(u => (
                            <option key={u} value={u}>{u}</option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Initial Quantity</label>
                    <input 
                        type="number" 
                        required
                        min="0"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={newItemQuantity}
                        onChange={(e) => setNewItemQuantity(parseInt(e.target.value))}
                    />
                  </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create</button>
              </div>
          </form>
      </SimpleModal>

      {/* Edit Quantity Modal */}
      <SimpleModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        title={`Edit Quantity: ${selectedItem?.name}`}
      >
          <form onSubmit={handleUpdateQuantity} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Current Quantity</label>
                  <div className="mt-1 p-2 bg-gray-100 rounded text-gray-700">{selectedItem?.quantity} {selectedItem?.unit}</div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">New Quantity</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500 text-lg bg-white text-gray-900"
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(parseInt(e.target.value))}
                  />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Changes</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default InventoryManager;