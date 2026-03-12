import { useEffect, useState } from "react";
import assetTypeService, { IAssetType } from "../../services/assetType.service";
import { useAppContext } from "../../contexts/app.context";
import { Button, Form, Input, Modal, Space } from "antd";
import { ColumnsType } from "antd/es/table";
import BaseTable from "../../components/BaseTable";
import DeleteButton from "../../components/DeleteButton";

const columns = (refresh: () => void): ColumnsType<IAssetType> => [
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
        <DeleteButton
          onDelete={() => assetTypeService.remove(record.id)}
          onSuccess={refresh}
        />
      </Space>
    ),
  },
];

export default function AssetTypes() {
  const { setScreenInfo } = useAppContext();

  const [isLoading, setIsLoading] = useState(false);
  const [dataSource, setDataSource] = useState<IAssetType[]>([]);

  const refresh = async () => {
    try {
      setIsLoading(false);
      const result = await assetTypeService.getAll();
      if (result.isSuccess) setDataSource(result.data);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setScreenInfo({ title: "Loại sản phẩm" });
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <BaseTable
      loading={isLoading}
      dataSource={dataSource}
      actionComponents={[<CreateAssetType onRefresh={refresh} />]}
      columns={columns(refresh)}
    />
  );
}

type Props = {
  onRefresh: () => void;
};

function CreateAssetType({ onRefresh }: Props) {
  const { addAutoAlert } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);

  const [form] = Form.useForm<{
    name: string;
    description: string;
  }>();

  const toggleCreate = () => {
    form.resetFields();
    setOpenCreate(!openCreate);
  };

  const onReset = () => {
    form.resetFields();
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      const data = form.getFieldsValue();
      const result = await assetTypeService.create(
        data.name,
        data.description ?? "",
      );
      addAutoAlert(result.message, result.isSuccess ? "success" : "error");
      if (result.isSuccess) {
        toggleCreate();
        onRefresh();
      }
      form.focusField("name");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={toggleCreate}>Thêm mới</Button>
      <Modal
        title="Create"
        open={openCreate}
        closable
        onCancel={toggleCreate}
        footer={[
          <Button type="primary" htmlType="submit">
            Submit
          </Button>,
          <Button htmlType="button" onClick={onReset}>
            Reset
          </Button>,
        ]}
      >
        <Form disabled={loading} form={form} onFinish={handleCreate}>
          <Form.Item name="name">
            <Input />
          </Form.Item>
          <Form.Item name="description">
            <Input />
          </Form.Item>
          <Button hidden htmlType="submit"></Button>
        </Form>
      </Modal>
    </>
  );
}
