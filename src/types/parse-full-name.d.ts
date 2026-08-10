declare module 'parse-full-name' {
  export interface NameParts {
    title: string;
    first: string;
    middle: string;
    last: string;
    nick: string;
    suffix: string;
    error: unknown[];
  }
  export function parseFullName(nameToParse: string, partToReturn?: string, fixCase?: boolean, stopOnError?: boolean, useLongLists?: boolean): NameParts;
}
