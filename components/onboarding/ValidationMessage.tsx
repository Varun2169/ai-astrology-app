import { AppText } from '@/components/common';
export const ValidationMessage = ({ message }: { message?: string }) =>
  message ? (
    <AppText variant="caption" color="error">
      {message}
    </AppText>
  ) : null;
