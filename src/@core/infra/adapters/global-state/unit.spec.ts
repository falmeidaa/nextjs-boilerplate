import { configureStore, createSlice } from "@reduxjs/toolkit";

import { ReduxGlobalStateAdapter } from "./redux";

jest.mock("@reduxjs/toolkit", () => {
  const actual = jest.requireActual("@reduxjs/toolkit");
  return {
    ...actual,
    configureStore: jest.fn((config) => {
      // Create a real store to properly test the reducer
      const store = actual.configureStore(config);
      return store;
    }),
  };
});

const makeSut = () => {
  // Reset singleton before each test
  (ReduxGlobalStateAdapter as any).instance = undefined;
  const sut = ReduxGlobalStateAdapter.getInstance();
  return { sut };
};

describe("ReduxGlobalStateAdapter", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (ReduxGlobalStateAdapter as any).instance = undefined;
  });

  it("should create slice and store on initialization", () => {
    const { sut } = makeSut();

    expect(sut).toBeDefined();
    expect(sut.getStore()).toBeDefined();
    expect(configureStore).toHaveBeenCalled();
  });

  it("should set global state coorectly", () => {
    const { sut } = makeSut();

    sut.set("testKey", { data: "testValue" });

    const state = sut.getStore().getState();
    expect(state.global.testKey).toEqual({ data: "testValue" });
  });

  it("should get global state coorectly", () => {
    const { sut } = makeSut();

    sut.set("testKey", { data: "testValue" });
    const value = sut.get("testKey");

    expect(value).toEqual({ data: "testValue" });
  });

  it("should return null for non-existent key", () => {
    const { sut } = makeSut();

    const value = sut.get("nonExistentKey");

    expect(value).toBeNull();
  });

  it("should return existing global state value", () => {
    const { sut } = makeSut();

    // First set a value
    sut.set("existingKey", { data: "existingValue" });

    // Get the value back
    const value = sut.get("existingKey");

    expect(value).toEqual({ data: "existingValue" });
  });

  it("should merge state values when setting multiple times", () => {
    const { sut } = makeSut();

    sut.set("mergeKey", { field1: "value1" });
    sut.set("mergeKey", { field2: "value2" });

    const value = sut.get<{ field1: string; field2: string }>("mergeKey");

    expect(value).toEqual({ field1: "value1", field2: "value2" });
  });

  it("should return store instance", () => {
    const { sut } = makeSut();
    const store = sut.getStore();

    expect(store).toBeDefined();
    expect(store.getState).toBeDefined();
    expect(store.dispatch).toBeDefined();
  });

  it("should maintain singleton pattern across multiple getInstance calls", () => {
    const instance1 = ReduxGlobalStateAdapter.getInstance();
    const instance2 = ReduxGlobalStateAdapter.getInstance();

    expect(instance1).toBe(instance2);
  });
});
