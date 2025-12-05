import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Employee, UserRole } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { SimpleModal } from '../components/SimpleModal';
import { PlusIcon, MagnifyingGlassIcon, UserCircleIcon } from '@heroicons/react/24/outline';

const EmployeeManager: React.FC = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
      name: '',
      role: UserRole.CUTTER,
      phone: '',
      email: '',
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = () => {
    setLoading(true);
    MockDb.getEmployees().then((data) => {
      setEmployees(data);
      setLoading(false);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await MockDb.addEmployee(formData);
    setIsModalOpen(false);
    setFormData({ name: '', role: UserRole.CUTTER, phone: '', email: '', status: 'ACTIVE' }); // Reset
    loadEmployees();
  };

  // Filter logic
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          emp.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'ALL' || emp.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const columns: Column<Employee>[] = [
    { 
        field: 'id', 
        headerName: 'ID', 
        width: '10%',
        renderCell: (row) => <span className="font-mono text-xs text-gray-500">{row.id}</span>
    },
    { 
        field: 'name', 
        headerName: 'Name', 
        width: '25%',
        renderCell: (row) => (
            <div className="flex items-center">
                <UserCircleIcon className="h-8 w-8 text-gray-300 mr-3" />
                <span className="font-medium text-gray-900">{row.name}</span>
            </div>
        )
    },
    { field: 'role', headerName: 'Role', width: '20%' },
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
    },
    { field: 'joinedDate', headerName: 'Joined', width: '15%' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">Employee Directory</h2>
            <p className="text-sm text-gray-500 mt-1">Manage production staff and cutting masters.</p>
        </div>
        <div className="flex gap-3">
             <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition"
            >
              <PlusIcon className="h-4 w-4 mr-2" /> Add Employee
            </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              className="block w-full rounded-md border-gray-300 border py-2 pl-10 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-gray-50 text-gray-900"
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
              <select 
                className="block w-full rounded-md border-gray-300 border py-2 pl-3 pr-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-gray-50 text-gray-900"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                  <option value="ALL">All Roles</option>
                  {Object.values(UserRole).map(role => (
                      <option key={role} value={role}>{role}</option>
                  ))}
              </select>
          </div>
      </div>

      <TailwindDataGrid 
        rows={filteredEmployees} 
        columns={columns} 
        loading={loading}
        onRowClick={(row) => navigate(`/employees/${row.id}`)}
      />

      {/* Add Employee Modal */}
      <SimpleModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Employee"
      >
          <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                  >
                      {Object.values(UserRole).map(role => (
                          <option key={role} value={role}>{role}</option>
                      ))}
                  </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default EmployeeManager;