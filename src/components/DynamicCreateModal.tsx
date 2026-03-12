/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { Button, Modal, Form, Input } from "antd";
import { Rule } from "antd/es/form";
import { useAppContext } from "../contexts/app.context";

export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  data?: T;
}

export interface FieldConfig<T> {
  name: keyof T;
  label: string;
  rules?: Rule[];
  component?: React.ReactNode;
  initialValue?: any;
}

interface Props<T> {
  title: string;
  triggerText?: string;
  fields: FieldConfig<T>[];
  onRefresh: () => void;
  onCreate: (model: T) => Promise<ApiResponse<any>>;
}

export function DynamicCreateModal<T extends object>({
  title,
  triggerText = "Thêm mới",
  fields,
  onRefresh,
  onCreate,
}: Props<T>) {
  const { addAutoAlert } = useAppContext();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const toggleOpen = () => {
    if (!open) form.resetFields();
    setOpen(!open);
  };

  const handleFinish = async (values: T) => {
    try {
      setLoading(true);
      const result = await onCreate(values);

      if (result?.isSuccess) {
        addAutoAlert(result.message || "Thành công", "success");
        toggleOpen();
        onRefresh();
      } else {
        addAutoAlert(result?.message || "Có lỗi xảy ra", "error");
      }
    } catch (error) {
      console.error(error);
      addAutoAlert("Lỗi hệ thống", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button type="primary" onClick={toggleOpen}>
        {triggerText}
      </Button>
      <Modal
        title={title}
        open={open}
        onCancel={toggleOpen}
        footer={[
          <Button key="cancel" onClick={() => form.resetFields()}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={() => form.submit()}
          >
            Lưu
          </Button>,
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          disabled={loading}
        >
          {fields.map((field) => (
            <Form.Item
              key={field.name as string}
              name={field.name as string}
              label={field.label}
              rules={field.rules}
              initialValue={field.initialValue}
            >
              {field.component || <Input />}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </>
  );
}
