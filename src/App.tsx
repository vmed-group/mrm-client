import { axiosProvider, IPlatform } from "@canes/mfe-app-core";
import axiosBuilder from "@canes/mfe-app-core/dist/axiosBuilder";
import { useEffect, useState } from "react";
import GlobalStyle from "./contexts/globalStyle";
import AppContextProvider from "./contexts/app.context";
import { Route, Routes } from "react-router-dom";
// import MainLayout from "./layouts/main.layout";
import appSetting from "../package.json";
import platformService from "./services/platform.service";
import adminRoute from "./routes/admin.route";
import MainLayout from "./layouts/main.layout";
import AssetTypes from "./pages/admin/AssetTypes";
import Trash from "./pages/admin/Trash";
import Parties from "./pages/admin/Parties";
import warehouseRoute from "./routes/warehouse.route";
import Assets from "./pages/warehouse/Assets";
import WarehouseTickets from "./pages/warehouse/Tickets";
import Regions from "./pages/admin/Regions";
import AppLoader from "./components/AppLoader";
import Plannings from "./pages/planning/Plannings";
import planningRoute from "./routes/planning.route";
import userRoute from "./routes/user.route";
import Dashboard from "./pages/Dashboard";
import Timeline from "./pages/planning/Timeline";
import Planning from "./pages/planning/Planning";
import TimelineAssets from "./pages/TimelineAssets";
import qualityRoute from "./routes/quality.route";
import TestLayout from "./pages/quality/Test";
// import userRoute from "./routes/user.route";
// import adminRoute from "./routes/admin.route";
// import userRoleService from "./services/userRole.service";

type Props = {
  platformContext: IPlatform;
};

export default function App({ platformContext }: Props) {
  axiosProvider.setInstance(
    axiosBuilder.getInstance(platformContext.apiHostName),
  );

  const [loading, setLoading] = useState(true);
  // const [isMod, setIsMod] = useState(false);

  const pushAppInfo = async () => {
    try {
      const appVersion = appSetting.version;
      const serviceVersion = await platformService.getServiceVersion();

      window.dispatchEvent(
        new CustomEvent("vmis.platform.app", {
          detail: { appVersion: appVersion, serviceVersion: serviceVersion },
        }),
      );
    } catch (error) {
      console.log(error);
    }
  };

  const checkPermission = async () => {
    setLoading(true);
    try {
      // const mod = await userRoleService.checkMod();
      // setIsMod(mod);
      // if (mod) platformContext.setMenus([...userRoute, ...adminRoute]);
      // else platformContext.setMenus([...userRoute]);
      platformContext.setMenus([
        ...userRoute,
        ...adminRoute,
        ...warehouseRoute,
        ...planningRoute,
        ...qualityRoute,
      ]);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    pushAppInfo();
    checkPermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GlobalStyle>
      {!loading && (
        <>
          <AppContextProvider platformContext={platformContext}>
            <AppLoader />
            <Routes>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="mrm" element={<Dashboard />} />
                <Route path="mrm/timeline" element={<Timeline />} />
                <Route path="mrm/asset" element={<TimelineAssets />} />

                <Route path="plannings">
                  <Route index element={<Plannings />} />
                  <Route path=":id" element={<Planning />} />
                </Route>

                <Route path="warehouse">
                  <Route path="assets" element={<Assets />} />
                  <Route path="tickets" element={<WarehouseTickets />} />
                </Route>

                <Route path="quality">
                  <Route path="tickets" element={<TestLayout />} />
                </Route>

                <Route path="admin">
                  <Route path="regions" element={<Regions />} />
                  <Route path="product-types" element={<AssetTypes />} />
                  <Route path="parties" element={<Parties />} />
                  <Route path="trash" element={<Trash />} />
                </Route>
              </Route>
            </Routes>
          </AppContextProvider>
        </>
      )}
    </GlobalStyle>
  );
}
