import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import type { Theme } from '../theme';
import { unitLabel, type Units } from '../utils/formatters';
import { IconPlus, IconMinus, IconClose } from './Icons';

interface Props {
  T: Theme;
  units: Units;
  onCommit: (ml: number) => void;
  onClose: () => void;
}

export default function CustomAmountSheet({ T, units, onCommit, onClose }: Props) {
  const [amount, setAmount] = useState(units === 'oz' ? 12 : 350);
  const step = units === 'oz' ? 1 : 50;
  const max = units === 'oz' ? 64 : 2000;
  const min = units === 'oz' ? 1 : 50;
  const presets = units === 'oz' ? [4, 8, 16, 24, 32] : [100, 150, 200, 300, 400];

  const handleLog = () => {
    const ml = units === 'oz' ? Math.round(amount * 29.5735) : amount;
    onCommit(ml);
    onClose();
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable onPress={() => {}} style={[styles.sheet, { backgroundColor: T.bg }]}>
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: T.line2 }]} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: T.fg }]}>Custom amount</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: T.surface }]}
            >
              <IconClose size={16} color={T.fg} />
            </TouchableOpacity>
          </View>

          {/* Stepper */}
          <View style={styles.stepper}>
            <TouchableOpacity
              onPress={() => setAmount(a => Math.max(min, a - step))}
              style={[styles.stepBtn, { backgroundColor: T.surface }]}
            >
              <IconMinus size={20} color={T.fg} />
            </TouchableOpacity>

            <View style={styles.amountDisplay}>
              <Text style={[styles.amountNum, { color: T.fg }]}>{amount}</Text>
              <Text style={[styles.amountUnit, { color: T.fgSoft }]}>{unitLabel(units)}</Text>
            </View>

            <TouchableOpacity
              onPress={() => setAmount(a => Math.min(max, a + step))}
              style={[styles.stepBtn, { backgroundColor: T.accent }]}
            >
              <IconPlus size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Presets */}
          <View style={styles.presets}>
            {presets.map(v => (
              <TouchableOpacity
                key={v}
                onPress={() => setAmount(v)}
                style={[
                  styles.presetBtn,
                  {
                    backgroundColor: amount === v ? T.accentSoft : T.surface,
                    borderColor: amount === v ? `${T.accent}55` : 'transparent',
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={[styles.presetLabel, { color: amount === v ? T.accent : T.fg }]}>
                  {v}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* CTA */}
          <TouchableOpacity
            onPress={handleLog}
            style={[styles.cta, { backgroundColor: T.accent }]}
          >
            <Text style={styles.ctaLabel}>Log water</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.32)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -16 },
    shadowOpacity: 0.15,
    shadowRadius: 40,
    elevation: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.44,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 10,
    marginBottom: 24,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountDisplay: {
    alignItems: 'center',
    minWidth: 140,
  },
  amountNum: {
    fontSize: 56,
    fontWeight: '600',
    letterSpacing: -1.68,
    lineHeight: 60,
    fontVariant: ['tabular-nums'],
  },
  amountUnit: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 6,
  },
  presets: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  presetBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  cta: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.16,
  },
});
