import { useEffect, useState } from "react";
import AssetScheduleGantt from "../components/AssetScheduleGantt";
import { useAppContext } from "../contexts/app.context";
import assetScheduleService, {
  AssetScheduleModelView,
} from "../services/assetSchedule.service";

export default function TimelineAssets() {
  const { metaData } = useAppContext();

  const [assetSchedules, setAssetSchedules] = useState<
    AssetScheduleModelView[]
  >([]);

  const refresh = async () => {
    try {
      const res = await assetScheduleService.getAll();
      if (res.isSuccess)
        setAssetSchedules(res.data.filter((x) => x.isPublish === true));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <AssetScheduleGantt
      schedules={assetSchedules}
      assets={metaData.assets}
      assetTypes={metaData.assetTypes}
    />
  );
}
