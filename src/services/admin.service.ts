import { axiosProvider } from "@canes/mfe-app-core";
import { api } from "./config.service";

async function checkIsAdmin(): Promise<boolean> {
  const res = await axiosProvider.getInstance().get(api("admin/is-admin"));
  return res.data;
}

const adminService = {
  checkIsAdmin,
};

export default adminService;
