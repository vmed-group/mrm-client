import { useEffect, useRef, useState } from "react";
import fileService from "../services/file.service";
import styled from "styled-components";
import { Typography } from "antd";
import { LuX } from "react-icons/lu";

type FileUpload = {
  file: File;
  percent: number;
  uploaded: boolean;
};

export type FileStorageUpload = {
  fileName: string;
  ext: string;
  size: number;
  storageId: string;
};

type Props = {
  onFinish: (file: FileStorageUpload | undefined) => void;
  allowClear?: boolean;
};

export default function UploadFile({ onFinish, allowClear = false }: Props) {
  const refInputUpload = useRef<HTMLInputElement>(null);
  const [fileUpload, setFileUpload] = useState<FileUpload | undefined>(
    undefined,
  );

  const [message, setMessage] = useState<string | undefined>(undefined);

  const handleClear = () => {
    setMessage(undefined);
    setFileUpload(undefined);
    if (refInputUpload.current) {
      refInputUpload.current.value = "";
      refInputUpload.current.files = null;
    }
    onFinish(undefined);
  };

  const handleUpload = async (f: FileUpload | undefined) => {
    if (f !== undefined && f.percent === 0)
      try {
        const storageId = await fileService.upload(f.file, {
          onProgress: (percent) => {
            setFileUpload((pre) => {
              if (pre === undefined) return undefined;
              return {
                ...pre,
                percent: percent * 100,
              };
            });
          },
        });
        if (storageId !== null)
          onFinish({
            fileName: f.file.name,
            ext: f.file.name.split(".").pop() ?? "",
            storageId: storageId,
            size: f.file.size,
          });
      } catch (error) {
        console.log(error);
      }
  };

  useEffect(() => {
    handleUpload(fileUpload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileUpload]);

  return (
    <Stl.Wrap>
      <Stl.Content>
        {fileUpload === undefined && (
          <Typography.Link
            onClick={() => {
              refInputUpload.current?.click();
            }}
          >
            Thêm tệp đính kèm
          </Typography.Link>
        )}
        <Typography.Text>{fileUpload?.file.name}</Typography.Text>
        <Typography.Text>{message}</Typography.Text>
        {allowClear && fileUpload && (
          <Stl.Clear>
            <LuX onClick={handleClear} />
          </Stl.Clear>
        )}
        <input
          ref={refInputUpload}
          hidden
          type="file"
          accept=".pdf,.docx,.xlsx,.zip"
          onChange={(e) => {
            e.preventDefault();
            if (e.currentTarget.files) {
              const _files = e.currentTarget.files;
              const file = _files[0];
              if (file.size <= 100 * (1000 * 1000)) {
                setFileUpload({
                  file: file,
                  percent: 0,
                  uploaded: false,
                });
              } else {
                setMessage("Cannot upload file lagger 100 megabyte!");
              }

              e.target.value = "";
            }
          }}
        />
      </Stl.Content>
      {fileUpload && <Stl.Progress $percent={fileUpload.percent} />}
    </Stl.Wrap>
  );
}

const Stl = {
  Wrap: styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    height: fit-content;
    border-radius: 6px;
    border: 1px solid #dbdbdb;
    overflow: hidden;
  `,
  Content: styled.div`
    display: flex;
    justify-content: flex-start;
    gap: 8px;
    align-items: center;
    width: 100%;
    padding: 3px 6px;
  `,
  Progress: styled.div<{ $percent: number }>`
    position: relative;
    display: block;
    width: 100%;
    height: 5px;
    transition: all 0.25s ease-in-out;
    &::after {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      height: 5px;
      width: ${({ $percent }) => $percent}%;
      background: #287aff;
      border-radius: 1px;
      transition: all 0.25s ease-in-out;
    }
  `,
  Clear: styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    &:hover {
      color: #287aff;
    }
  `,
};
