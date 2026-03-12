import {
  initialUserInfo,
  useWindowSize,
  type DeviceType,
  type IAlert,
  type IPlatform,
  type IUser,
} from "@canes/mfe-app-core";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type PropsWithChildren,
} from "react";
import userService from "../services/user.service";
import { AutoAlertType } from "../components/AutoAlert";
import { IMetaData, MetaDataInit } from "./type";
import regionService from "../services/region.service";
import assetTypeService from "../services/assetType.service";
import partyService from "../services/party.service";
import assetService from "../services/asset.service";

type Props = PropsWithChildren & {
  platformContext: IPlatform;
};

type ScreenInfo = {
  title: React.ReactNode;
  action?: React.ReactNode;
  onBack?: string;
  goHome?: boolean;
};

export interface IAutoAlertItem {
  id: string;
  message: string;
  type: AutoAlertType;
  duration?: number;
  debug?: boolean;
}

interface AppStore {
  loading: boolean;
  setLoading: (loading: boolean) => void;

  alert: IAlert;

  screenInfo: ScreenInfo | undefined;
  setScreenInfo: (screenInfo: ScreenInfo | undefined) => void;

  deviceType: DeviceType;

  me: IUser;
  users: IUser[];
  clearUsers: () => void;

  autoAlerts: IAutoAlertItem[];
  addAutoAlert: (
    message: string,
    type: AutoAlertType,
    duration?: number,
    debug?: boolean,
  ) => void;
  removeAutoAlert: (id: string) => void;

  metaData: IMetaData;
  refreshMetaData: (type?: "region" | "asset-type" | "party" | "asset") => void;
}

export const AppContext = createContext<AppStore>({
  loading: false,
  setLoading: () => {},
  alert: {} as IAlert,

  screenInfo: undefined,
  setScreenInfo: () => {},

  deviceType: "desktop",

  me: initialUserInfo,
  users: [],
  clearUsers: () => {},

  // Giá trị mặc định mới
  autoAlerts: [],
  addAutoAlert: () => {},
  removeAutoAlert: () => {},

  metaData: MetaDataInit,
  refreshMetaData: () => {},
});

export default function AppContextProvider({
  children,
  platformContext,
}: Props) {
  const windowsSize = useWindowSize();

  const [loading, setLoading] = useState(false);
  const [screenInfo, setScreenInfo] = useState<ScreenInfo | undefined>(
    undefined,
  );

  const [deviceType, setDeviceType] = useState<DeviceType>(
    windowsSize.width > 768 ? "desktop" : "mobile",
  );

  const [users, setUsers] = useState<IUser[]>([]);

  const [autoAlerts, setAutoAlerts] = useState<IAutoAlertItem[]>([]);

  const [metaData, setMetaData] = useState<IMetaData>(MetaDataInit);

  const setScreenInfoHandler = (screenInfo: ScreenInfo | undefined) => {
    setScreenInfo(screenInfo);
  };

  const clearUsers = async () => {
    try {
      setLoading(true);
      setUsers(await userService.getAll());
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const refreshMetaData = async (
    type?: "region" | "asset-type" | "party" | "asset",
  ) => {
    try {
      setLoading(true);
      switch (type) {
        case "region":
          setMetaData({
            ...metaData,
            regions: (await regionService.getAll()).data,
          });
          break;
        case "asset-type":
          setMetaData({
            ...metaData,
            assetTypes: (await assetTypeService.getAll()).data,
          });
          break;
        case "party":
          setMetaData({
            ...metaData,
            parties: (await partyService.getAll()).data,
          });
          break;
        case "asset":
          setMetaData({
            ...metaData,
            assets: (await assetService.getAll()).data,
          });
          break;
        default:
          setMetaData({
            regions: (await regionService.getAll()).data,
            assetTypes: (await assetTypeService.getAll()).data,
            parties: (await partyService.getAll()).data,
            assets: (await assetService.getAll()).data,
          });
          break;
      }
    } catch (error) {
      console.log(error);
      addAutoAlert("Lấy dữ liệu thất bại!", "error");
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      if (users.length === 0) await clearUsers();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const addAutoAlert = useCallback(
    (
      message: string,
      type: AutoAlertType,
      duration?: number,
      debug?: boolean,
    ) => {
      const newAlert: IAutoAlertItem = {
        id: Date.now().toString() + Math.random().toString(36).substring(2),
        message,
        type,
        duration: duration || 3000,
        debug,
      };

      setAutoAlerts((prev) => [...prev, newAlert]);
    },
    [],
  );

  const removeAutoAlert = useCallback((id: string) => {
    setAutoAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  useEffect(() => {
    setDeviceType(windowsSize.width > 768 ? "desktop" : "mobile");
  }, [windowsSize]);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppContext.Provider
      value={{
        loading,
        setLoading,
        alert: platformContext.alert,
        screenInfo,
        setScreenInfo: setScreenInfoHandler,
        deviceType,
        me: platformContext.me,
        users,
        clearUsers,

        autoAlerts,
        addAutoAlert,
        removeAutoAlert,

        metaData,
        refreshMetaData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext);
