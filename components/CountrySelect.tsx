import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import countries from "i18n-iso-countries";

countries.registerLocale(require("i18n-iso-countries/langs/en.json"));

// 250 countries and territories
const COUNTRIES = Object.values(
  countries.getNames("en", { select: "official" }),
).sort((a, b) => a.localeCompare(b));

// Search ignores capitals and accents
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function CountrySelect({
  value,
  onChange,
  style,
}: {
  value: string;
  onChange: (country: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const matches = COUNTRIES.filter((name) =>
    plain(name).includes(plain(query.trim())),
  );

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={value ? `Country: ${value}` : "Select country"}
        style={[styles.field, style]}
      >
        <Text numberOfLines={1} style={[styles.text, !value && styles.muted]}>
          {value || "Country"} ▾
        </Text>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <View
          style={[
            styles.sheet,
            {
              paddingTop: Math.max(insets.top, 20),
              paddingBottom: insets.bottom,
            },
          ]}
        >
          <View style={styles.top}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search countries"
              placeholderTextColor="#A4AEA5"
              autoCorrect={false}
              style={[styles.field, styles.search, styles.text]}
            />
            <Pressable onPress={close} accessibilityRole="button">
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </View>

          <FlatList
            data={matches}
            keyExtractor={(name) => name}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[styles.item, styles.muted]}>No matches</Text>
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item);
                  close();
                }}
                accessibilityRole="button"
              >
                <Text style={[styles.item, item === value && styles.cancel]}>
                  {item}
                </Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: "#050706",
    borderColor: "rgba(255,255,255,0.09)",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    justifyContent: "center",
  },
  text: { color: "#F4F7F2", fontSize: 16 },
  muted: { color: "#A4AEA5" },
  sheet: { flex: 1, backgroundColor: "#050706", paddingHorizontal: 18 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  search: { flex: 1, minWidth: 0 },
  cancel: { color: "#B7FF00", fontSize: 16 },
  item: { color: "#F4F7F2", fontSize: 16, paddingVertical: 14 },
});
