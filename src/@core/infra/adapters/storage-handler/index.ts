import { StorageHandler } from "@core/application/protocols";

import { getItem, removeItem, setItem } from "./next-cookie";

export const storageHandlerImpl: StorageHandler = {
  setItem,
  getItem,
  removeItem,
};
