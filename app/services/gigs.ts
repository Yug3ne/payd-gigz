import { useApi } from "./api";

export interface GigPayoutRequest {
  mode: "all" | "milestones";
  milestone_ids?: string[];
  phone_number?: string;
  narration?: string;
  wallet_id?: string;
}

export interface GigPayoutResponse {
  transaction_id: string;
  status: string;
  message: string | null;
  milestones_paid: number;
  escrows_released: number;
  total_amount: number;
  gig_transaction_id: string | null;
}

export const gigService = {
  list: () => useApi().get("/gigs"),
  get: (id: string) => useApi().get(`/gigs/${id}`),
  create: (payload: any) => useApi().post("/gigs", payload),
  update: (id: string, payload: any) => useApi().patch(`/gigs/${id}`, payload),
  addMilestone: (gigId: string, payload: any) =>
    useApi().post(`/gigs/${gigId}/milestones`, payload),
  updateMilestone: (gigId: string, milestoneId: string, payload: any) =>
    useApi().patch(`/gigs/${gigId}/milestones/${milestoneId}`, payload),
  deleteMilestone: (gigId: string, milestoneId: string) =>
    useApi().delete(`/gigs/${gigId}/milestones/${milestoneId}`),
  payout: (gigId: string, payload: GigPayoutRequest) =>
    useApi().post<GigPayoutResponse>(`/gigs/${gigId}/payout`, payload),
};
