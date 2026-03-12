import { axiosProvider, IUser } from "@canes/mfe-app-core";

async function getAll(clear?: boolean): Promise<IUser[]> {
  let url = "v1/u/users";
  if (clear) url += "?clear=5678";
  const res = await axiosProvider.getInstance().get(url);
  return res.data;
}

async function getUser(userId: string): Promise<IUser> {
  const res = await axiosProvider.getInstance().get(`v1/u/users/${userId}`);
  return res.data;
}

const userService = { getAll, getUser };

export default userService;
