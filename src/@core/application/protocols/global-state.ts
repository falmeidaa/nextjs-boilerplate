export interface GlobalState {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
}
