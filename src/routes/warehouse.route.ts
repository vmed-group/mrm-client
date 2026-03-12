import type { IModule } from "@canes/mfe-app-core";

const warehouseRoute: IModule[] = [
  {
    path: "warehouse",
    name: "Quản lý kho",
    order: 2,
    menu: [
      {
        path: "tickets",
        name: "Phiếu kho",
        order: 0,
        menu: [],
      },
      {
        path: "assets",
        name: "Sản phẩm",
        order: 1,
        menu: [],
      },
    ],
  },
];

export default warehouseRoute;
