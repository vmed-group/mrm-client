import { axiosProvider } from "@canes/mfe-app-core";
import { api, ApiResponse } from "./config.service";

type TableName = "assets" | "asset-types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getByTable(tableName: TableName): Promise<ApiResponse<any>> {
  const res = await axiosProvider.getInstance().get(api(`trash/${tableName}`));
  return res.data;
}

async function restore(
  tableName: TableName,
  id: string,
): Promise<ApiResponse<boolean>> {
  const res = await axiosProvider
    .getInstance()
    .put(api(`trash/${tableName}/${id}/restore`));
  return res.data;
}

const trashService = { getByTable, restore };

export default trashService;
