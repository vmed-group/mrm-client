import type { IModule } from "@canes/mfe-app-core";

const userRoute: IModule[] = [
  {
    path: "mrm",
    name: "",
    order: 0,
    menu: [
      {
        path: "",
        name: "Dashboard",
        order: 0,
        menu: [],
      },
      {
        path: "timeline",
        name: "Timeline",
        order: 1,
        menu: [],
      },
      {
        path: "asset",
        name: "Asset",
        order: 1,
        menu: [],
      },
    ],
  },
];

export default userRoute;
