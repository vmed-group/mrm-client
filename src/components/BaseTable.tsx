/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Table, Input, Flex, TableProps } from "antd";
import { SearchProps } from "antd/es/input";

interface BaseTableProps<T> extends TableProps<T> {
  actionComponents?: React.ReactNode;
  onCustomSearch?: (value: string) => void;
  searchPlaceholder?: string;
}

export default function BaseTable<T extends object>({
  columns,
  dataSource = [],
  actionComponents,
  onCustomSearch,
  searchPlaceholder = "Tìm kiếm...",
  loading,
  rowKey = "id",
  scroll,
  ...props
}: BaseTableProps<T>) {
  const [displayData, setDisplayData] = useState<T[]>([]);
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    if (!searchValue || onCustomSearch) {
      setDisplayData(dataSource as T[]);
    } else {
      handleClientSideFilter(searchValue, dataSource as T[]);
    }
  }, [dataSource, onCustomSearch]);

  const handleClientSideFilter = (text: string, source: T[]) => {
    if (!text) {
      setDisplayData(source);
      return;
    }
    const lowerText = text.toLowerCase();
    const filtered = source.filter((record) =>
      Object.values(record).some((val) =>
        String(val).toLowerCase().includes(lowerText),
      ),
    );
    setDisplayData(filtered);
  };

  const onSearch: SearchProps["onSearch"] = (value) => {
    setSearchValue(value);
    if (onCustomSearch) {
      onCustomSearch(value);
    } else {
      handleClientSideFilter(value, dataSource as T[]);
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    if (!onCustomSearch) {
      handleClientSideFilter(value, dataSource as T[]);
    }
    if (value === "") {
      if (onCustomSearch) onCustomSearch("");
      else setDisplayData(dataSource as T[]);
    }
  };

  // Inject whiteSpace: nowrap vào tất cả columns, trừ khi column tự định nghĩa
  const normalizedColumns = columns?.map((col) => ({
    ...col,
    onCell: (record: T, index?: number) => {
      const original = (col as any).onCell?.(record, index) ?? {};
      return {
        ...original,
        style: {
          whiteSpace: "nowrap",
          ...original.style, // cho phép column override lại
        },
      };
    },
  }));

  return (
    <Flex vertical gap={12}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
        <div style={{ flex: "0 0 300px", maxWidth: "100%" }}>
          <Input.Search
            placeholder={searchPlaceholder}
            onSearch={onSearch}
            onChange={onInputChange}
            allowClear
          />
        </div>
        <Flex gap={8} align="center">
          {actionComponents}
        </Flex>
      </Flex>

      <Table
        bordered
        size="small"
        rowKey={rowKey}
        loading={loading}
        columns={normalizedColumns}
        dataSource={displayData}
        scroll={{ x: "max-content", ...scroll }}
        {...props}
      />
    </Flex>
  );
}
