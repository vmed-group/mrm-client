import { axiosProvider } from "@canes/mfe-app-core";
import { api, PromiseResponse } from "./config.service";
import WarehouseTicketType from "../constants/WarehouseTicketType.enum";

export type AssetInitModel = {
  serialNo: string;
  description: string;
  typeId: string;
};

export type WarehouseTicketInitModel = {
  description: string;
  regionId: string;
  assets: AssetInitModel[];
};

export interface IWarehouseTicket {
  id: string;
  description: string;
  planningId: string;
  ticketType: WarehouseTicketType;
  sourceRegionId: string;
  destRegionId: string;
}

async function getAll(): PromiseResponse<IWarehouseTicket[]> {
  const res = await axiosProvider.getInstance().get(api("warehouses"));
  return res.data;
}

async function initAsset(
  model: WarehouseTicketInitModel,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api("warehouses/init"), model);
  return res.data;
}

const warehouseService = { getAll, initAsset };

export default warehouseService;
