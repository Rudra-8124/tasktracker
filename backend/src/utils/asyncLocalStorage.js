import { AsyncLocalStorage } from 'async_hooks';

// Central AsyncLocalStorage instance to manage request metadata (trace IDs)
export const asyncLocalStorage = new AsyncLocalStorage();
