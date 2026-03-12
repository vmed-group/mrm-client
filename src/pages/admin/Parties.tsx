import { useEffect } from "react";
import BaseTable from "../../components/BaseTable";
import partyService, {
  IParty,
  PartyCreateOrUpdateModel,
} from "../../services/party.service";
import { ColumnType } from "antd/es/table";
import { useAppContext } from "../../contexts/app.context";
import { Input, Select, Space } from "antd";
import { FieldConfig } from "../../components/DynamicCreateModal";
import { DynamicForm } from "../../components/DynamicForm/DynamicForm";
import DeleteButton from "../../components/DeleteButton";

const formFields: FieldConfig<PartyCreateOrUpdateModel>[] = [
  {
    name: "name",
    label: "Tên đối tượng",
    rules: [{ required: true, message: "Bắt buộc" }],
  },
  {
    name: "partyType",
    label: "Loại",
    rules: [{ required: true }],
    component: (
      <Select placeholder="Chọn loại">
        <Select.Option value={10}>Doanh nghiệp</Select.Option>
        <Select.Option value={20}>Cá nhân</Select.Option>
      </Select>
    ),
  },
  {
    name: "description",
    label: "Mô tả",
    component: <Input.TextArea rows={3} />,
  },
];

const columns = (refresh: () => void): ColumnType<IParty>[] => {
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
          <DynamicForm<PartyCreateOrUpdateModel>
            mode="modal"
            triggerLabel="Sửa"
            title={`Sửa: ${record.name}`}
            initialValues={record}
            fields={formFields}
            onSubmit={(values) => partyService.update(record.id, values)}
            onSuccess={refresh}
          />

          <DeleteButton
            onDelete={() => partyService.remove(record.id)}
            onSuccess={refresh}
          />
        </Space>
      ),
    },
  ];
};

export default function Parties() {
  const { loading, setScreenInfo, refreshMetaData, metaData } = useAppContext();

  const handleSubmit = (values: PartyCreateOrUpdateModel) => {
    return partyService.create(values);
  };

  const refresh = () => {
    refreshMetaData("party");
  };

  useEffect(() => {
    setScreenInfo({ title: "Đối tượng" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseTable
        loading={loading}
        dataSource={metaData.parties}
        columns={columns(refresh)}
        actionComponents={[
          <DynamicForm<PartyCreateOrUpdateModel>
            mode="modal"
            triggerLabel="Thêm mới"
            title="Tạo mới Party"
            fields={formFields}
            onSubmit={handleSubmit}
            onSuccess={refresh}
          />,
        ]}
      />
    </>
  );
}
