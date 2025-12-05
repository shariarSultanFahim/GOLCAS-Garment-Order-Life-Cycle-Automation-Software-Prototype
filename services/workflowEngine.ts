import { SubBatch, WorkflowStep, InventoryCategory } from '../types';
import { MockDb } from './mockDb';

const STEPS_ORDER = [
  WorkflowStep.CREATED,
  WorkflowStep.ACCESSORIES,
  WorkflowStep.PATTERN,
  WorkflowStep.CUTTING,
  WorkflowStep.PRINTING,
  WorkflowStep.SEWING,
  WorkflowStep.QC,
  WorkflowStep.FINISHING,
  WorkflowStep.COMPLETED
];

export const WorkflowEngine = {
  getNextStep: (currentStep: WorkflowStep, subBatch: SubBatch): WorkflowStep | null => {
    const currentIndex = STEPS_ORDER.indexOf(currentStep);
    if (currentIndex === -1 || currentIndex === STEPS_ORDER.length - 1) return null;

    let nextStep = STEPS_ORDER[currentIndex + 1];

    // Conditional Logic: PRINTING
    if (nextStep === WorkflowStep.PRINTING && !subBatch.isPrintRequired) {
      // Skip Printing, move to Sewing
      nextStep = WorkflowStep.SEWING;
    }

    return nextStep;
  },

  canProceed: (subBatch: SubBatch): { allowed: boolean; reason?: string } => {
    switch (subBatch.currentStep) {
      case WorkflowStep.ACCESSORIES:
        // Require at least one fabric to be allocated
        const hasFabric = subBatch.sourcingAllocations?.some(a => a.category === InventoryCategory.FABRIC);
        if (!hasFabric) {
          return { allowed: false, reason: "At least one Fabric must be allocated before proceeding." };
        }
        break;
      case WorkflowStep.PATTERN:
        if (!subBatch.patternReady) {
          return { allowed: false, reason: "Pattern must be marked as Ready." };
        }
        break;
      case WorkflowStep.CUTTING:
        if (!subBatch.cutPieces || subBatch.cutPieces <= 0) {
          return { allowed: false, reason: "Must record number of cut pieces." };
        }
        break;
      // Other steps might have simple user confirmation
    }
    return { allowed: true };
  },

  advanceStep: async (subBatchId: string): Promise<SubBatch> => {
    const subBatch = await MockDb.getSubBatchById(subBatchId);
    if (!subBatch) throw new Error("SubBatch not found");

    const check = WorkflowEngine.canProceed(subBatch);
    if (!check.allowed) {
      throw new Error(check.reason);
    }

    const nextStep = WorkflowEngine.getNextStep(subBatch.currentStep, subBatch);
    if (!nextStep) throw new Error("No next step available");

    return await MockDb.updateSubBatch(subBatchId, { currentStep: nextStep });
  },

  failQC: async (subBatchId: string): Promise<SubBatch> => {
    // REQ-7.3: Fail moves back to Sewing (Rework)
    return await MockDb.updateSubBatch(subBatchId, { currentStep: WorkflowStep.SEWING });
  }
};