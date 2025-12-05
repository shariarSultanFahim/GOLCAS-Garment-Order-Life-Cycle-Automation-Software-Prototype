import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { Batch, SubBatch, WorkflowStep } from '../types';
import { TailwindDataGrid, Column } from '../components/TailwindDataGrid';
import { StatusBadge } from '../components/StatusBadge';
import { SimpleModal } from '../components/SimpleModal';
import { Skeleton } from '../components/Skeleton';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { CheckIcon, CalendarDaysIcon, ClockIcon, PencilSquareIcon, PlusIcon } from '@heroicons/react/24/solid';

const BatchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [subBatches, setSubBatches] = useState<SubBatch[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isEditBatchOpen, setIsEditBatchOpen] = useState(false);
  const [isAddStyleOpen, setIsAddStyleOpen] = useState(false);

  // Forms
  const [editClient, setEditClient] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleDesc, setNewStyleDesc] = useState('');
  const [newStyleQty, setNewStyleQty] = useState(0);
  const [newStylePrint, setNewStylePrint] = useState(false);
  const [newStyleWash, setNewStyleWash] = useState(false);

  useEffect(() => {
    if (id) {
      loadBatchData();
    }
  }, [id]);

  const loadBatchData = () => {
    setLoading(true);
    Promise.all([
      MockDb.getBatchById(id!),
      MockDb.getSubBatchesByBatchId(id!)
    ]).then(([b, sb]) => {
      if (b) {
          setBatch(b);
          setEditClient(b.clientName);
          setEditStart(b.startDate);
          setEditEnd(b.deliveryDate);
      }
      setSubBatches(sb);
      setLoading(false);
    });
  };

  const handleUpdateBatch = async (e: React.FormEvent) => {
      e.preventDefault();
      if(batch) {
          await MockDb.updateBatch(batch.id, {
              clientName: editClient,
              startDate: editStart,
              deliveryDate: editEnd
          });
          setIsEditBatchOpen(false);
          loadBatchData();
      }
  };

  const handleAddStyle = async (e: React.FormEvent) => {
      e.preventDefault();
      if(batch) {
          await MockDb.addSubBatch({
              batchId: batch.id,
              styleName: newStyleName,
              description: newStyleDesc,
              quantity: newStyleQty,
              isPrintRequired: newStylePrint,
              isWashRequired: newStyleWash
          });
          setIsAddStyleOpen(false);
          setNewStyleName('');
          setNewStyleDesc('');
          setNewStyleQty(0);
          setNewStylePrint(false);
          setNewStyleWash(false);
          loadBatchData();
      }
  };

  const handleCompleteBatch = async () => {
    if (batch) {
      await MockDb.updateBatch(batch.id, { status: 'COMPLETED' });
      loadBatchData();
    }
  };

  const columns: Column<SubBatch>[] = [
    { field: 'id', headerName: 'Style ID', width: '15%' },
    { field: 'styleName', headerName: 'Style Name', width: '25%' },
    { field: 'quantity', headerName: 'Qty', width: '10%', align: 'right' },
    { 
      field: 'isPrintRequired', 
      headerName: 'Print?', 
      width: '10%', 
      align: 'center',
      renderCell: (row) => row.isPrintRequired ? 'Yes' : '-' 
    },
    { 
      field: 'isWashRequired', 
      headerName: 'Wash?', 
      width: '10%', 
      align: 'center',
      renderCell: (row) => row.isWashRequired ? 'Yes' : '-' 
    },
    { 
      field: 'currentStep', 
      headerName: 'Current Step', 
      width: '15%',
      renderCell: (row) => <StatusBadge status={row.currentStep} />
    },
    { field: 'lastUpdated', headerName: 'Last Update', width: '15%', renderCell: (r) => new Date(r.lastUpdated).toLocaleDateString() },
  ];

  if (loading) {
      return (
          <div className="space-y-6">
              <Skeleton className="h-4 w-24" />
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
                  <div className="flex justify-between">
                      <Skeleton className="h-8 w-1/3" />
                      <Skeleton className="h-8 w-32" />
                  </div>
                  <div className="grid grid-cols-4 gap-6 pt-4 border-t">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                  </div>
              </div>
              <Skeleton className="h-6 w-48" />
              <TailwindDataGrid rows={[]} columns={columns} loading={true} />
          </div>
      );
  }

  if (!batch) return <div>Batch not found</div>;

  const isAllCompleted = subBatches.length > 0 && subBatches.every(sb => sb.currentStep === WorkflowStep.COMPLETED);
  const isBatchCompleted = batch.status === 'COMPLETED';

  // Date Logic
  const today = new Date();
  const start = new Date(batch.startDate);
  const end = new Date(batch.deliveryDate);
  const daysToStart = Math.ceil((start.getTime() - today.getTime()) / (1000 * 3600 * 24));
  const daysLeft = Math.ceil((end.getTime() - today.getTime()) / (1000 * 3600 * 24));

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate('/batches')} 
        className="flex items-center text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Batches
      </button>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-start">
            <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900">{batch.clientName} <span className="text-gray-400 font-light text-xl">#{batch.id}</span></h1>
                <button onClick={() => setIsEditBatchOpen(true)} className="text-gray-400 hover:text-blue-600">
                    <PencilSquareIcon className="h-5 w-5" />
                </button>
            </div>
            
            <div className="relative group mt-2 md:mt-0">
                <button
                    onClick={handleCompleteBatch}
                    disabled={!isAllCompleted || isBatchCompleted}
                    className={`flex items-center px-4 py-2 rounded-md font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${
                        isAllCompleted && !isBatchCompleted
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                >
                    {isBatchCompleted ? (
                        <>
                            <CheckIcon className="h-5 w-5 mr-1" /> Order Completed
                        </>
                    ) : (
                        'Complete Batch'
                    )}
                </button>
            </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 border-t pt-4">
           <div>
             <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</span>
             <div className="mt-1"><StatusBadge status={batch.status} /></div>
           </div>
           
           <div>
             <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Schedule</span>
             <div className="mt-1 flex flex-col">
                 <span className="text-sm font-medium text-gray-800 flex items-center">
                    <CalendarDaysIcon className="h-4 w-4 mr-1 text-blue-500"/>
                    Start: {new Date(batch.startDate).toLocaleDateString()}
                 </span>
                 {batch.status === 'PENDING' && daysToStart > 0 && (
                     <span className="text-xs text-blue-600 font-bold ml-5">Starts in {daysToStart} days</span>
                 )}
             </div>
           </div>

           <div>
             <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Deadline</span>
             <div className="mt-1 flex flex-col">
                 <span className="text-sm font-medium text-gray-800 flex items-center">
                    <ClockIcon className="h-4 w-4 mr-1 text-purple-500"/>
                    Due: {new Date(batch.deliveryDate).toLocaleDateString()}
                 </span>
                 {batch.status !== 'COMPLETED' && (
                     <span className={`text-xs font-bold ml-5 ${daysLeft < 3 ? 'text-red-600' : 'text-purple-600'}`}>
                        {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                     </span>
                 )}
             </div>
           </div>

           <div>
             <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Styles</span>
             <div className="mt-1 text-gray-900 font-medium">{batch.totalStyles}</div>
           </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-800">Production Styles (Sub-Batches)</h3>
        <button 
            onClick={() => setIsAddStyleOpen(true)}
            className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
        >
            <PlusIcon className="h-4 w-4 mr-1" /> Add Style
        </button>
      </div>
      
      <TailwindDataGrid 
        rows={subBatches} 
        columns={columns} 
        onRowClick={(row) => navigate(`/sub-batches/${row.id}`)}
      />

      {/* Edit Batch Modal */}
      <SimpleModal
        isOpen={isEditBatchOpen}
        onClose={() => setIsEditBatchOpen(false)}
        title="Edit Batch Details"
      >
           <form onSubmit={handleUpdateBatch} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Client Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editClient}
                    onChange={(e) => setEditClient(e.target.value)}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input 
                        type="date" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={editStart}
                        onChange={(e) => setEditStart(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Delivery Date</label>
                    <input 
                        type="date" 
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                        value={editEnd}
                        onChange={(e) => setEditEnd(e.target.value)}
                    />
                  </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsEditBatchOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Update</button>
              </div>
          </form>
      </SimpleModal>

      {/* Add SubBatch Modal */}
      <SimpleModal
        isOpen={isAddStyleOpen}
        onClose={() => setIsAddStyleOpen(false)}
        title="Add New Style"
      >
          <form onSubmit={handleAddStyle} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Style Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={newStyleName}
                    onChange={(e) => setNewStyleName(e.target.value)}
                    placeholder="e.g. Winter Coat"
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Target Quantity</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={newStyleQty}
                    onChange={(e) => setNewStyleQty(parseInt(e.target.value))}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={newStyleDesc}
                    onChange={(e) => setNewStyleDesc(e.target.value)}
                  />
              </div>
              <div className="flex gap-4">
                  <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="printReq"
                        checked={newStylePrint}
                        onChange={(e) => setNewStylePrint(e.target.checked)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="printReq" className="ml-2 block text-sm text-gray-900">Printing Required</label>
                  </div>
                  <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="washReq"
                        checked={newStyleWash}
                        onChange={(e) => setNewStyleWash(e.target.checked)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="washReq" className="ml-2 block text-sm text-gray-900">Washing Required</label>
                  </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsAddStyleOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create Style</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default BatchDetails;