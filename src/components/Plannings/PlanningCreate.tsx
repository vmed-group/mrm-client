import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Segmented,
  Select,
} from "antd";
import { useForm } from "antd/es/form/Form";
import { useState } from "react";
import planningService, {
  PlanningCreateOrUpdateModel,
} from "../../services/planning.service";
import PlanningTimeType, {
  GetPickerType,
} from "../../constants/PlanningTimeType";
import dayjs, { OpUnitType } from "dayjs";
import { useAppContext } from "../../contexts/app.context";
import filterOption from "../../utils/filterByOption";

type DataForm = PlanningCreateOrUpdateModel & {
  timeRange: [dayjs.Dayjs, dayjs.Dayjs] | null;
};

type Props = {
  onRefresh: () => void;
};

export default function PlanningCreate({ onRefresh }: Props) {
  const { addAutoAlert, users } = useAppContext();

  const [open, setOpen] = useState(false);
  const [form] = useForm<DataForm>();

  const selectedTimeType = Form.useWatch("timeType", form);

  const toggle = () => {
    setOpen(!open);
  };

  const onFinish = async (values: DataForm) => {
    try {
      const { timeRange, timeType, ...rest } = values;
      if (timeRange && timeRange.length === 2) {
        const [startRaw, endRaw] = timeRange;

        // Xác định unit dựa trên timeType
        const pickerType = GetPickerType(timeType);

        // Lấy startOf của phần tử đầu tiên và endOf của phần tử cuối cùng
        const startDate = startRaw
          .startOf(pickerType as OpUnitType)
          .format("YYYY-MM-DDTHH:mm:ss.SSS");
        const endDate = endRaw
          .locale("vi")
          .endOf(pickerType as OpUnitType)
          .format("YYYY-MM-DDTHH:mm:ss.SSS");

        const submitData: PlanningCreateOrUpdateModel = {
          ...rest,
          timeType,
          startAt: startDate,
          endAt: endDate,
        };

        const res = await planningService.create(submitData);
        if (res.isSuccess) {
          onRefresh();
          addAutoAlert(res.message, "success");
          toggle();
          form.resetFields();
        } else addAutoAlert(res.message, "error");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Button onClick={toggle}>Create</Button>
      <Modal
        open={open}
        onCancel={toggle}
        onOk={onRefresh}
        closable
        footer={null}
      >
        <Form form={form} layout="vertical" size="small" onFinish={onFinish}>
          <Form.Item name="name" label="Name">
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input />
          </Form.Item>
          <Form.Item name="budget" label="Budget">
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="timeType" label="Time Type">
            <Segmented
              options={[
                { label: "Ngày", value: PlanningTimeType.DATE_RANGE },
                { label: "Tuần", value: PlanningTimeType.WEEK_OF_MONTH },
                { label: "Tháng", value: PlanningTimeType.MONTH_OF_YEAR },
                { label: "Quý", value: PlanningTimeType.QUARTER_OF_YEAR },
              ]}
            />
          </Form.Item>

          <Form.Item name="timeRange" label="Time Range">
            <DatePicker.RangePicker picker={GetPickerType(selectedTimeType)} />
          </Form.Item>

          <Form.Item name="ownerId" label="Owner">
            <Select
              filterOption={filterOption}
              options={users.map((u) => ({
                label: u.displayName,
                value: u.id,
              }))}
              showSearch
            />
          </Form.Item>

          <Button htmlType="submit">Submit</Button>
        </Form>
      </Modal>
    </>
  );
}
