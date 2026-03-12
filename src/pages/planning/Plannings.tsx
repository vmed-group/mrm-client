import { useEffect, useState } from "react";
import { useAppContext } from "../../contexts/app.context";
import planningService, {
  PlanningViewModel,
} from "../../services/planning.service";
import BaseTable from "../../components/BaseTable";
import { IUser } from "@canes/mfe-app-core";
import { ColumnType } from "antd/es/table";
import { Button, Space, Tooltip, Typography } from "antd";
import moment from "moment";
import PlanningCreate from "../../components/Plannings/PlanningCreate";
import { useNavigate } from "react-router-dom";
import config from "../../config";
import formatVNMoney from "../../utils/formatVNMoney";
import { GetDisplayTime } from "../../constants/PlanningTimeType";

const columns = (
  users: IUser[],
  onClick: (id: string) => void,
): ColumnType<PlanningViewModel>[] => {
  return [
    {
      title: "Tên",
      dataIndex: "name",
      render: (value, r) => (
        <Typography.Link onClick={() => onClick(r.id)}>{value}</Typography.Link>
      ),
      onCell: () => {
        return { style: { whiteSpace: "normal", maxWidth: 280 } };
      },
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      render: (value, r) => (
        <Tooltip title={value}>
          <Typography.Text>
            {value?.slice(0, 100)}
            {r.description && r.description.length > 100 ? "..." : ""}
          </Typography.Text>
        </Tooltip>
      ),
      onCell: () => {
        return { style: { whiteSpace: "normal", maxWidth: 280 } };
      },
    },
    {
      dataIndex: "budget",
      title: "Budget",
      render: (value) => (
        <Typography.Text>{formatVNMoney(value)} VND</Typography.Text>
      ),
    },
    {
      title: "Thời gian thực hiện",
      dataIndex: "timeWorking",
      render: (_, r) => (
        <Typography.Text>
          {GetDisplayTime(r.startAt, r.endAt, r.timeType)}
        </Typography.Text>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (value) => (
        <Typography.Text>
          {moment(value).format("DD [thg] MM, YYYY")}
        </Typography.Text>
      ),
    },
    {
      title: "Người tạo",
      dataIndex: "createdBy",
      key: "createdBy",
      render: (value) => (
        <Typography.Text>
          {users.find((u) => u.id === value)?.displayName || "Không xác định"}
        </Typography.Text>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, r) => (
        <Space>
          <Button size="small" onClick={() => onClick(r.id)}>
            View
          </Button>
        </Space>
      ),
    },
  ];
};

export default function Plannings() {
  const navigate = useNavigate();

  const { setScreenInfo, addAutoAlert, users } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<PlanningViewModel[]>([]);

  const handleClick = (id: string) => {
    navigate(`/${config.ClientId}/plannings/${id}`);
  };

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

  useEffect(() => {
    setScreenInfo({ title: "Kế hoạch" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseTable
        loading={loading}
        dataSource={dataSource}
        columns={columns(users, handleClick)}
        actionComponents={[<PlanningCreate onRefresh={refresh} />]}
      />
    </>
  );
}
