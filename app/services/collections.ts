import { useApi } from "./api";
import type {
  MpesaCollectionRequest,
  PanAfricanCollectionRequest,
  CardCollectionRequest,
  CollectionResponse,
} from "../types/api";

const api = useApi();

export const collectionService = {
  mpesa(payload: MpesaCollectionRequest) {
    return api.post<CollectionResponse>("/collections/mpesa", payload);
  },

  panAfrican(payload: PanAfricanCollectionRequest) {
    return api.post<CollectionResponse>("/collections/pan-african", payload);
  },

  card(payload: CardCollectionRequest) {
    return api.post<CollectionResponse>("/collections/card", payload);
  },
};
