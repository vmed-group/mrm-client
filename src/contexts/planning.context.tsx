import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import planningService, {
  AssetAvailabilityModel,
  IPlanning,
} from "../services/planning.service";
import { useAppContext } from "./app.context";
import PlanningApprovalStatus from "../constants/PlanningApprovalStatus";

const planningInitial: IPlanning = {
  id: "",
  name: "",
  description: "",
  budget: 0,
  startAt: new Date(),
  endAt: new Date(),
  timeType: 0,
  campaignId: "",
  ownerId: "",
  participants: [],
  approvals: [],
  createdAt: new Date(),
  createdBy: "",
  updatedAt: new Date(),
  updatedBy: "",
};

interface PlanningStore {
  loading: boolean;
  setLoading: (loading: boolean) => void;

  planning: IPlanning;
  setPlanning: (planning: IPlanning) => void;
  onRefresh: () => void;

  edit: boolean;
  toggleEdit: () => void;

  approvalStatus: PlanningApprovalStatus;
  assetsAvailability: AssetAvailabilityModel[];
}

const PlanningContext = createContext<PlanningStore>({
  loading: false,
  setLoading: () => {},
  planning: planningInitial,
  setPlanning: () => {},
  onRefresh: () => {},
  edit: false,
  toggleEdit: () => {},

  approvalStatus: PlanningApprovalStatus.NEW,
  assetsAvailability: [],
});

export default function PlanningContextProvider({
  children,
}: PropsWithChildren) {
  const { setScreenInfo, addAutoAlert } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [planning, setPlanning] = useState<IPlanning>(planningInitial);
  const [edit, setEdit] = useState(false);

  const [approvalStatus, setApprovalStatus] = useState<PlanningApprovalStatus>(
    PlanningApprovalStatus.NEW,
  );
  const [assetsAvailability, setAssetsAvailability] = useState<
    AssetAvailabilityModel[]
  >([]);

  const toggleEdit = () => {
    if (!loading) {
      if (planning.id !== "") {
        if (
          edit === false &&
          planning.approvals.find(
            (x) =>
              x.status === PlanningApprovalStatus.APPROVE ||
              x.status === PlanningApprovalStatus.NEW,
          ) !== undefined
        )
          return addAutoAlert(
            "Vui lòng huỷ phê duyệt trước khi sửa",
            "warning",
          );

        setEdit(!edit);
      }
    }
  };

  const setLoadingHandler = (loading: boolean) => {
    setLoading(loading);
  };

  const setPlanningHandler = (planning: IPlanning) => {
    setLoading(false);
    setPlanning(planning);
  };

  const refreshChange = async () => {
    if (planning.id === "") return;
    setApprovalStatus(
      planning.approvals
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 1)[0].status ?? PlanningApprovalStatus.NEW,
    );

    try {
      const res = await planningService.getAvailability(planning.id);
      if (res.isSuccess) {
        setAssetsAvailability(res.data);
      } else {
        addAutoAlert(res.message, "error");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const refresh = async () => {
    if (planning.id === "") return;
    try {
      const res = await planningService.getById(planning.id);
      if (res.isSuccess) {
        setPlanning(res.data);
      } else addAutoAlert(res.message, "error");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    refreshChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planning]);

  useEffect(() => {
    // Đặt fallback onBack="plannings" cho trường hợp user vào thẳng URL /plannings/:id
    // Nếu user navigate từ màn hình khác (có state.from), main_layout sẽ ưu tiên state.from
    setScreenInfo({
      title: "Đang tải...",
      onBack: "plannings",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PlanningContext.Provider
      value={{
        loading,
        setLoading: setLoadingHandler,
        planning,
        setPlanning: setPlanningHandler,
        onRefresh: refresh,
        edit,
        toggleEdit,

        approvalStatus,
        assetsAvailability,
      }}
    >
      {children}
    </PlanningContext.Provider>
  );
}

export const usePlanningContext = () => useContext(PlanningContext);
