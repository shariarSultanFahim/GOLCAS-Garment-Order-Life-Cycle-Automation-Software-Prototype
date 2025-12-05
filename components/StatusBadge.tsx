import React from 'react';
import { WorkflowStep } from '../types';

const STATUS_COLORS: Record<string, string> = {
  [WorkflowStep.CREATED]: 'bg-gray-100 text-gray-800',
  [WorkflowStep.ACCESSORIES]: 'bg-purple-100 text-purple-800',
  [WorkflowStep.PATTERN]: 'bg-indigo-100 text-indigo-800',
  [WorkflowStep.CUTTING]: 'bg-blue-100 text-blue-800',
  [WorkflowStep.PRINTING]: 'bg-pink-100 text-pink-800',
  [WorkflowStep.SEWING]: 'bg-yellow-100 text-yellow-800',
  [WorkflowStep.QC]: 'bg-orange-100 text-orange-800',
  [WorkflowStep.FINISHING]: 'bg-teal-100 text-teal-800',
  [WorkflowStep.COMPLETED]: 'bg-green-100 text-green-800',
  'PENDING': 'bg-gray-100 text-gray-600',
  'IN_PROGRESS': 'bg-blue-100 text-blue-600',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {status.replace('_', ' ')}
    </span>
  );
};