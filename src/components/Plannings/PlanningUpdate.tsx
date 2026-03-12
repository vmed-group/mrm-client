import {
  Button,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Modal,
} from "antd";
import { useEffect, useState } from "react";
import planningService from "../../services/planning.service";
import { useForm } from "antd/es/form/Form";
import { useAppContext } from "../../contexts/app.context";
import dayjs, { Dayjs } from "dayjs";
import { usePlanningContext } from "../../contexts/planning.context";

type DataUpdate = {
  name: string;
  description?: string;
  budget: number;
  startAt: Dayjs;
  endAt: Dayjs;
};

export default function PlanningUpdate() {
  const { addAutoAlert } = useAppContext();
  const { loading, planning, setLoading, onRefresh, edit, toggleEdit } =
    usePlanningContext();
  const [open, setOpen] = useState(false);
  const [form] = useForm<DataUpdate>();

  const toggle = () => {
    setOpen(!open);
  };

  const handleSubmit = async (values: DataUpdate) => {
    if (planning === undefined) return;
    setLoading(true);
    try {
      const res = await planningService.update(planning.id, {
        budget: values.budget,
        description: values.description,
        endAt: values.endAt.format("YYYY-MM-DDTHH:mm:ss.SSS"),
        name: values.name,
        startAt: values.startAt.format("YYYY-MM-DDTHH:mm:ss.SSS"),
        timeType: planning.timeType,
        campaignId: planning.campaignId,
        ownerId: planning.ownerId,
      });
      if (res.data) {
        toggle();
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (planning === undefined) return;
    form.setFieldsValue({
      name: planning.name,
      description: planning.description,
      startAt: dayjs(planning.startAt),
      endAt: dayjs(planning.endAt),
      budget: planning.budget,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planning]);

  return (
    <>
      <Button type="link" size="small" onClick={toggleEdit}>
        Sửa
      </Button>

      {edit && (
        <Button type="link" size="small" onClick={toggle}>
          Cập nhật
        </Button>
      )}
      <Modal
        title="Cập nhật thông tin"
        open={open}
        onCancel={toggle}
        onOk={toggle}
        footer={null}
        closable
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          disabled={loading}
        >
          <Form.Item name="name" label="Tên">
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="startAt" label="Ngày bắt đầu">
            <DatePicker />
          </Form.Item>
          <Form.Item name="endAt" label="Ngày kết thúc">
            <DatePicker />
          </Form.Item>
          <Form.Item name="budget" label="Chi phí dự kiến">
            <InputNumber min={0} />
          </Form.Item>

          <Form.Item>
            <Flex align="center" justify="space-between">
              <Button
                loading={loading}
                type="primary"
                htmlType="submit"
                onClick={toggle}
              >
                Lưu
              </Button>
              <Button danger onClick={toggle}>
                Hủy
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
