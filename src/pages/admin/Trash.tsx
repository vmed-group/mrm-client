import { useEffect, useState } from "react";
import { IAssetType } from "../../services/assetType.service";
import trashService from "../../services/trash.service";
import BaseTable from "../../components/BaseTable";
import { ColumnType } from "antd/es/table";
import { Flex } from "antd";
import ActionButton from "../../components/ActionButton";

const columns = (refresh: () => void): ColumnType<IAssetType>[] => [
  {
    dataIndex: "name",
    key: "name",
    title: "Name",
  },
  {
    dataIndex: "description",
    key: "description",
    title: "Description",
  },
  {
    dataIndex: "action",
    key: "action",
    title: "Action",
    render: (_, record) => (
      <Flex>
        <ActionButton
          size="small"
          onClick={() => trashService.restore("asset-types", record.id)}
          onSuccess={refresh}
        />
      </Flex>
    ),
  },
];

export default function Trash() {
  const [data, setData] = useState<IAssetType[]>([]);

  const refresh = async () => {
    try {
      const result = await trashService.getByTable("asset-types");
      setData(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    refresh();
  }, []);
  return <BaseTable dataSource={data} columns={columns(refresh)} />;
}
