import { Typography } from "antd";
import { useNavigate } from "react-router-dom";
import config from "../config";
import AssetScheduleType from "../constants/AssetScheduleType";

type Props = {
  refId: string;
  type: AssetScheduleType;
};

export default function SourceRefId({ refId, type }: Props) {
  const navigate = useNavigate();
  const handOpen = () => {
    if (refId === undefined) return;
    if (type === AssetScheduleType.PLAN)
      navigate(`/${config.ClientId}/plannings/${refId}`);
  };
  return (
    <>
      {refId && <Typography.Link onClick={handOpen}>Sự kiện</Typography.Link>}
    </>
  );
}
