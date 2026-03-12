import { axiosProvider } from "@canes/mfe-app-core";
import ParticipantRole from "../constants/ParticipantRole";
import { api, PromiseResponse } from "./config.service";

export interface IParticipant {
  id: string;
  userId: string;
  role: ParticipantRole;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  isActive: boolean;
}

async function add(
  planningId: string,
  userId: string,
): PromiseResponse<boolean> {
  const res = await axiosProvider
    .getInstance()
    .post(api(`plannings/${planningId}/participants/${userId}`));
  return res.data;
}

async function remove(planningId: string, userId: string) {
  const res = await axiosProvider
    .getInstance()
    .delete(api(`plannings/${planningId}/participants/${userId}`));
  return res.data;
}

const participantService = { add, remove };

export default participantService;
