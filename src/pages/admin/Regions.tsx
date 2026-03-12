import { useEffect } from "react";
import BaseTable from "../../components/BaseTable";
import { ColumnType } from "antd/es/table";
import { useAppContext } from "../../contexts/app.context";
import { Input, Space } from "antd";
import { FieldConfig } from "../../components/DynamicCreateModal";
import { DynamicForm } from "../../components/DynamicForm/DynamicForm";
import DeleteButton from "../../components/DeleteButton";
import regionService, {
  IRegion,
  RegionCreateOrUpdateModel,
} from "../../services/region.service";

const formFields: FieldConfig<RegionCreateOrUpdateModel>[] = [
  {
    name: "name",
    label: "Tên khu vực",
    rules: [{ required: true, message: "Bắt buộc" }],
  },
  {
    name: "description",
    label: "Mô tả",
    component: <Input.TextArea rows={3} />,
  },
];

const columns = (refresh: () => void): ColumnType<IRegion>[] => {
  return [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <DynamicForm<RegionCreateOrUpdateModel>
            mode="modal"
            triggerLabel="Sửa"
            title={`Sửa: ${record.name}`}
            initialValues={record}
            fields={formFields}
            onSubmit={(values) => regionService.update(record.id, values)}
            onSuccess={refresh}
          />

          <DeleteButton
            onDelete={() => regionService.remove(record.id)}
            onSuccess={refresh}
          />
        </Space>
      ),
    },
  ];
};

export default function Regions() {
  const { loading, setScreenInfo, refreshMetaData, metaData } = useAppContext();

  const handleSubmit = (values: RegionCreateOrUpdateModel) => {
    return regionService.create(values);
  };

  const handleRefresh = () => {
    refreshMetaData("region");
  };

  useEffect(() => {
    setScreenInfo({ title: "Khu vực" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseTable
        loading={loading}
        dataSource={metaData.regions}
        columns={columns(handleRefresh)}
        actionComponents={[
          <DynamicForm<RegionCreateOrUpdateModel>
            mode="modal"
            triggerLabel="Thêm mới"
            title="Tạo mới khu vực"
            fields={formFields}
            onSubmit={handleSubmit}
            onSuccess={handleRefresh}
          />,
        ]}
      />
    </>
  );
}
