import React, { useState, useRef } from 'react';
import { View, TextInput, Text, StyleSheet, Pressable } from 'react-native';
import type { Theme } from '../theme';

interface Props {
  T: Theme;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric';
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  autoFocus?: boolean;
}

export default function TextField({ T, label, value, onChange, placeholder, secureTextEntry, keyboardType, icon, trailing, autoFocus }: Props) {
  const [focus, setFocus] = useState(false);
  const inputRef = useRef<TextInput>(null);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: T.fgSoft }]}>{label}</Text>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={[
          styles.inputRow,
          { backgroundColor: T.surface },
          focus && { borderColor: T.accent, shadowColor: T.accent, shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 0 }, elevation: 0 },
        ]}
      >
        {icon && <View style={styles.icon}>{icon}</View>}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={T.fgSoft}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoFocus={autoFocus}
          blurOnSubmit={false}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={[styles.input, { color: T.fg }]}
        />
        {trailing}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: -0.06,
    paddingLeft: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  icon: {
    opacity: 0.55,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.15,
    padding: 0,
  },
});
