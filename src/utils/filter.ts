import { Filter } from 'bad-words';

const filter = new Filter();

export const cleanName = (name: string): string => {
  let result = name;
  try {
    result = filter.clean(name);
  } catch {
    // ignore
  }
  return result.slice(0, 15);
};

export const isProfane = (name: string): boolean => {
  try {
    return filter.isProfane(name);
  } catch {
    return false;
  }
};
