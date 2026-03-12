import { useEffect, useState } from "react";
import BaseTable from "../../components/BaseTable";
import { useAppContext } from "../../contexts/app.context";
import { ColumnType } from "antd/es/table";
import { Space, Typography } from "antd";
import moment from "moment";
import { IUser } from "@canes/mfe-app-core";
import { IAssetType } from "../../services/assetType.service";
import assetService, { IAsset } from "../../services/asset.service";

const columns = (
  // refresh: () => void,
  type: IAssetType[],
  users: IUser[],
): ColumnType<IAsset>[] => {
  return [
    {
      title: "Thiết bị",
      dataIndex: "typeId",
      key: "id",
      render: (value) => (
        <Typography.Text>
          {type.find((t) => t.id === value)?.name || "Không xác định"}
        </Typography.Text>
      ),
    },
    {
      title: "Serial No",
      dataIndex: "serialNo",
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

export default function Assets() {
  const { setScreenInfo, addAutoAlert, users, metaData } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<IAsset[]>([]);

  const refresh = async () => {
    try {
      setLoading(true);
      const data = await assetService.getAll();
      if (data.isSuccess) setDataSource(data.data);
      else addAutoAlert(data.message, "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setScreenInfo({ title: "Thiết bị" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseTable
        loading={loading}
        dataSource={dataSource}
        columns={columns(metaData.assetTypes, users)}
      />
    </>
  );
}
