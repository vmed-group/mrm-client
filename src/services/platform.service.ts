import { axiosProvider } from "@canes/mfe-app-core";
import { api } from "./config.service";

async function getServiceVersion(): Promise<string> {
  const res = await axiosProvider.getInstance().get(api("meta-data/version"));
  return res.data;
}

const platformService = { getServiceVersion };

export default platformService;
