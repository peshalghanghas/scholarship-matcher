import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Easing, FlatList, KeyboardTypeOptions, Modal, Pressable, StyleProp, StyleSheet,
  Text, TextInput, TextStyle, View, ViewStyle,
} from 'react-native';
import { colors, fonts, type } from './theme';

/* ---------- motion ---------- */

export function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [v, delay]);
  return (
    <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

/* ---------- text ---------- */

export const Eyebrow = ({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) => (
  <Text style={[type.eyebrow, style]}>{children}</Text>
);

export const Rule = ({ color = colors.ink, style }: { color?: string; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ height: 1, backgroundColor: color, opacity: color === colors.ink ? 0.9 : 1 }, style]} />
);

/* ---------- buttons ---------- */

export function Button({
  label, onPress, disabled, tone = 'ink', style,
}: { label: string; onPress: () => void; disabled?: boolean; tone?: 'ink' | 'cream' | 'mustard' | 'forest'; style?: StyleProp<ViewStyle> }) {
  const bg = { ink: colors.ink, cream: colors.cream, mustard: colors.mustard, forest: colors.forest }[tone];
  const fg = tone === 'ink' || tone === 'forest' ? colors.cream : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={(st: any) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : st.pressed ? 0.8 : st.hovered ? 0.92 : 1 }, style]}
    >
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, style, light }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; light?: boolean }) {
  const c = light ? colors.cream : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={(st: any) => [s.btn, { borderWidth: 1, borderColor: c, opacity: st.pressed ? 0.7 : st.hovered ? 0.85 : 1 }, style]}
    >
      <Text style={[s.btnText, { color: c }]}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<TextStyle> }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Text style={[s.link, style]}>{label}</Text>
    </Pressable>
  );
}

/* ---------- surfaces ---------- */

export function Panel({ children, color = colors.paper, border = true, style }: {
  children: React.ReactNode; color?: string; border?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ backgroundColor: color, padding: 22 }, border && { borderWidth: 1, borderColor: colors.ink }, style]}>{children}</View>;
}

export function CategoryLabel({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 10, height: 10, backgroundColor: color }} />
      <Text style={type.eyebrow}>{label}</Text>
    </View>
  );
}

export function Tag({ label }: { label: string }) {
  return (
    <View style={s.tag}>
      <Text style={s.tagText}>{label}</Text>
    </View>
  );
}

/* ---------- form controls ---------- */

export function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={{ marginTop: 22, marginBottom: 8 }}>
      <Text style={type.label}>{children}</Text>
      {hint ? <Text style={[type.small, { marginTop: 2 }]}>{hint}</Text> : null}
    </View>
  );
}

