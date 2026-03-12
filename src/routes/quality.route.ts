import type { IModule } from "@canes/mfe-app-core";

const qualityRoute: IModule[] = [
  {
    path: "quality",
    name: "Quản lý chất lượng",
    order: 3,
    menu: [
      {
        path: "tickets",
        name: "Phiếu kiểm tra",
        order: 0,
        menu: [],
      },
    ],
  },
];

export default qualityRoute;
