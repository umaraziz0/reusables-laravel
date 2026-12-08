export type UseInitialsReturn = {
  getInitials: (fullName?: string) => string;
};

const getInitial = (name: string): string => Array.from(name)[0] ?? '';

export const getInitials = (fullName?: string): string => {
  if (!fullName) {
    return '';
  }

  const names = fullName.trim().split(/\s+/u).filter(Boolean);

  if (names.length === 0) {
    return '';
  }

  if (names.length === 1) {
    return getInitial(names[0]).toUpperCase();
  }

  return `${getInitial(names[0])}${getInitial(names.at(-1) ?? '')}`.toUpperCase();
};

export const useInitials = (): UseInitialsReturn => ({ getInitials });
