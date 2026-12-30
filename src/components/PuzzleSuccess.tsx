import { StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

const colors = ['#D6AF61', '#588D7A', '#D18461', '#AD6E75'];
const pop = {
  animationName: {
    from: { transform: [{ scale: 0.75 }] },
    '65%': { transform: [{ scale: 1.15 }] },
    to: { transform: [{ scale: 1 }] },
  },
  animationTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
  animationDuration: 280,
};

const confetti = Array.from({ length: 16 }, (_, index) => {
  const side = index % 2 === 0 ? -1 : 1;
  const lane = Math.floor(index / 2);
  const position = (x: number, y: number, angle: number) => [
    { translateX: side * x },
    { translateY: y },
    { rotate: `${side * angle}deg` },
  ];

  return {
    backgroundColor: colors[index % colors.length],
    animationDuration: 800,
    animationName: {
      from: { opacity: 0, transform: position(55, 0, 0) },
      '35%': {
        opacity: 1,
        transform: position(70 + lane * 6, -24 - ((lane * 17) % 43), 140),
      },
      to: {
        opacity: 0,
        transform: position(75 + lane * 9, 20 - lane * 6, 180 + lane * 45),
      },
    },
  };
});

export function PuzzleSuccess({ detail }: { detail: string }) {
  const reduced = useReducedMotion();

  return (
    <View pointerEvents="none" style={styles.container}>
      {!reduced && confetti.map((piece, index) => (
        <Animated.View key={index} style={[styles.confetti, piece]} />
      ))}
      <Animated.Text
        accessibilityLiveRegion="polite"
        accessibilityLabel={`Yay! Success! ${detail}`}
        style={[styles.title, !reduced && pop]}
      >
        Yay… Success!
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 38,
    marginTop: 12,
  },
  title: {
    color: '#20836F',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  confetti: {
    position: 'absolute',
    opacity: 0,
    width: 5,
    height: 10,
    borderRadius: 2,
  },
});
