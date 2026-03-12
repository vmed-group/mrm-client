import { useEffect, useState } from "react";
import { useAppContext } from "../../contexts/app.context";
import PlanningDashboard from "../../components/Plannings/PlanningDashboard";
import planningService, {
  PlanningViewModel,
} from "../../services/planning.service";
import { LoadMoreParams } from "../../components/GanttChart";

export default function Timeline() {
  const [loading, setLoading] = useState(false);
  const { setScreenInfo, addAutoAlert } = useAppContext();

  const [dataSource, setDataSource] = useState<PlanningViewModel[]>([]);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await planningService.getAll();
      if (data.isSuccess) setDataSource(data.data);
      else addAutoAlert(data.message, "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = async ({ start, end }: LoadMoreParams) => {
    try {
      const data = await planningService.getAll(
        start.toISOString(),
        end.toISOString(),
      );
      if (data.isSuccess) setDataSource([...dataSource, ...data.data]);
      else addAutoAlert(data.message, "error");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    setScreenInfo({ title: "Timeline" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PlanningDashboard
        loading={loading}
        data={dataSource}
        onLoadMore={handleLoadMore}
      />
    </>
  );
}
