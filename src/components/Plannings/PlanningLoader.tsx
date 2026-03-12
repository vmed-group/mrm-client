import { useParams } from "react-router-dom";
import { usePlanningContext } from "../../contexts/planning.context";
import { useAppContext } from "../../contexts/app.context";
import planningService from "../../services/planning.service";
import { useEffect } from "react";

export default function PlanningLoader() {
  const { id } = useParams();
  const { setScreenInfo, addAutoAlert } = useAppContext();
  const { setPlanning, setLoading } = usePlanningContext();

  const refresh = async () => {
    if (id === undefined) return;
    setLoading(true);
    try {
      const result = await planningService.getById(id);
      setPlanning(result.data);
      setScreenInfo({
        title: "Chi tiết kế hoạch",
        // onBack không hardcode nữa — main_layout tự xử lý qua location.state.from
        // Fallback về "plannings" vẫn được giữ ở planning_context cho trường hợp vào thẳng URL
      });
    } catch (error) {
      console.log(error);
      addAutoAlert("Lỗi tải dữ liệu", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return null;
}
