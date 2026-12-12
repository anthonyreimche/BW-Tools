// The scoped API captured at activate(), and createElement off the app's React
// (extensions must never bundle their own copy; a second React breaks hooks).

import type { Attributes, ComponentType, ReactElement, ReactNode } from "react";
import type { SafelightAPI } from "./safelight";

let current: SafelightAPI | null = null;

export function initRuntime(host: SafelightAPI): void {
  current = host;
}

/** api.i18n.t's shape: the interface language's text for an English key. */
export type Translate = (key: string, values?: Readonly<Record<string, string | number>>) => string;

/** The English key itself with its placeholders filled, as Safelight shows a
 *  key no locale file has: the text of helpers called without a translator. */
export const english: Translate = (key, values) =>
  key.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

export function api(): SafelightAPI {
  if (!current) throw new Error("[black-and-white] api() called before activate()");
  return current;
}

export function h<P extends object>(
  type: string | ComponentType<P>,
  props?: (Attributes & Omit<P, "children"> & { children?: ReactNode }) | null,
  ...children: ReactNode[]
): ReactElement {
  return api().react.createElement(type, props as (Attributes & P) | null, ...children);
}
