// import { useEffect, useState } from "react";
// import { useAppContext } from "../../contexts/app.context";
// import PlanningDashboard from "../../components/Plannings/PlanningDashboard";
// import planningService, { IPlanning } from "../../services/planning.service";

// export default function Timeline() {
//   const [loading, setLoading] = useState(false);
//   const { setScreenInfo, addAutoAlert } = useAppContext();

//   const [dataSource, setDataSource] = useState<IPlanning[]>([]);

//   const refresh = async () => {
//     setLoading(true);
//     try {
//       const data = await planningService.getAll();
//       if (data.isSuccess) setDataSource(data.data);
//       else addAutoAlert(data.message, "error");
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setScreenInfo({ title: "Timeline" });
//     refresh();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   return (
//     <>
//       <PlanningDashboard loading={loading} data={dataSource} />
//     </>
//   );
// }
