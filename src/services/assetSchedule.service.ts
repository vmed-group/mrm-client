import { axiosProvider } from "@canes/mfe-app-core";
import AssetScheduleType from "../constants/AssetScheduleType";
import { api, PromiseResponse } from "./config.service";

export interface IAssetSchedule {
  id: string;
  assetId: string;
  startAt: Date;
  endAt: Date;
  refId?: string;
  type: AssetScheduleType;
  isPublish: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  isActive: boolean;
}

export type AssetScheduleModelView = {
  id: string;
  startAt: Date;
  endAt: Date;
  type: AssetScheduleType;
  isPublish: boolean;
  refId: string;
  assetId: string;
  serialNo: string;
  assetDescription: string;
  typeId: string;
  assetTypeName: string;
  refName: string;
  refStartAt: Date;
  refEndAt: Date;
  refTicketType: unknown;
  refSourceRegionId: unknown;
  refDestRegionId: unknown;
  refQualityStatus: unknown;
  refQualityType: unknown;
  isActive: boolean;
};

export type SourceScheduleViewModel = {
  sourceTable: string;
  id: string;
};

async function getAll(): PromiseResponse<AssetScheduleModelView[]> {
  const res = await axiosProvider
    .getInstance()
    .get(api("catalogs/devices/schedules"));
  return res.data;
}

async function findSourceById(
  id: string,
): PromiseResponse<SourceScheduleViewModel> {
  const res = await axiosProvider
    .getInstance()
    .get(api(`catalogs/devices/schedules/${id}/source`));
  return res.data;
}

const assetScheduleService = { getAll, findSourceById };

export default assetScheduleService;
