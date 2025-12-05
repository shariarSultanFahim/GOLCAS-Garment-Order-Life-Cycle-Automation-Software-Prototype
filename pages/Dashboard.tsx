import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDb } from '../services/mockDb';
import { SubBatch, WorkflowStep } from '../types';
import { StatusBadge } from '../components/StatusBadge';

const Dashboard: React.FC = () => {
  const [subBatches, setSubBatches] = useState<SubBatch[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    MockDb.getAllSubBatches().then(setSubBatches);
  }, []);

  const getCount = (step: WorkflowStep) => subBatches.filter(s => s.currentStep === step).length;
  const totalActive = subBatches.filter(s => s.currentStep !== WorkflowStep.COMPLETED && s.currentStep !== WorkflowStep.CREATED).length;

  const steps = [
    { label: 'Cutting', val: WorkflowStep.CUTTING, color: 'bg-blue-50 border-blue-200 text-blue-900', barColor: 'bg-blue-500' },
    { label: 'Sewing', val: WorkflowStep.SEWING, color: 'bg-yellow-50 border-yellow-200 text-yellow-900', barColor: 'bg-yellow-500' },
    { label: 'QC', val: WorkflowStep.QC, color: 'bg-orange-50 border-orange-200 text-orange-900', barColor: 'bg-orange-500' },
    { label: 'Finishing', val: WorkflowStep.FINISHING, color: 'bg-teal-50 border-teal-200 text-teal-900', barColor: 'bg-teal-500' },
  ];

  const kanbanSteps = Object.values(WorkflowStep).filter(k => k !== 'CREATED' && k !== 'COMPLETED');

  // Helper for Kanban colors
  const getStepColor = (step: string) => {
      switch(step) {
          case 'ACCESSORIES': return 'bg-purple-50 border-purple-200';
          case 'PATTERN': return 'bg-indigo-50 border-indigo-200';
          case 'CUTTING': return 'bg-blue-50 border-blue-200';
          case 'PRINTING': return 'bg-pink-50 border-pink-200';
          case 'SEWING': return 'bg-yellow-50 border-yellow-200';
          case 'QC': return 'bg-orange-50 border-orange-200';
          case 'FINISHING': return 'bg-teal-50 border-teal-200';
          default: return 'bg-gray-50 border-gray-200';
      }
  };
  
  const getProgressColor = (step: string) => {
      switch(step) {
          case 'ACCESSORIES': return 'bg-purple-500';
          case 'PATTERN': return 'bg-indigo-500';
          case 'CUTTING': return 'bg-blue-500';
          case 'PRINTING': return 'bg-pink-500';
          case 'SEWING': return 'bg-yellow-500';
          case 'QC': return 'bg-orange-500';
          case 'FINISHING': return 'bg-teal-500';
          default: return 'bg-gray-500';
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <span className="text-sm text-gray-500">Live Status Tracking</span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div key={step.val} className={`${step.color} p-5 rounded-lg shadow-sm border`}>
            <p className="text-sm font-bold uppercase opacity-80">{step.label}</p>
            <p className="mt-2 text-3xl font-bold">{getCount(step.val)}</p>
            <p className="text-xs opacity-70 mt-1">Active Styles</p>
          </div>
        ))}
      </div>

      {/* Kanban Board */}
      <h3 className="text-lg font-semibold text-gray-800 mt-8">Production Floor (Kanban)</h3>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {kanbanSteps.map((step) => {
            const count = getCount(step);
            // Percentage of active styles currently in this step
            const percentage = totalActive > 0 ? (count / totalActive) * 100 : 0;
            const colorClass = getStepColor(step);
            const barColor = getProgressColor(step);

            return (
              <div key={step} className={`min-w-[250px] rounded-lg p-3 border flex flex-col ${colorClass}`}>
                <div className="mb-3">
                    <h4 className="font-semibold text-gray-700 flex items-center justify-between">
                    {step} 
                    <span className="bg-white/50 px-2 py-0.5 rounded-full text-xs shadow-sm border border-gray-100 font-bold">{count}</span>
                    </h4>
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2 overflow-hidden">
                        <div 
                            className={`${barColor} h-1.5 rounded-full transition-all duration-500`} 
                            style={{ width: `${percentage}%` }}
                        ></div>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 text-right">{percentage.toFixed(0)}% of active workflow</p>
                </div>

                <div className="space-y-3 flex-1">
                  {subBatches.filter(s => s.currentStep === step).map(sb => (
                    <div 
                      key={sb.id} 
                      onClick={() => navigate(`/sub-batches/${sb.id}`)}
                      className="bg-white p-3 rounded shadow-sm border border-gray-100 cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all group"
                    >
                      <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600">{sb.styleName}</p>
                      <div className="flex justify-between items-end mt-2">
                          <p className="text-xs text-gray-500">{sb.id}</p>
                          <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 font-medium">Qty: {sb.quantity}</span>
                      </div>
                    </div>
                  ))}
                  {getCount(step) === 0 && (
                    <div className="text-center text-xs opacity-50 py-4 italic">No styles</div>
                  )}
                </div>
              </div>
            );
        })}
      </div>
    </div>
  );
};

export default Dashboard;