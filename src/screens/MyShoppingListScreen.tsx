import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  Alert, KeyboardAvoidingView, Platform, Keyboard,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { MyShoppingItem } from '../utils/types';
import { getMyShoppingList, saveMyShoppingList, getPantryItems, savePantryItems } from '../services/storage';
import { PANTRY_STAPLES } from '../utils/veggieList';
import { t } from '../utils/language';

export default function MyShoppingListScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<MyShoppingItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const editRef = useRef<TextInput>(null);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [])
  );

  const loadItems = async () => {
    const data = await getMyShoppingList();
    setItems(data);
  };

  const persist = async (updated: MyShoppingItem[]) => {
    setItems(updated);
    await saveMyShoppingList(updated);
  };

  const handleAdd = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const newItem: MyShoppingItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
      name: trimmed,
      checked: false,
      createdAt: new Date().toISOString(),
    };

    await persist([newItem, ...items]);
    setInputText('');
    Keyboard.dismiss();
  };

  const toggleCheck = async (id: string) => {
    const target = items.find((i) => i.id === id);
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    await persist(updated);

    // Auto-add to pantry when checking off a recognized pantry staple
    if (target && !target.checked) {
      const nameLower = target.name.toLowerCase();
      const matchedStaple = PANTRY_STAPLES.find((s) => {
        const sLower = s.toLowerCase();
        return nameLower.includes(sLower) || sLower.includes(nameLower);
      });
      if (matchedStaple) {
        const currentPantry = await getPantryItems();
        const pantryList = currentPantry ?? [...PANTRY_STAPLES];
        if (!pantryList.includes(matchedStaple)) {
          await savePantryItems([...pantryList, matchedStaple]);
          Alert.alert(t('recipe.addedToPantry'), matchedStaple);
        }
      }
    }
  };

  const handleDelete = (item: MyShoppingItem) => {
    Alert.alert(
      t('myShop.deleteTitle'),
      t('myShop.deleteMsg', { name: item.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await persist(items.filter((i) => i.id !== item.id));
          },
        },
      ]
    );
  };

  const startEdit = (item: MyShoppingItem) => {
    setEditingId(item.id);
    setEditText(item.name);
    setTimeout(() => editRef.current?.focus(), 100);
  };

  const saveEdit = async () => {
    const trimmed = editText.trim();
    if (!trimmed || !editingId) {
      setEditingId(null);
      return;
    }
    const updated = items.map((item) =>
      item.id === editingId ? { ...item, name: trimmed } : item
    );
    await persist(updated);
    setEditingId(null);
    setEditText('');
  };

  const clearChecked = () => {
    const checkedCount = items.filter((i) => i.checked).length;
    if (checkedCount === 0) return;
    Alert.alert(
      t('myShop.clearCheckedTitle'),
      t('myShop.clearCheckedMsg', { count: checkedCount }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await persist(items.filter((i) => !i.checked));
          },
        },
      ]
    );
  };

  const uncheckedItems = items.filter((i) => !i.checked);
  const checkedItems = items.filter((i) => i.checked);
  const totalCount = items.length;
  const checkedCount = checkedItems.length;

  const renderItem = ({ item }: { item: MyShoppingItem }) => {
    const isEditing = editingId === item.id;

    return (
      <View style={[styles.itemRow, { backgroundColor: colors.surface }]}>
        {/* Checkbox */}
        <TouchableOpacity
          style={[
            styles.checkbox,
            { borderColor: colors.primary },
            item.checked && { backgroundColor: colors.primary },
          ]}
          onPress={() => toggleCheck(item.id)}
          activeOpacity={0.7}
        >
          {item.checked && <Text style={[styles.checkmark, { color: colors.textLight || '#FFF' }]}>✓</Text>}
        </TouchableOpacity>

        {/* Name or Edit Input */}
        {isEditing ? (
          <TextInput
            ref={editRef}
            style={[styles.editInput, { color: colors.text, borderColor: colors.primary }]}
            value={editText}
            onChangeText={setEditText}
            onSubmitEditing={saveEdit}
            onBlur={saveEdit}
            returnKeyType="done"
          />
        ) : (
          <TouchableOpacity style={styles.itemTextContainer} onPress={() => startEdit(item)} activeOpacity={0.7}>
            <Text
              style={[
                styles.itemName,
                { color: colors.text },
                item.checked && { textDecorationLine: 'line-through', color: colors.textSecondary },
              ]}
              numberOfLines={2}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}

        {/* Delete */}
        {!isEditing && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item)}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 18, color: colors.textSecondary }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>{t('myShop.title')}</Text>
        <Text style={styles.headerSubtitle}>
          {totalCount === 0
            ? t('myShop.emptySubtitle')
            : t('myShop.itemCount', { total: totalCount, done: checkedCount })}
        </Text>
      </View>

      {/* Add Input Row */}
      <View style={[styles.addRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          ref={inputRef}
          style={[styles.addInput, { color: colors.text }]}
          placeholder={t('myShop.addPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }, !inputText.trim() && { opacity: 0.4 }]}
          onPress={handleAdd}
          disabled={!inputText.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Empty State */}
      {totalCount === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('myShop.emptyTitle')}</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('myShop.emptyText')}
          </Text>
        </View>
      ) : (
        <>
          {/* Unchecked Items */}
          <FlatList
            data={[...uncheckedItems, ...checkedItems]}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              checkedCount > 0 ? (
                <TouchableOpacity
                  style={[styles.clearCheckedBtn, { borderColor: colors.border }]}
                  onPress={clearChecked}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.clearCheckedText, { color: colors.textSecondary }]}>
                    {t('myShop.clearChecked', { count: checkedCount })}
                  </Text>
                </TouchableOpacity>
              ) : null
            }
          />
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl + SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  addInput: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    paddingVertical: SPACING.sm,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFF',
    marginTop: -2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl + 80,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  checkmark: {
    fontWeight: '700',
    fontSize: 15,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
  editInput: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    borderBottomWidth: 1.5,
    paddingVertical: 2,
    fontWeight: '500',
  },
  deleteBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  clearCheckedBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
  },
  clearCheckedText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
});
