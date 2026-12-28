import api from "../client";
import type { Paginated, RentalApplication } from "../types";

export interface CreateRentalApplicationPayload {
  listingId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail?: string;
  leaseDuration: string;
  /** Calendar day, "2026-12-29". */
  startDate: string;
}

type Page = { page?: number; limit?: number };

const at = (id: string, action: string) =>
  api
    .post<RentalApplication>(`/rental-applications/${id}/${action}`)
    .then((r) => r.data);

const rentalApplicationsService = {
  async create(
    payload: CreateRentalApplicationPayload,
  ): Promise<RentalApplication> {
    const { data } = await api.post<RentalApplication>(
      "/rental-applications",
      payload,
    );
    return data;
  },

  async list(params?: Page): Promise<Paginated<RentalApplication>> {
    const { data } = await api.get<Paginated<RentalApplication>>(
      "/rental-applications",
      { params },
    );
    return data;
  },

  /** Applications for this agent's own listings. */
  async listReceived(params?: Page): Promise<Paginated<RentalApplication>> {
    const { data } = await api.get<Paginated<RentalApplication>>(
      "/rental-applications/received",
      { params },
    );
    return data;
  },

  accept: (id: string) => at(id, "accept"),
  decline: (id: string) => at(id, "decline"),
  cancel: (id: string) => at(id, "cancel"),
};

export default rentalApplicationsService;
