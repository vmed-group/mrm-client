import { axiosProvider } from "@canes/mfe-app-core";
import { api } from "./config.service";

async function checkMod(): Promise<boolean> {
  const res = await axiosProvider
    .getInstance()
    .get(api("user-roles/MOD_ROLE/check-permission"));
  return res.data;
}

async function checkManager(): Promise<boolean> {
  const res = await axiosProvider
    .getInstance()
    .get(api("user-roles/MANAGER_ROLE/check-permission"));
  return res.data;
}

const userRoleService = { checkMod, checkManager };

export default userRoleService;
