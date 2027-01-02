import api from "../client";

export interface MembershipInfo {
  /** False for agents, admins and our own team. */
  required: boolean;
  accessUntil: string | null;
  /** The paid month ends within days, so the next one can be paid now. */
  canPayAhead: boolean;
  pendingReference: string | null;
  amountKobo: number;
  payments: { id: string; amountKobo: number; periodStart: string; periodEnd: string }[];
}

const membershipService = {
  async get(): Promise<MembershipInfo> {
    const { data } = await api.get<MembershipInfo>("/membership");
    return data;
  },

  async checkout(): Promise<{ paymentUrl: string | null; reference: string }> {
    const { data } = await api.post("/membership/checkout", {});
    return data;
  },

  async verify(reference: string): Promise<{ paymentStatus: string; accessUntil: string | null }> {
    const { data } = await api.get(`/membership/verify/${encodeURIComponent(reference)}`);
    return data;
  },
};

export default membershipService;
