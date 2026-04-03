import React, { forwardRef } from 'react';
import { StyleSheet } from 'react-native';
import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetProps,
} from '@gorhom/bottom-sheet';
import { colors } from '@/constants/design';

interface SheetProps extends Omit<BottomSheetProps, 'children'> {
  children: React.ReactNode;
}

export const Sheet = forwardRef<BottomSheet, SheetProps>(
  ({ children, ...props }, ref) => {
    return (
      <BottomSheet
        ref={ref}
        backgroundStyle={styles.background}
        handleIndicatorStyle={styles.handle}
        backdropComponent={(backdropProps) => (
          <BottomSheetBackdrop
            {...backdropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.6}
          />
        )}
        {...props}
      >
        {children}
      </BottomSheet>
    );
  }
);

Sheet.displayName = 'Sheet';

const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.bg.elevated,
  },
  handle: {
    backgroundColor: colors.border.medium,
    width: 36,
    height: 4,
  },
});
