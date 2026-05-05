import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { colors } from "@/constants/theme";

const bannerImage = require("../assets/banner.png");

export function StartupSplash({ onFinish }: { onFinish: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished) {
        timeoutRef.current = setTimeout(onFinish, 150);
      }
    });

    return () => {
      animation.stop();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [onFinish, opacity]);

  return (
    <View style={styles.container}>
      <Animated.Image source={bannerImage} resizeMode="contain" style={[styles.banner, { opacity }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  banner: {
    width: "82%",
    maxWidth: 420,
    height: 220,
  },
});
