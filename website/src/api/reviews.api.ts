import api from "./clients.api";

export type ReviewEligibility = {
  eligible: boolean;
  has_enquiry: boolean;
  existing_review?: unknown | null;
};

export const getReviewEligibility = async (target: { organization_id?: string; property_listing_id?: string }) =>
  (await api.get<{ data: ReviewEligibility }>("/seeker/reviews/eligibility", { params: target })).data.data;

export const createReview = async (payload: { organization_id?: string; property_listing_id?: string; rating: number; comment: string }) =>
  (await api.post("/seeker/reviews", payload)).data;
