import { axiosProvider } from "@canes/mfe-app-core";
import { api, PromiseResponse } from "./config.service";
import PlanningTimeType from "../constants/PlanningTimeType";
import { IParticipant } from "./participant.service";
import { IApproval } from "./approval.service";
import { IAssetSchedule } from "./assetSchedule.service";

export interface IPlanning {
  id: string;
  name: string;
  description?: string;
  budget: number;
  timeType: PlanningTimeType;
  startAt: Date;
  endAt: Date;
  campaignId?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  ownerId: string;
  participants: IParticipant[];
  approvals: IApproval[];
}

export type PlanningViewModel = {
  id: string;
  name: string;
  description: string;
  budget: number;
  timeType: PlanningTimeType;
  startAt: Date;
  endAt: Date;
  createdBy: string;
  ownerId: string;
  status: number;
  qcPreComplete: boolean;
  qcPreInProgress: boolean;
  hasExportTicket: boolean;
  qcPostComplete: boolean;
  qcPostInProgress: boolean;
  hasImportTicket: boolean;
};

export type PlanningCreateOrUpdateModel = {
  name: string;
  description?: string;
  budget: number;
  timeType: PlanningTimeType;
  startAt: string;
  endAt: string;
  campaignId?: string;
  ownerId?: string;
};

export type AssetAvailabilityModel = {
  id: string;
  typeId: string;
  serialNo: string;
  description: string;
  availabilityStatus: string;
  conflictCount: number;
  scheduleId: string;
  isCurrentPlanning: boolean;
  position: string;
  eventStyleHint: string;
  planningId: string;
  planningName: string;
  eventStart: Date;
  eventEnd: Date;
};

async function getAll(
  startAt?: string,
  endAt?: string,
): PromiseResponse<PlanningViewModel[]> {
  const res = await axiosProvider
    .getInstance()
    .get(api(`plannings?startAt=${startAt ?? ""}&endAt=${endAt ?? ""}`));
  return res.data;
}

async function getById(id: string): PromiseResponse<IPlanning> {
  const res = await axiosProvider.getInstance().get(api(`plannings/${id}`));
  return res.data;
}

async function create(
  model: PlanningCreateOrUpdateModel,
): PromiseResponse<boolean> {
  const res = await axiosProvider.getInstance().post(api("plannings"), model);
  return res.data;
}

async function update(
  id: string,
  model: PlanningCreateOrUpdateModel,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`plannings/${id}`), model);
  return res.data;
}

async function getAssets(id: string): PromiseResponse<IAssetSchedule[]> {
  const res = await axiosProvider
    .getInstance()
    .get(api(`plannings/${id}/devices`));
  return res.data;
}

async function getAvailability(
  id: string,
): PromiseResponse<AssetAvailabilityModel[]> {
  const res = await axiosProvider
    .getInstance()
    .get(api(`plannings/${id}/devices/availability`));
  return res.data;
}

async function addAsset(id: string, assetId: string): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api(`plannings/${id}/devices/${assetId}`));
  return res.data;
}

async function removeAsset(
  id: string,
  assetId: string,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .delete(api(`plannings/${id}/devices/${assetId}`));
  return res.data;
}

const planningService = {
  getAll,
  getById,
  getAssets,

  create,
  update,

  getAvailability,
  addAsset,
  removeAsset,
};

export default planningService;
