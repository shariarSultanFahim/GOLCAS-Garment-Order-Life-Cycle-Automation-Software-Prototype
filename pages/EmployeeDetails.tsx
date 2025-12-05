import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Employee, UserRole } from '../types';
import { SimpleModal } from '../components/SimpleModal';
import { Skeleton } from '../components/Skeleton';
import { ArrowLeftIcon, PencilSquareIcon, UserCircleIcon, IdentificationIcon, PhoneIcon, EnvelopeIcon, BriefcaseIcon } from '@heroicons/react/24/outline';

const EmployeeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
      name: '', role: UserRole.CUTTER, phone: '', email: '', status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });

  useEffect(() => {
    if (id) {
      loadEmployee();
    }
  }, [id]);

  const loadEmployee = () => {
    setLoading(true);
    MockDb.getEmployeeById(id!).then((data) => {
      setEmployee(data || null);
      if (data) {
          setEditForm({
              name: data.name,
              role: data.role,
              phone: data.phone,
              email: data.email,
              status: data.status
          });
      }
      setLoading(false);
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!employee) return;
      await MockDb.updateEmployee(employee.id, editForm);
      setIsEditOpen(false);
      loadEmployee();
  };

  if (loading) {
      return <div className="p-8"><Skeleton className="h-64 w-full" /></div>;
  }

  if (!employee) {
      return <div>Employee not found</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <button onClick={() => navigate('/employees')} className="flex items-center text-gray-500 hover:text-gray-900">
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Directory
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
              <div className="flex items-center">
                  <UserCircleIcon className="h-16 w-16 text-gray-300 mr-4" />
                  <div>
                      <h1 className="text-3xl font-bold">{employee.name}</h1>
                      <div className="flex items-center mt-2 space-x-3 text-sm text-gray-300">
                          <span className="flex items-center"><IdentificationIcon className="h-4 w-4 mr-1"/> {employee.id}</span>
                          <span>•</span>
                          <span className="flex items-center"><BriefcaseIcon className="h-4 w-4 mr-1"/> {employee.role}</span>
                      </div>
                  </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${employee.status === 'ACTIVE' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                      {employee.status}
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
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Contact Information</h3>
                  <div className="flex items-center text-gray-600">
                      <PhoneIcon className="h-5 w-5 mr-3 text-gray-400" />
                      <span>{employee.phone}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                      <EnvelopeIcon className="h-5 w-5 mr-3 text-gray-400" />
                      <span>{employee.email}</span>
                  </div>
              </div>

              <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Employment Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                          <span className="block text-gray-500">Joined Date</span>
                          <span className="font-medium text-gray-900">{new Date(employee.joinedDate).toLocaleDateString()}</span>
                      </div>
                      <div>
                          <span className="block text-gray-500">Department</span>
                          <span className="font-medium text-gray-900">Production</span>
                      </div>
                      {/* Placeholder stats */}
                      <div>
                          <span className="block text-gray-500">Total Styles Assigned</span>
                          <span className="font-medium text-gray-900">12</span>
                      </div>
                      <div>
                          <span className="block text-gray-500">Performance Rating</span>
                          <span className="font-medium text-green-600">4.8/5.0</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Edit Modal */}
      <SimpleModal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Edit Employee Profile"
      >
          <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editForm.role}
                    onChange={(e) => setEditForm({...editForm, role: e.target.value as UserRole})}
                  >
                      {Object.values(UserRole).map(role => (
                          <option key={role} value={role}>{role}</option>
                      ))}
                  </select>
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

export default EmployeeDetails;