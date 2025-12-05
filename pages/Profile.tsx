import React from 'react';
import { ArrowLeftIcon, UserCircleIcon, EnvelopeIcon, PhoneIcon, BriefcaseIcon, IdentificationIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const Profile: React.FC = () => {
  const navigate = useNavigate();

  // Dummy Logged In User Data
  const user = {
    name: "System Admin",
    role: "General Manager",
    email: "admin@golcas.com",
    phone: "+1 (555) 000-8888",
    id: "ADM-001",
    joinedDate: "2023-01-01",
    department: "Management",
    status: "ACTIVE"
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <button onClick={() => navigate('/')} className="flex items-center text-gray-500 hover:text-gray-900">
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Portal
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 text-white">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="h-24 w-24 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/20">
              <UserCircleIcon className="h-16 w-16 text-white" />
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2 text-slate-300 text-sm">
                <span className="flex items-center"><BriefcaseIcon className="h-4 w-4 mr-1"/> {user.role}</span>
                <span className="flex items-center"><IdentificationIcon className="h-4 w-4 mr-1"/> {user.id}</span>
                <span className="px-2 py-0.5 rounded-full bg-green-500/20 text-green-300 text-xs font-bold border border-green-500/30">
                   {user.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
                    <div className="flex items-center text-gray-700 font-medium">
                        <EnvelopeIcon className="h-5 w-5 mr-3 text-gray-400" />
                        {user.email}
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Phone Number</label>
                    <div className="flex items-center text-gray-700 font-medium">
                        <PhoneIcon className="h-5 w-5 mr-3 text-gray-400" />
                        {user.phone}
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Department</label>
                    <div className="text-gray-700 font-medium pl-8">
                        {user.department}
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date Joined</label>
                    <div className="text-gray-700 font-medium pl-8">
                        {new Date(user.joinedDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
                    </div>
                </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">System Permissions</h3>
                <div className="flex flex-wrap gap-2">
                    {['User Management', 'Inventory Control', 'Production Workflow', 'Financial Reports', 'System Settings'].map(perm => (
                        <span key={perm} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium border border-gray-200">
                            {perm}
                        </span>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;