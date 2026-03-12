import type { IModule } from "@canes/mfe-app-core";

const adminRoute: IModule[] = [
  {
    path: "admin",
    name: "Quản trị",
    order: 90,
    menu: [
      {
        path: "regions",
        name: "Khu vực",
        order: 0,
        menu: [],
      },
      {
        path: "parties",
        name: "Đối tượng",
        order: 1,
        menu: [],
      },
      {
        path: "product-types",
        name: "Loại sản phẩm",
        order: 2,
        menu: [],
      },
      {
        path: "trash",
        name: "Thùng rác",
        order: 99,
        menu: [],
      },
    ],
  },
];

export default adminRoute;
