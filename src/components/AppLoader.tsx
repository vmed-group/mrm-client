import { useEffect } from "react";
import { useAppContext } from "../contexts/app.context";

export default function AppLoader() {
  const { refreshMetaData } = useAppContext();
  useEffect(() => {
    refreshMetaData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
