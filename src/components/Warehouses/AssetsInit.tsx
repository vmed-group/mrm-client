import { Button, Drawer, Form, Input, Select, Space } from "antd";
import { useState } from "react";
import { useAppContext } from "../../contexts/app.context";
import { useForm } from "antd/es/form/Form";
import warehouseService, {
  WarehouseTicketInitModel,
} from "../../services/warehouse.service";
import { LuCircleMinus, LuPlus } from "react-icons/lu";

type Props = {
  onRefresh: () => void;
};

export default function AssetInit({ onRefresh }: Props) {
  const { addAutoAlert, metaData } = useAppContext();

  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form] = useForm<WarehouseTicketInitModel>();

  const toggle = () => {
    setOpen(!open);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const data = form.getFieldsValue();
      const result = await warehouseService.initAsset(data);
      if (result.isSuccess) {
        onRefresh();
        form.resetFields();
        toggle();
      } else addAutoAlert(result.message, "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={toggle}>Nhập mới</Button>
      <Drawer
        title="Nhập mới"
        width={1000}
        open={open}
        onClose={toggle}
        extra={[
          <Button loading={loading} disabled={loading} onClick={handleSubmit}>
            Save
          </Button>,
        ]}
      >
        <Form disabled={loading} form={form} layout="vertical" size="small">
          <Form.Item label="Mô tả" name="description">
            <Input />
          </Form.Item>
          <Form.Item label="Khu vực" name="regionId">
            <Select
              options={metaData.regions.map((region) => ({
                value: region.id,
                label: region.name,
              }))}
              showSearch
            />
          </Form.Item>

          <Form.List name="assets">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{ display: "flex", marginBottom: 8 }}
                    align="baseline"
                  >
                    <Form.Item
                      {...restField}
                      name={[name, "serialNo"]}
                      rules={[
                        { required: true, message: "Missing serial number" },
                      ]}
                    >
                      <Input placeholder="Serial Number" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, "description"]}
                      rules={[
                        { required: true, message: "Missing description" },
                      ]}
                    >
                      <Input placeholder="Description" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, "typeId"]}
                      rules={[{ required: true, message: "Missing type" }]}
                    >
                      <Select
                        placeholder="Type"
                        showSearch
                        options={metaData.assetTypes.map((type) => {
                          return {
                            label: type.name,
                            value: type.id,
                          };
                        })}
                      />
                    </Form.Item>
                    <LuCircleMinus onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<LuPlus />}
                  >
                    Add field
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>
        </Form>
      </Drawer>
    </>
  );
}
