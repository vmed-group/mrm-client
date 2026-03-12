import { useEffect, useState } from "react";
import warehouseService, {
  IWarehouseTicket,
} from "../../services/warehouse.service";
import BaseTable from "../../components/BaseTable";
import { useAppContext } from "../../contexts/app.context";
import { ColumnType } from "antd/es/table";
import { Space, Typography } from "antd";
import AssetInit from "../../components/Warehouses/AssetsInit";
import { GetWarehouseTicketTypeName } from "../../constants/WarehouseTicketType.enum";
import { IRegion } from "../../services/region.service";
import moment from "moment";
import { IUser } from "@canes/mfe-app-core";

const columns = (
  // refresh: () => void,
  regions: IRegion[],
  users: IUser[],
): ColumnType<IWarehouseTicket>[] => {
  return [
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "id",
    },
    {
      title: "Loại phiếu",
      dataIndex: "ticketType",
      render: (type) => (
        <Typography.Text>{GetWarehouseTicketTypeName(type)}</Typography.Text>
      ),
    },
    {
      dataIndex: "sourceRegionId",
      title: "Kho nguồn",
      render: (value) => (
        <Typography.Text>
          {regions.find((r) => r.id === value)?.name || "Không xác định"}
        </Typography.Text>
      ),
    },
    {
      title: "Kho đích",
      dataIndex: "destRegionId",
      render: (value) => (
        <Typography.Text>
          {regions.find((r) => r.id === value)?.name || "Không xác định"}
        </Typography.Text>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (value) => (
        <Typography.Text>
          {moment(value).format("DD [thg] MM, YYYY HH:mm")}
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
      render: () => <Space></Space>,
    },
  ];
};

export default function WarehouseTickets() {
  const { setScreenInfo, addAutoAlert, users, metaData } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<IWarehouseTicket[]>([]);

  const refresh = async () => {
    try {
      setLoading(true);
      const data = await warehouseService.getAll();
      if (data.isSuccess) setDataSource(data.data);
      else addAutoAlert(data.message, "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setScreenInfo({ title: "Phiếu kho" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseTable
        loading={loading}
        dataSource={dataSource}
        columns={columns(metaData.regions, users)}
        actionComponents={[<AssetInit onRefresh={refresh} />]}
      />
    </>
  );
}
