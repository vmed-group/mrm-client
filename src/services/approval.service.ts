import { axiosProvider } from "@canes/mfe-app-core";
import { api, PromiseResponse } from "./config.service";
import PlanningApprovalStatus from "../constants/PlanningApprovalStatus";

export interface IApproval {
  id: string;
  content: string;
  approverId?: string;
  contentApproval?: string;
  status: PlanningApprovalStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  isActive: boolean;
}

async function create(
  planningId: string,
  content: string,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api(`plannings/${planningId}/approvals`), {
      content: content,
    });
  return res.data;
}

async function approve(
  planningId: string,
  content: string,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`plannings/${planningId}/approvals/approve`), {
      content: content,
    });
  return res.data;
}

async function reject(
  planningId: string,
  content: string,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`plannings/${planningId}/approvals/reject`), {
      content: content,
    });
  return res.data;
}

async function cancel(planningId: string): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`plannings/${planningId}/approvals/cancel`));
  return res.data;
}

const approvalService = { create, approve, reject, cancel };

export default approvalService;