export function Field({
  label, hint, value, onChangeText, placeholder, keyboardType, secureTextEntry, autoCapitalize, error, onSubmit,
}: {
  label: string; hint?: string; value: string; onChangeText: (t: string) => void; placeholder?: string;
  keyboardType?: KeyboardTypeOptions; secureTextEntry?: boolean; autoCapitalize?: 'none' | 'words'; error?: boolean; onSubmit?: () => void;
}) {
  return (
    <View>
      <Label hint={hint}>{label}</Label>
      <TextInput
        style={[s.input, error && { borderColor: colors.danger }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9a8e82"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize ?? 'none'}
        accessibilityLabel={label}
        onSubmitEditing={onSubmit}
        returnKeyType={onSubmit ? 'go' : undefined}
      />
    </View>
  );
}

export interface Option { label: string; value: string; sub?: string }

export function Dropdown({
  label, hint, value, options, onChange, placeholder = 'Select', searchable, emptyText = 'No matches',
}: {
  label: string; hint?: string; value: string | null; options: Option[]; onChange: (v: string) => void;
  placeholder?: string; searchable?: boolean; emptyText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? options.filter((o) => o.label.toLowerCase().includes(t) || (o.sub ?? '').toLowerCase().includes(t)) : options;
    return list.slice(0, 200);
  }, [q, options]);

  return (
    <View>
      <Label hint={hint}>{label}</Label>
      <Pressable style={s.select} onPress={() => { setQ(''); setOpen(true); }} accessibilityRole="button" accessibilityLabel={label}>
        <Text style={[s.selectText, !selected && { color: '#9a8e82' }]} numberOfLines={1}>{selected ? selected.label : placeholder}</Text>
        <Text style={{ fontFamily: fonts.sansMedium, color: colors.ink }}>+</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={s.sheet} onPress={() => undefined}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={type.h3}>{label}</Text>
              <TextLink label="close" onPress={() => setOpen(false)} />
            </View>
            {searchable ? (
              <TextInput style={[s.input, { marginBottom: 8 }]} value={q} onChangeText={setQ} placeholder="Type to search"
                placeholderTextColor="#9a8e82" autoFocus />
            ) : null}
            <FlatList
              data={filtered}
              keyExtractor={(o) => o.value}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={type.small}>{emptyText}</Text>}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => { onChange(item.value); setOpen(false); }}
                  style={(st: any) => [s.optionRow, item.value === value && { backgroundColor: colors.blush }, st.hovered && { backgroundColor: colors.cream }]}
                >
                  <Text style={s.optionText}>{item.label}</Text>
                  {item.sub ? <Text style={type.small}>{item.sub}</Text> : null}
                </Pressable>
              )}
            />
            {searchable && options.length > 200 && !q ? <Text style={[type.small, { marginTop: 8 }]}>Showing the first 200. Type to narrow the list.</Text> : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export function Segmented({ options, value, onChange }: { options: Option[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="button"
            style={[s.segItem, i > 0 && { marginLeft: -1 }, on && { backgroundColor: colors.ink }]}>
            <Text style={[s.segText, on && { color: colors.cream }]}>{o.label}</Text>
            {o.sub ? <Text style={[type.small, { textAlign: 'center', marginTop: 2 }, on && { color: colors.line }]}>{o.sub}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch" style={s.toggle}>
      <View style={[s.box, value && { backgroundColor: colors.ink }]}>
        {value ? <Text style={{ color: colors.cream, fontFamily: fonts.sansBold, fontSize: 13, lineHeight: 15 }}>✓</Text> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.optionText}>{label}</Text>
        {sub ? <Text style={type.small}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[s.chip, selected && { backgroundColor: colors.ink }]}>
      <Text style={[s.chipText, selected && { color: colors.cream }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipGroup({ options, values, onChange }: { options: string[]; values: string[]; onChange: (v: string[]) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const on = values.includes(o);
        return <Chip key={o} label={o} selected={on} onPress={() => onChange(on ? values.filter((v) => v !== o) : [...values, o])} />;
      })}
    </View>
  );
}

/* ---------- data display ---------- */

export function ProgressBar({ value, max, color = colors.ink, height = 3, track = colors.line }: {
  value: number; max: number; color?: string; height?: number; track?: string;
}) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));
  return (
    <View style={{ height, backgroundColor: track }}>
      <View style={{ width: `${pct * 100}%`, height, backgroundColor: color }} />
    </View>
  );
}

/** Big serif number with a hairline meter, e.g. "74 /100". */
export function ScoreFigure({ score, size = 64, light }: { score: number; size?: number; light?: boolean }) {
  const c = light ? colors.cream : colors.ink;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <Text style={{ fontFamily: fonts.serif, fontSize: size, lineHeight: size, color: c }}>{score}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: c, marginLeft: 4, marginBottom: size * 0.12, opacity: 0.7 }}>/100</Text>
      </View>
      <View style={{ marginTop: 8 }}><ProgressBar value={score} max={100} color={c} track={light ? '#ffffff40' : colors.line} height={2} /></View>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { paddingVertical: 15, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: fonts.sansSemi, fontSize: 13, letterSpacing: 1.4, textTransform: 'uppercase' },
  link: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.ink, textDecorationLine: 'underline' },
  tag: { borderWidth: 1, borderColor: colors.ink, paddingVertical: 3, paddingHorizontal: 8 },
  tagText: { fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.ink },
  input: { borderWidth: 1, borderColor: colors.ink, backgroundColor: colors.paper, paddingVertical: 14, paddingHorizontal: 14, fontSize: 16, fontFamily: fonts.sans, color: colors.ink },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.ink, backgroundColor: colors.paper, paddingVertical: 14, paddingHorizontal: 14 },
  selectText: { flex: 1, fontSize: 16, fontFamily: fonts.sans, color: colors.ink, marginRight: 8 },
  backdrop: { flex: 1, backgroundColor: 'rgba(23,19,15,0.6)', justifyContent: 'center', padding: 18 },
  sheet: { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.ink, padding: 20, maxHeight: '80%', width: '100%', maxWidth: 540, alignSelf: 'center' },
  optionRow: { paddingVertical: 12, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  optionText: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.ink },
  segItem: { flex: 1, paddingVertical: 14, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.ink, backgroundColor: colors.paper, alignItems: 'center' },
  segText: { fontFamily: fonts.sansSemi, fontSize: 14, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.ink },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
  box: { width: 22, height: 22, borderWidth: 1, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.ink, backgroundColor: colors.paper },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.ink },
});

/* -----home------- */

/** The scholarship matcher name, shown on every page. Pressing it goes back to the start page (sign up / log in). */
export function BrandLink({ onPress, style }: { onPress: () => void; style?: StyleProp<TextStyle> }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel="Scholarship Matcher, go to the start page" style={{ flexShrink: 1, marginRight: 12 }}>
      {(st: any) => (
        <Text numberOfLines={1} style={[{ fontFamily: fonts.serif, fontSize: 28, color: colors.ink }, st.hovered && { textDecorationLine: 'underline' }, style]}>
          Scholarship Matcher
        </Text>
      )}
    </Pressable>
  );
}