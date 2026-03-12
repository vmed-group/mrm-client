import type { IModule } from "@canes/mfe-app-core";

const planningRoute: IModule[] = [
  {
    path: "plannings",
    name: "Quản lý kế hoạch",
    order: 1,
    menu: [
      {
        path: "",
        name: "Kế hoạch",
        order: 0,
        menu: [],
      },
    ],
  },
];

export default planningRoute;
