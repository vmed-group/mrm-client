import { useEffect } from "react";
import { useAppContext } from "../contexts/app.context";

export default function Dashboard() {
  const { setScreenInfo } = useAppContext();

  useEffect(() => {
    setScreenInfo({ title: "Dashboard" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div>Dashboard</div>;
}
