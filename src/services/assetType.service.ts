import { axiosProvider } from "@canes/mfe-app-core";
import { api, ApiResponse } from "./config.service";

export interface IAssetType {
  id: string;
  name: string;
  description: string | null;
}

async function getAll(): Promise<ApiResponse<IAssetType[]>> {
  const res = await axiosProvider
    .getInstance()
    .get(api("catalogs/asset-types"));
  return res.data;
}

async function create(
  name: string,
  description: string | undefined,
): Promise<ApiResponse<boolean>> {
  const res = await axiosProvider
    .getInstance()
    .post(api("catalogs/asset-types"), {
      name: name,
      description: description,
    });
  return res.data;
}

async function remove(id: string): Promise<ApiResponse<boolean>> {
  const res = await axiosProvider
    .getInstance()
    .delete(api(`catalogs/asset-types/${id}`));
  return res.data;
}

const assetTypeService = { getAll, create, remove };

export default assetTypeService;
