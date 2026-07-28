import { AppButton } from '@/components/common';
export const ContinueButton = ({
  onPress,
  title = 'Continue',
  disabled = false,
}: {
  onPress: () => void;
  title?: string;
  disabled?: boolean;
}) => <AppButton title={title} onPress={onPress} disabled={disabled} />;
