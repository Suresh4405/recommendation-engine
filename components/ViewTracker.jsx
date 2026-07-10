"use client";

import { useEffect } from "react";
import { gqlFetch, getGuestId } from "@/lib/gqlFetch";

const TRACK_VIEW_MUTATION = `
  mutation TrackView($guestId: String!, $productId: ID!) {
    trackView(guestId: $guestId, productId: $productId)
  }
`;

export default function ViewTracker({ productId }) {
  useEffect(() => {
    const guestId = getGuestId();
    if (!guestId) return;
    gqlFetch(TRACK_VIEW_MUTATION, { guestId, productId }).catch(() => {});
  }, [productId]);

  return null;
}
