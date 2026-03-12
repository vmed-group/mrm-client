import { axiosProvider } from "@canes/mfe-app-core";
import { api, ApiResponse, PromiseResponse } from "./config.service";

export interface IParty {
  id: string;
  name: string;
  description: string | null;
  partyType: 10 | 20;
  contacts: IContact[];
  departments: IDepartment[];
}

export interface IDepartment {
  name: string;
  description: string | null;
}

export interface IContact {
  name: string;
  description: string;
  email: string;
  phoneNumber: string;
  departmentId: string;
}

export type PartyCreateOrUpdateModel = {
  name: string;
  description: string | null;
  partyType: 10 | 20;
};

async function getAll(): PromiseResponse<IParty[]> {
  const res = await axiosProvider.getInstance().get(api("catalogs/parties"));
  return res.data;
}

async function create(
  model: PartyCreateOrUpdateModel,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api("catalogs/parties"), model);
  return res.data;
}

async function update(
  id: string,
  model: PartyCreateOrUpdateModel,
): Promise<ApiResponse<boolean>> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`catalogs/parties/${id}`), model);
  return res.data;
}

async function remove(id: string): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .delete(api(`catalogs/parties/${id}`));
  return res.data;
}

const partyService = { getAll, create, update, remove };

export default partyService;
