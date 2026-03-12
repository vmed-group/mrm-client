/* eslint-disable @typescript-eslint/no-explicit-any */
import { axiosProvider } from "@canes/mfe-app-core";
import { api } from "./config.service";

function download(id: string, fileName: string): Promise<boolean> {
  return axiosProvider
    .getInstance()
    .get(api(`files/${id}/download`), {
      responseType: "blob",
    })
    .then((res) => {
      DownloadFile(res.data, fileName);
      return true;
    });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DownloadFile(data: any, fileName: string) {
  const href = URL.createObjectURL(data);

  // create "a" HTML element with href to file & click
  const link = document.createElement("a");
  link.href = href;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();

  // clean up "a" element & remove ObjectURL
  document.body.removeChild(link);
  URL.revokeObjectURL(href);
  return true;
}

async function startSession(): Promise<string> {
  const res = await axiosProvider
    .getInstance()
    .post(api("files/start-session"));
  return res.data;
}

async function uploadChunk(
  id: number,
  sessionId: string,
  chunk: any
): Promise<any> {
  const res = await axiosProvider
    .getInstance()
    .post(api("files/upload-chunk"), chunk, {
      params: {
        id: id,
        sessionId: sessionId,
      },
      headers: {
        "Content-Type": "application/json",
      },
    });

  return res.data;
}

async function finishSession(sessionId: string): Promise<string> {
  const res = await axiosProvider
    .getInstance()
    .post(api("files/finish-session"), null, {
      params: {
        sessionId: sessionId,
      },
    });
  return res.data;
}

type FileUploadCallback = {
  onFailed?: (message: string) => void;
  onProgress?: (percent: number) => void;
};

async function upload(
  file: File,
  callback?: FileUploadCallback,
  chunkSize = 1048576 * 0.5
): Promise<string | null> {
  // const fileSize = file.size;
  const chunkCount =
    file.size % chunkSize === 0
      ? file.size / chunkSize
      : Math.floor(file.size / chunkSize) + 1; // Total count of chunks will have been upload to finish the file

  try {
    const sessionId = await startSession();
    let begin = 0;
    let end = chunkSize;
    for (let id = 1; id <= chunkCount; id++) {
      const chunk = file.slice(begin, end);
      try {
        await uploadChunk(id, sessionId, chunk);
        begin = end;
        end = end + chunkSize;
        if (callback && callback.onProgress)
          callback.onProgress(id / chunkCount);
      } catch {
        if (callback && callback.onFailed)
          callback.onFailed(`Upload chunk fail id: ${id}`);
        return null;
      }
    }

    return await finishSession(sessionId);
  } catch {
    if (callback && callback.onFailed) callback.onFailed("Start session fail");
    return null;
  }
}

const fileService = { download, upload };

export default fileService;
