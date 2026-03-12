import { axiosProvider } from "@canes/mfe-app-core";
import { api, ApiResponse, PromiseResponse } from "./config.service";

export interface IRegion {
  id: string;
  name: string;
  description: string | null;
}

export type RegionCreateOrUpdateModel = {
  name: string;
  description: string | null;
};

async function getAll(): PromiseResponse<IRegion[]> {
  const res = await axiosProvider.getInstance().get(api("catalogs/regions"));
  return res.data;
}

async function create(
  model: RegionCreateOrUpdateModel,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api("catalogs/regions"), model);
  return res.data;
}

async function update(
  id: string,
  model: RegionCreateOrUpdateModel,
): Promise<ApiResponse<boolean>> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`catalogs/regions/${id}`), model);
  return res.data;
}

async function remove(id: string): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .delete(api(`catalogs/regions/${id}`));
  return res.data;
}

const regionService = { getAll, create, update, remove };

export default regionService;
