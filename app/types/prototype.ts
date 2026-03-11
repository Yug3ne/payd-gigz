export type MetricTone = "default" | "success" | "warning" | "info";
export type StatusTone = "success" | "warning" | "info" | "neutral";

export interface ShowcaseMetric {
  label: string;
  value: string;
  hint: string;
  tone?: MetricTone;
}

export interface GigItem {
  id: string;
  title: string;
  client: string;
  talent: string;
  category: string;
  budget: string;
  dueIn: string;
  status: string;
  statusTone: StatusTone;
  funded: string;
  escrowed: string;
}

export interface MilestoneItem {
  name: string;
  amount: string;
  due: string;
  status: string;
  statusTone: StatusTone;
}

export interface GigDetail {
  id: string;
  title: string;
  client: string;
  talent: string;
  category: string;
  description: string;
  budget: string;
  funded: string;
  escrowed: string;
  released: string;
  payoutReady: string;
  payoutRail: string;
  milestones: MilestoneItem[];
}

export interface WalletCard {
  owner: string;
  role: string;
  amount: string;
  available: string;
  status: string;
}

export interface ApprovalItem {
  title: string;
  amount: string;
  rail: string;
  status: string;
  statusTone: StatusTone;
}

export interface TransactionItem {
  title: string;
  counterparty: string;
  time: string;
  amount: string;
  status: string;
  statusTone: StatusTone;
  gigId?: string;
}

export interface EndpointMapItem {
  label: string;
  serverRoute: string;
  paydRoute: string;
  result: string;
}

export interface EscrowHoldItem {
  gigId: string;
  title: string;
  owner: string;
  amount: string;
  releaseAt: string;
  status: string;
  statusTone: StatusTone;
}
