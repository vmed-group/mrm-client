import moment from "moment";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function PrintLog(message: string, obj?: any) {
  console.log(`[${moment().format("ddd, DD MMM YYYY HH:mm:ss")}] : ${message}`);
  if (obj !== undefined) console.log(obj);
}
