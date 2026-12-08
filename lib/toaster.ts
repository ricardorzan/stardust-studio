import { createToaster } from '@ui-sdk/react/toast';

export const toaster = createToaster({
  duration: 3800,
});

export const notify = {
  info(title: string, description?: string) {
    return toaster.info(title, description ? { description } : undefined);
  },
  success(title: string, description?: string) {
    return toaster.success(title, description ? { description } : undefined);
  },
  error(title: string, description?: string) {
    return toaster.error(title, {
      ...(description ? { description } : {}),
      duration: 5000,
      priority: 'assertive',
    });
  },
};
