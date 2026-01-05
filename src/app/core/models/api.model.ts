export interface MwHeader {
  MSGID: string;
  TXNSEQ: string;
}

export interface TranRq<T> {
  TRANRQ: T;
}

export interface TranRs<T> {
  RETCODE: string;
  RETMSG: string;
  DATA: T;
}

export interface ApiRequest<T> {
  MWHEADER: MwHeader;
  TRANRQ: T;
}

export interface ApiResponse<T> {
  MWHEADER: MwHeader;
  TRANRS: TranRs<T>;
}
