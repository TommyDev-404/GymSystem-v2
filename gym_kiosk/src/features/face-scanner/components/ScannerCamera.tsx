
import { requireNativeView } from "expo";
import { StyleSheet, Text, View } from "react-native";

import type {
  FaceRecognitionViewProps,
  ScannerStateEvent,
} from "../types/scannerTypes";

const NativeFaceRecognitionView =requireNativeView<FaceRecognitionViewProps>("FaceRecognition");

type Props = {
  enabled: boolean;
  onStudentRecognized: NonNullable<
    FaceRecognitionViewProps["onStudentRecognized"]
  >;
  onScannerState?: (event: ScannerStateEvent) => void;
  placeholderTitle: string;
  placeholderMessage: string;
};

export default function ScannerCamera({
  enabled,
  onStudentRecognized,
  onScannerState,
  placeholderTitle,
  placeholderMessage,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.preview}>
        {enabled ? (
          <NativeFaceRecognitionView
            key="face-recognition"
            style={StyleSheet.absoluteFill}
            onStudentRecognized={onStudentRecognized}
            onScannerState={onScannerState}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderTitle}>
              {placeholderTitle}
            </Text>

            <Text style={styles.placeholderMessage}>
              {placeholderMessage}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 180,
  },
  preview: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#303036",
    backgroundColor: "#111114",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  placeholderTitle: {
    color: "#F4F4F5",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  placeholderMessage: {
    color: "#A1A1AA",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
  },
});
