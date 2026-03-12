import { axiosProvider } from "@canes/mfe-app-core";
import { api, PromiseResponse } from "./config.service";

export interface IAsset {
  id: string;
  serialNo: string;
  description: string;
  typeId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

async function getAll(): PromiseResponse<IAsset[]> {
  const res = await axiosProvider.getInstance().get(api("catalogs/devices"));
  return res.data;
}

const assetService = { getAll };

export default assetService;
