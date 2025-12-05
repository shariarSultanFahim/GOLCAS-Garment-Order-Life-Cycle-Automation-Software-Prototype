import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { SubBatch, WorkflowStep, InventoryItem, InventoryCategory, Batch, PatternCutDetails, SewingStyleDetails, CuttingOutput, SourcingAllocation } from '../types';
import { WorkflowEngine } from '../services/workflowEngine';
import { StatusBadge } from '../components/StatusBadge';
import { SimpleModal } from '../components/SimpleModal';
import { Skeleton } from '../components/Skeleton';
import { 
    ArrowLeftIcon, CheckCircleIcon, XCircleIcon, DocumentTextIcon, 
    ShoppingCartIcon, ArchiveBoxIcon, UserIcon, ExclamationTriangleIcon,
    PencilSquareIcon, PlusIcon, TrashIcon, LockClosedIcon, BanknotesIcon, CalendarIcon
} from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';

const STEPS_DISPLAY = [
  'ACCESSORIES', 'PATTERN', 'CUTTING', 'PRINTING', 'SEWING', 'QC', 'FINISHING', 'COMPLETED'
];

const SubBatchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [subBatch, setSubBatch] = useState<SubBatch | null>(null);
  const [parentBatch, setParentBatch] = useState<Batch | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Edit Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Data for Selects
  const [fabrics, setFabrics] = useState<InventoryItem[]>([]);
  const [trims, setTrims] = useState<InventoryItem[]>([]);
  const [masters, setMasters] = useState<string[]>([]);

  // Sourcing Form State (Multi)
  const [allocations, setAllocations] = useState<SourcingAllocation[]>([]);
  const [allocCategory, setAllocCategory] = useState<InventoryCategory>(InventoryCategory.FABRIC);
  const [allocItem, setAllocItem] = useState('');
  const [allocSource, setAllocSource] = useState('');
  const [allocQty, setAllocQty] = useState(0); // New for allocated quantity
  
  const [cutter, setCutter] = useState('');
  const [isSavingCutter, setIsSavingCutter] = useState(false);
  const [cutterSaved, setCutterSaved] = useState(false);

  const [description, setDescription] = useState('');

  // Pattern Details State
  const [patternList, setPatternList] = useState<PatternCutDetails[]>([]);
  const [newCutType, setNewCutType] = useState('');
  const [newCutFabricId, setNewCutFabricId] = useState('');
  const [newCutDesc, setNewCutDesc] = useState('');
  const [newCutQty, setNewCutQty] = useState(0);
  const [newCutRemark, setNewCutRemark] = useState('');

  // Cutting Output State
  const [cuttingOutputs, setCuttingOutputs] = useState<CuttingOutput[]>([]);

  // Sewing Details State
  const [sewingList, setSewingList] = useState<SewingStyleDetails[]>([]);
  const [newSewPatternId, setNewSewPatternId] = useState('');
  const [newSewStyle, setNewSewStyle] = useState('');
  const [newSewRemark, setNewSewRemark] = useState('');

  // Delay calculation state
  const [maxDelay, setMaxDelay] = useState<number>(0);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = () => {
    setLoading(true);
    MockDb.getSubBatchById(id!).then(async data => {
      setSubBatch(data || null);
      if(data) {
        // Fetch Parent Batch for delivery date comparison
        const batch = await MockDb.getBatchById(data.batchId);
        setParentBatch(batch || null);

        setAllocations(data.sourcingAllocations || []);
        setCutter(data.assignedCutter || '');
        setDescription(data.description || '');

        setPatternList(data.patternDetails || []);
        setCuttingOutputs(data.cuttingOutputs || []);
        setSewingList(data.sewingDetails || []);

        setEditName(data.styleName);
        setEditDesc(data.description || '');

        // Load inventory data
        setFabrics(await MockDb.getInventory(InventoryCategory.FABRIC));
        setTrims(await MockDb.getInventory(InventoryCategory.ACCESSORY));
        
        if (data.currentStep === WorkflowStep.CUTTING) {
            setMasters(await MockDb.getCuttingMasters());
            // Initialize cutting outputs if empty but patterns exist
            if((!data.cuttingOutputs || data.cuttingOutputs.length === 0) && data.patternDetails) {
                 const initialOutputs = data.patternDetails.map(p => ({
                     patternId: p.id,
                     actualCutQty: p.quantity // Default to planned quantity
                 }));
                 setCuttingOutputs(initialOutputs);
            }
        }
      }
      setLoading(false);
    });
  };

  // Helper to get offer details
  const getOfferDetails = (category: InventoryCategory, itemName: string, sourceName: string) => {
    if (sourceName === 'INVENTORY') return null;
    const items = category === InventoryCategory.FABRIC ? fabrics : trims;
    const item = items.find(i => i.name === itemName);
    return item?.vendors?.find(v => v.vendorName === sourceName);
  };

  // Recalculate delays whenever allocations or parentBatch changes
  useEffect(() => {
    if (!parentBatch || allocations.length === 0) {
        setMaxDelay(0);
        return;
    }
    
    let currentMaxDelay = 0;
    
    allocations.forEach(alloc => {
        if (alloc.sourceType === 'VENDOR') {
            const offer = getOfferDetails(alloc.category, alloc.itemName, alloc.sourceName);
            if (offer) {
                const avail = new Date(offer.availableDate);
                const due = new Date(parentBatch.deliveryDate);
                const diff = avail.getTime() - due.getTime();
                if (diff > 0) {
                     const days = Math.ceil(diff / (1000 * 3600 * 24));
                     if (days > currentMaxDelay) currentMaxDelay = days;
                }
            }
        }
    });

    setMaxDelay(currentMaxDelay);
  }, [allocations, parentBatch, fabrics, trims]);

  const handleUpdate = async (updates: Partial<SubBatch>) => {
    if (!subBatch) return;
    try {
      await MockDb.updateSubBatch(subBatch.id, updates);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateInfo = async (e: React.FormEvent) => {
      e.preventDefault();
      await handleUpdate({ styleName: editName, description: editDesc });
      setIsEditOpen(false);
      loadData();
  };

  const handleNextStep = async () => {
    if (!subBatch) return;
    setIsProcessing(true);
    setError(null);
    try {
      // Sync local lists to DB before moving
      let updates: Partial<SubBatch> = {};
      
      if (subBatch.currentStep === WorkflowStep.ACCESSORIES) {
          updates.sourcingAllocations = allocations;
      }
      if (subBatch.currentStep === WorkflowStep.CUTTING) {
          updates.assignedCutter = cutter;
          updates.cuttingOutputs = cuttingOutputs;
          // Calculate total pieces from outputs
          const total = cuttingOutputs.reduce((acc, curr) => acc + curr.actualCutQty, 0);
          updates.cutPieces = total;
      }
      if (subBatch.currentStep === WorkflowStep.PATTERN) {
          updates.patternDetails = patternList;
          if (patternList.length > 0) updates.patternReady = true;
      }
      if (subBatch.currentStep === WorkflowStep.SEWING) {
          updates.sewingDetails = sewingList;
      }

      if (Object.keys(updates).length > 0) {
          await MockDb.updateSubBatch(subBatch.id, updates);
      }

      await WorkflowEngine.advanceStep(subBatch.id);
      loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQCFail = async () => {
    if (!subBatch) return;
    setIsProcessing(true);
    try {
      await WorkflowEngine.failQC(subBatch.id);
      loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Sourcing Handlers
  const handleAddAllocation = () => {
      if (!allocItem || !allocSource) return;

      const itemPool = allocCategory === InventoryCategory.FABRIC ? fabrics : trims;
      const selectedInvItem = itemPool.find(i => i.name === allocItem);
      
      if (!selectedInvItem) return;

      const newAlloc: SourcingAllocation = {
          id: Math.random().toString(36).substr(2, 9),
          itemId: selectedInvItem.id,
          itemName: selectedInvItem.name,
          category: allocCategory,
          sourceType: allocSource === 'INVENTORY' ? 'INVENTORY' : 'VENDOR',
          sourceName: allocSource,
          allocatedQuantity: allocQty > 0 ? allocQty : undefined
      };

      const newAllocations = [...allocations, newAlloc];
      setAllocations(newAllocations);
      handleUpdate({ sourcingAllocations: newAllocations });
      
      // Reset fields
      setAllocItem('');
      setAllocSource('');
      setAllocQty(0);
  };

  const removeAllocation = (id: string) => {
      const newAllocations = allocations.filter(a => a.id !== id);
      setAllocations(newAllocations);
      handleUpdate({ sourcingAllocations: newAllocations });
  };

  // Pattern List Handlers
  const addPatternRow = () => {
      if (!newCutType || !newCutFabricId) return;
      const newItem: PatternCutDetails = {
          id: Math.random().toString(36).substr(2, 9),
          fabricAllocationId: newCutFabricId,
          cutType: newCutType,
          description: newCutDesc,
          quantity: newCutQty,
          remarks: newCutRemark
      };
      const newList = [...patternList, newItem];
      setPatternList(newList);
      handleUpdate({ patternDetails: newList });
      
      setNewCutType('');
      setNewCutFabricId('');
      setNewCutDesc('');
      setNewCutQty(0);
      setNewCutRemark('');
  };

  const removePatternRow = (id: string) => {
      const newList = patternList.filter(i => i.id !== id);
      setPatternList(newList);
      handleUpdate({ patternDetails: newList });
  };
  
  // Logic to pre-fill qty when fabric is selected for pattern
  const handleFabricSelectForPattern = (fabricId: string) => {
      setNewCutFabricId(fabricId);
      const alloc = allocations.find(a => a.id === fabricId);
      if (alloc && alloc.allocatedQuantity) {
          setNewCutQty(alloc.allocatedQuantity);
      }
  };

  // Cutting Output Handler
  const handleCutQuantityChange = (patternId: string, val: number) => {
      const exists = cuttingOutputs.find(o => o.patternId === patternId);
      let newOutputs;
      if (exists) {
          newOutputs = cuttingOutputs.map(o => o.patternId === patternId ? { ...o, actualCutQty: val } : o);
      } else {
          newOutputs = [...cuttingOutputs, { patternId, actualCutQty: val }];
      }
      setCuttingOutputs(newOutputs);
  };
  
  // Confirm Cutting Master
  const handleCutterChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newMaster = e.target.value;
      if (!newMaster) {
          setCutter('');
          return;
      }
      
      const confirm = window.confirm(`Are you sure you want to assign ${newMaster} as the Cutting Master for all patterns in this style?`);
      if (confirm) {
          setCutter(newMaster);
          setIsSavingCutter(true);
          setCutterSaved(false);
          // Simulate saving delay
          await new Promise(resolve => setTimeout(resolve, 800));
          await handleUpdate({ assignedCutter: newMaster });
          setIsSavingCutter(false);
          setCutterSaved(true);
          setTimeout(() => setCutterSaved(false), 3000);
      }
  };

  // Sewing List Handlers
  const addSewingRow = () => {
      if (!newSewStyle || !newSewPatternId) return;
      const newItem: SewingStyleDetails = {
          id: Math.random().toString(36).substr(2, 9),
          patternId: newSewPatternId,
          styleName: newSewStyle,
          remarks: newSewRemark
      };
      const newList = [...sewingList, newItem];
      setSewingList(newList);
      handleUpdate({ sewingDetails: newList });
      
      setNewSewPatternId('');
      setNewSewStyle('');
      setNewSewRemark('');
  };

  const removeSewingRow = (id: string) => {
      const newList = sewingList.filter(i => i.id !== id);
      setSewingList(newList);
      handleUpdate({ sewingDetails: newList });
  };


  if (loading || !subBatch) {
      return (
          <div className="space-y-6 max-w-5xl mx-auto">
             <Skeleton className="h-6 w-24" />
             <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                 <Skeleton className="h-8 w-1/2 mb-2" />
                 <Skeleton className="h-4 w-1/3" />
             </div>
             <Skeleton className="h-20 w-full" />
             <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-gray-300">
                 <Skeleton className="h-64 w-full" />
             </div>
          </div>
      );
  }

  const currentStepIndex = STEPS_DISPLAY.indexOf(subBatch.currentStep === 'CREATED' ? 'ACCESSORIES' : subBatch.currentStep);
  const getStepStatus = (stepName: string) => {
      const stepIdx = STEPS_DISPLAY.indexOf(stepName);
      if (stepIdx < currentStepIndex) return 'COMPLETED';
      if (stepIdx === currentStepIndex) return 'ACTIVE';
      return 'PENDING';
  };

  const isAccessoryReadOnly = getStepStatus('ACCESSORIES') === 'COMPLETED';
  const isPatternReadOnly = getStepStatus('PATTERN') === 'COMPLETED';
  const isCuttingReadOnly = getStepStatus('CUTTING') === 'COMPLETED';
  const isSewingReadOnly = getStepStatus('SEWING') === 'COMPLETED';

  // Helper to get fabric name
  const getFabricName = (id: string) => allocations.find(a => a.id === id)?.itemName || 'Unknown';
  // Helper to get pattern name
  const getPatternName = (id: string) => patternList.find(p => p.id === id)?.cutType || 'Unknown';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900">
        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back
      </button>

      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{subBatch.styleName}</h1>
            <button onClick={() => setIsEditOpen(true)} className="text-gray-400 hover:text-blue-600">
                <PencilSquareIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="text-gray-500 text-sm">ID: {subBatch.id} • Batch: {subBatch.batchId} • Order Qty: {subBatch.quantity}</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
            {subBatch.isPrintRequired && <span className="px-2 py-1 bg-pink-50 text-pink-700 text-xs rounded border border-pink-200">Printing Req.</span>}
            {subBatch.isWashRequired && <span className="px-2 py-1 bg-teal-50 text-teal-700 text-xs rounded border border-teal-200">Wash Req.</span>}
            <div className="ml-2 transform scale-125"><StatusBadge status={subBatch.currentStep} /></div>
        </div>
      </div>

      {/* Stepper */}
      <div className="overflow-x-auto">
        <div className="flex items-center min-w-max p-4">
          {STEPS_DISPLAY.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = step === subBatch.currentStep;
            
            // Skip steps that are not required
            if (step === 'PRINTING' && !subBatch.isPrintRequired && !isCurrent) return null;

            return (
              <div key={step} className="flex items-center">
                <div className={`flex flex-col items-center w-24 relative`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white
                    ${isCompleted ? 'border-green-500 bg-green-50 text-green-600' : 
                      isCurrent ? 'border-blue-600 text-blue-600 ring-4 ring-blue-100' : 'border-gray-300 text-gray-300'}`}
                  >
                    {isCompleted ? <CheckIcon className="h-5 w-5" /> : idx + 1}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-blue-700' : 'text-gray-500'}`}>
                    {step}
                  </span>
                </div>
                {idx !== STEPS_DISPLAY.length - 1 && (
                  <div className={`h-1 w-12 -mt-6 ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Description / Notes Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center mb-2">
            <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-2" />
            <label className="block text-sm font-semibold text-gray-700">Style Description & Notes</label>
        </div>
        <textarea
            className="w-full rounded-md border-gray-300 shadow-sm p-3 border focus:ring-blue-500 focus:border-blue-500 text-sm bg-white text-gray-900"
            rows={3}
            placeholder="Add specific details, instructions, or notes for this style..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => handleUpdate({ description })}
        />
        <p className="text-xs text-gray-400 mt-1 text-right">Changes are saved automatically when you click outside the box.</p>
      </div>

      {/* Action Area */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center justify-between">
            <span>Current Step: {subBatch.currentStep}</span>
        </h2>
        
        {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded flex items-center">
                <XCircleIcon className="h-5 w-5 mr-2" />
                {error}
            </div>
        )}
        
        {/* Delay Warning */}
        {maxDelay > 0 && (
             <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start animate-pulse">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3 flex-shrink-0" />
                <div>
                    <h3 className="text-sm font-bold text-red-800">Critical Production Delay</h3>
                    <p className="text-sm text-red-700 mt-1">
                        One or more selected vendors have delivery dates exceeding the order deadline ({new Date(parentBatch?.deliveryDate || '').toLocaleDateString()}). 
                        This batch is estimated to be delayed by <span className="font-bold text-lg">{maxDelay} days</span>.
                    </p>
                </div>
             </div>
        )}

        <div className="space-y-6">
          {/* ACCESSORIES FORM (Source Allocation) */}
          {(subBatch.currentStep === WorkflowStep.ACCESSORIES || isAccessoryReadOnly) && (
            <div className={`space-y-6 ${isAccessoryReadOnly ? 'opacity-75' : ''}`}>
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 relative">
                    {isAccessoryReadOnly && <div className="absolute top-2 right-2 text-green-600"><LockClosedIcon className="h-5 w-5" title="Completed" /></div>}
                    <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase">Material Allocation</h3>
                    
                    {/* List of Allocated Items */}
                    <div className="space-y-2 mb-4">
                        {allocations.length === 0 && <p className="text-sm text-gray-500 italic">No materials allocated yet.</p>}
                        {allocations.map(alloc => {
                            const offer = getOfferDetails(alloc.category, alloc.itemName, alloc.sourceName);
                            const isDelayed = offer && parentBatch && new Date(offer.availableDate) > new Date(parentBatch.deliveryDate);
                            return (
                                <div key={alloc.id} className="flex justify-between items-start bg-white p-3 rounded border shadow-sm">
                                    <div className="w-full">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 text-xs font-bold rounded ${alloc.category === InventoryCategory.FABRIC ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                {alloc.category}
                                            </span>
                                            <span className="font-medium text-gray-900">{alloc.itemName}</span>
                                            {alloc.allocatedQuantity && <span className="text-xs bg-gray-100 px-1 rounded text-gray-600">Qty: {alloc.allocatedQuantity}</span>}
                                        </div>
                                        <div className="text-sm text-gray-500 mt-2 grid grid-cols-1 md:grid-cols-3 gap-2">
                                            <div className="flex items-center">
                                                <span className="text-xs font-semibold uppercase w-16 text-gray-400 mr-1">Source:</span>
                                                {alloc.sourceType === 'INVENTORY' 
                                                    ? <span className="flex items-center text-green-700 font-medium"><ArchiveBoxIcon className="h-3 w-3 mr-1"/> Inventory</span> 
                                                    : <span className="flex items-center text-orange-700 font-medium"><ShoppingCartIcon className="h-3 w-3 mr-1"/> {alloc.sourceName}</span>
                                                }
                                            </div>
                                            {offer && (
                                                <>
                                                    <div className="flex items-center">
                                                        <span className="text-xs font-semibold uppercase w-16 text-gray-400 mr-1">Price:</span>
                                                        <span className="text-gray-700 font-medium flex items-center">
                                                            <BanknotesIcon className="h-3 w-3 mr-1 text-gray-400"/>
                                                            {offer.currency} {offer.pricePerUnit.toFixed(2)} <span className="text-xs text-gray-400 font-normal ml-1">/ unit</span>
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <span className="text-xs font-semibold uppercase w-16 text-gray-400 mr-1">Delivery:</span>
                                                        <span className={`${isDelayed ? 'text-red-600 font-bold bg-red-50 px-1 rounded' : 'text-gray-700 font-medium'} flex items-center`}>
                                                            <CalendarIcon className="h-3 w-3 mr-1"/>
                                                            {new Date(offer.availableDate).toLocaleDateString()}
                                                            {isDelayed && <ExclamationTriangleIcon className="h-4 w-4 ml-1 text-red-600" title="Delivery exceeds batch deadline" />}
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {!isAccessoryReadOnly && (
                                        <button onClick={() => removeAllocation(alloc.id)} className="text-red-400 hover:text-red-600 p-1 ml-2">
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Add New Allocation */}
                    {!isAccessoryReadOnly && (
                        <div className="border-t border-gray-200 pt-4 mt-4">
                            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Allocate New Item</label>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                                <select
                                    className="block w-full rounded-md border-gray-300 shadow-sm p-2 border bg-white text-gray-900 text-sm"
                                    value={allocCategory}
                                    onChange={(e) => {
                                        setAllocCategory(e.target.value as InventoryCategory);
                                        setAllocItem('');
                                        setAllocSource('');
                                    }}
                                >
                                    <option value={InventoryCategory.FABRIC}>Fabric</option>
                                    <option value={InventoryCategory.ACCESSORY}>Trim / Accessory</option>
                                </select>

                                <select
                                    className="block w-full rounded-md border-gray-300 shadow-sm p-2 border bg-white text-gray-900 text-sm md:col-span-2"
                                    value={allocItem}
                                    onChange={(e) => {
                                        setAllocItem(e.target.value);
                                        setAllocSource('');
                                    }}
                                >
                                    <option value="">Select Item...</option>
                                    {(allocCategory === InventoryCategory.FABRIC ? fabrics : trims).map(i => (
                                        <option key={i.id} value={i.name}>{i.name} ({i.quantity} {i.unit})</option>
                                    ))}
                                </select>

                                <select
                                    className="block w-full rounded-md border-gray-300 shadow-sm p-2 border bg-white text-gray-900 text-sm"
                                    value={allocSource}
                                    onChange={(e) => setAllocSource(e.target.value)}
                                    disabled={!allocItem}
                                >
                                    <option value="">Select Source...</option>
                                    <option value="INVENTORY">Internal Inventory (Immediate)</option>
                                    {(allocCategory === InventoryCategory.FABRIC ? fabrics : trims)
                                        .find(i => i.name === allocItem)?.vendors?.map(v => {
                                            const isLate = parentBatch && new Date(v.availableDate) > new Date(parentBatch.deliveryDate);
                                            // Using special characters for visual cue since standard select options don't support HTML/CSS
                                            return (
                                                <option key={v.vendorId} value={v.vendorName}>
                                                    {isLate ? '⚠️ DELAYED: ' : ''}{v.vendorName} — {v.currency} {v.pricePerUnit} (Avail: {new Date(v.availableDate).toLocaleDateString()})
                                                </option>
                                            );
                                    })}
                                </select>
                                
                                <div className="flex gap-2">
                                     <input 
                                        type="number" 
                                        placeholder="Qty" 
                                        className="w-20 rounded-md border-gray-300 shadow-sm border p-2 text-sm bg-white text-gray-900"
                                        value={allocQty}
                                        onChange={(e) => setAllocQty(parseFloat(e.target.value))}
                                     />
                                    <button
                                        onClick={handleAddAllocation}
                                        disabled={!allocItem || !allocSource}
                                        className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700 disabled:bg-gray-300 flex justify-center items-center flex-1"
                                    >
                                        <PlusIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
          )}

          {/* PATTERN FORM */}
          {(subBatch.currentStep === WorkflowStep.PATTERN || isPatternReadOnly) && (
            <div className={`space-y-4 ${isPatternReadOnly ? 'opacity-75' : ''}`}>
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 relative">
                     {isPatternReadOnly && <div className="absolute top-2 right-2 text-green-600"><LockClosedIcon className="h-5 w-5" title="Completed" /></div>}
                    <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase">Pattern Cut Sheet</h3>
                    
                    {/* List of Cuts */}
                    <div className="mb-4 space-y-2">
                        {patternList.length === 0 && <p className="text-sm text-gray-400 italic">No cut types added yet.</p>}
                        {patternList.map((item) => (
                            <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded border shadow-sm">
                                <div>
                                    <p className="font-semibold text-sm text-gray-800">
                                        {item.cutType} <span className="font-normal text-gray-500">x {item.quantity}</span>
                                    </p>
                                    <p className="text-xs text-blue-600 font-medium">Fabric: {getFabricName(item.fabricAllocationId)}</p>
                                    <p className="text-xs text-gray-500">{item.description}</p>
                                    {item.remarks && <p className="text-xs text-gray-400 italic">Note: {item.remarks}</p>}
                                </div>
                                {!isPatternReadOnly && (
                                    <button onClick={() => removePatternRow(item.id)} className="text-red-400 hover:text-red-600">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Add New Row */}
                    {!isPatternReadOnly && (
                        <div className="flex flex-col gap-3 border-t border-gray-200 pt-3">
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-gray-500">Cut Type</label>
                                    <input 
                                        type="text" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newCutType}
                                        placeholder="e.g. Front Panel"
                                        onChange={(e) => setNewCutType(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-500">Fabric</label>
                                    <select 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newCutFabricId}
                                        onChange={(e) => handleFabricSelectForPattern(e.target.value)}
                                    >
                                        <option value="">Select Fabric...</option>
                                        {allocations.filter(a => a.category === InventoryCategory.FABRIC).map(a => (
                                            <option key={a.id} value={a.id}>{a.itemName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-500">Qty</label>
                                    <input 
                                        type="number" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newCutQty}
                                        onChange={(e) => setNewCutQty(parseInt(e.target.value))}
                                    />
                                </div>
                             </div>
                             <div className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-gray-500">Description</label>
                                    <input 
                                        type="text" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newCutDesc}
                                        onChange={(e) => setNewCutDesc(e.target.value)}
                                        placeholder="Detailed description..."
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-gray-500">Remarks</label>
                                    <input 
                                        type="text" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newCutRemark}
                                        onChange={(e) => setNewCutRemark(e.target.value)}
                                        placeholder="Optional notes..."
                                    />
                                </div>
                                <button 
                                    onClick={addPatternRow}
                                    className="bg-blue-600 text-white px-3 rounded hover:bg-blue-700 self-end h-[34px]"
                                >
                                    <PlusIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
          )}

          {/* CUTTING FORM */}
          {(subBatch.currentStep === WorkflowStep.CUTTING || isCuttingReadOnly) && (
             <div className={`space-y-6 ${isCuttingReadOnly ? 'opacity-75' : ''}`}>
                 <div className="bg-gray-50 p-4 rounded mb-4 relative">
                     {isCuttingReadOnly && <div className="absolute top-2 right-2 text-green-600"><LockClosedIcon className="h-5 w-5" title="Completed" /></div>}
                     <p className="text-sm text-gray-600 mt-2 font-semibold">Pattern Status: {subBatch.patternDetails && subBatch.patternDetails.length > 0 ? 'Ready' : 'Pending'}</p>
                 </div>
                 
                 <div className="bg-white p-4 rounded border border-gray-200 shadow-sm">
                     <label className="block text-sm font-bold text-gray-800 mb-3">Assign Cutting Master (Global)</label>
                     <div className="relative flex items-center gap-3">
                        <div className="relative w-full md:w-1/2">
                            <select
                                className="block w-full rounded-md border-gray-300 shadow-sm p-2 border pl-9 appearance-none bg-white text-gray-900 disabled:bg-gray-100"
                                value={cutter}
                                disabled={isCuttingReadOnly || isSavingCutter}
                                onChange={handleCutterChange}
                            >
                                <option value="">Select Master...</option>
                                {masters.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <UserIcon className="h-5 w-5 text-gray-400 absolute left-2 top-2.5 pointer-events-none" />
                        </div>
                        {isSavingCutter && <span className="text-xs text-blue-500 animate-pulse font-semibold">Saving assignment...</span>}
                        {cutterSaved && <span className="text-xs text-green-600 font-bold flex items-center animate-bounce"><CheckIcon className="h-4 w-4 mr-1"/> Saved!</span>}
                    </div>
                 </div>

                 <div className="bg-white p-4 rounded border border-gray-200 shadow-sm">
                     <h3 className="text-sm font-bold text-gray-800 mb-3">Cut Sheet Execution</h3>
                     
                     <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                             <thead className="bg-gray-50">
                                 <tr>
                                     <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Pattern Part</th>
                                     <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Allocated Fabric</th>
                                     <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Planned Qty</th>
                                     <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actual Cut Qty</th>
                                 </tr>
                             </thead>
                             <tbody className="divide-y divide-gray-200">
                                 {patternList.map((p) => {
                                     const output = cuttingOutputs.find(o => o.patternId === p.id);
                                     const actual = output ? output.actualCutQty : 0;
                                     return (
                                        <tr key={p.id}>
                                            <td className="px-4 py-2 text-sm font-medium text-gray-900">{p.cutType}</td>
                                            <td className="px-4 py-2 text-sm text-blue-600 font-medium">{getFabricName(p.fabricAllocationId)}</td>
                                            <td className="px-4 py-2 text-sm text-right text-gray-600">{p.quantity}</td>
                                            <td className="px-4 py-2 text-right">
                                                <input 
                                                    type="number"
                                                    disabled={isCuttingReadOnly}
                                                    className="w-24 text-right rounded-md border-gray-300 shadow-sm p-1 border bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                                                    value={actual}
                                                    onChange={(e) => handleCutQuantityChange(p.id, parseInt(e.target.value) || 0)}
                                                />
                                            </td>
                                        </tr>
                                     );
                                 })}
                             </tbody>
                             <tfoot className="bg-gray-50">
                                 <tr>
                                     <td colSpan={3} className="px-4 py-2 text-right font-bold text-gray-700">Total Pieces:</td>
                                     <td className="px-4 py-2 text-right font-bold text-blue-600">
                                         {cuttingOutputs.reduce((acc, curr) => acc + curr.actualCutQty, 0)}
                                     </td>
                                 </tr>
                             </tfoot>
                        </table>
                     </div>
                 </div>
             </div>
          )}

          {/* PRINTING PLACEHOLDER */}
          {(subBatch.currentStep === WorkflowStep.PRINTING || (getStepStatus('PRINTING') === 'COMPLETED' && subBatch.isPrintRequired)) && (
              <div className="bg-pink-50 p-4 rounded border border-pink-100 text-pink-800 text-center relative">
                   {getStepStatus('PRINTING') === 'COMPLETED' && <div className="absolute top-2 right-2 text-green-600"><LockClosedIcon className="h-5 w-5" title="Completed" /></div>}
                  Printing/Embroidery step completed or in progress.
              </div>
          )}

          {/* SEWING FORM */}
          {(subBatch.currentStep === WorkflowStep.SEWING || isSewingReadOnly) && (
            <div className={`space-y-4 ${isSewingReadOnly ? 'opacity-75' : ''}`}>
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 relative">
                     {isSewingReadOnly && <div className="absolute top-2 right-2 text-green-600"><LockClosedIcon className="h-5 w-5" title="Completed" /></div>}
                    <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase">Sewing Instructions</h3>
                    <div className="mb-4 space-y-2">
                        {sewingList.map((item) => (
                            <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded border shadow-sm">
                                <div>
                                    <p className="font-semibold text-sm text-gray-800">{item.styleName}</p>
                                    <p className="text-xs text-blue-600">Pattern: {getPatternName(item.patternId)}</p>
                                    {item.remarks && <p className="text-xs text-gray-500">{item.remarks}</p>}
                                </div>
                                {!isSewingReadOnly && (
                                    <button onClick={() => removeSewingRow(item.id)} className="text-red-400 hover:text-red-600">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    
                     {!isSewingReadOnly && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-end border-t border-gray-200 pt-3">
                            <div className="md:col-span-2 grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-xs font-medium text-gray-500">Pattern Part</label>
                                    <select 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newSewPatternId}
                                        onChange={(e) => setNewSewPatternId(e.target.value)}
                                    >
                                        <option value="">Select Pattern...</option>
                                        {patternList.map(p => (
                                            <option key={p.id} value={p.id}>{p.cutType} ({getFabricName(p.fabricAllocationId)})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-500">Sewing Style</label>
                                    <input 
                                        type="text" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newSewStyle}
                                        placeholder="e.g. Overlock"
                                        onChange={(e) => setNewSewStyle(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="md:col-span-2 flex gap-2">
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-gray-500">Remarks</label>
                                    <input 
                                        type="text" 
                                        className="block w-full rounded border-gray-300 text-sm p-1.5 bg-white text-gray-900"
                                        value={newSewRemark}
                                        onChange={(e) => setNewSewRemark(e.target.value)}
                                    />
                                </div>
                                <button 
                                    onClick={addSewingRow}
                                    className="bg-blue-600 text-white px-3 rounded hover:bg-blue-700 self-end"
                                    style={{ height: '34px' }}
                                >
                                    <PlusIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                     )}
                </div>
            </div>
          )}

          {/* QC FORM */}
          {subBatch.currentStep === WorkflowStep.QC && (
              <div className="bg-orange-50 p-4 rounded border border-orange-100">
                  <p className="mb-4 text-orange-800">Inspect the garment against the Style Pattern.</p>
                  <div className="flex gap-4">
                      <button 
                        onClick={handleNextStep}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold shadow transition-transform active:scale-95 flex justify-center items-center"
                      >
                          <CheckCircleIcon className="h-5 w-5 mr-2" /> PASS - Move to Finish
                      </button>
                      <button 
                        onClick={handleQCFail}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold shadow transition-transform active:scale-95 flex justify-center items-center"
                      >
                          <XCircleIcon className="h-5 w-5 mr-2" /> FAIL - Send to Rework
                      </button>
                  </div>
              </div>
          )}

          {/* GENERIC ACTION BUTTON */}
          {subBatch.currentStep !== WorkflowStep.QC && subBatch.currentStep !== WorkflowStep.COMPLETED && (
            <div className="pt-4 border-t border-gray-100 mt-4">
              <button
                onClick={handleNextStep}
                disabled={isProcessing}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md transition-all flex items-center justify-center disabled:bg-gray-400"
              >
                {isProcessing ? 'Processing...' : 'Complete Step & Move Next'}
              </button>
            </div>
          )}

          {subBatch.currentStep === WorkflowStep.COMPLETED && (
             <div className="p-4 bg-green-50 text-green-800 rounded text-center font-medium">
                 This style has completed the full production lifecycle.
             </div>
          )}
        </div>
      </div>

      {/* Edit Info Modal */}
      <SimpleModal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Edit Style Details"
      >
          <form onSubmit={handleUpdateInfo} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">Style Name</label>
                  <input 
                    type="text" 
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-white text-gray-900"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                  />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50 bg-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Changes</button>
              </div>
          </form>
      </SimpleModal>
    </div>
  );
};

export default SubBatchDetails;