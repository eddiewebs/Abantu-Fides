import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  "https://kcqrsptahskzsmhnlfjn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_W_-mi5U9VZedO6RVyiFDNA_vk3MXgcf";

const storage =
  Platform.OS === "web"
    ? window.localStorage
    : AsyncStorage;

// Reuse the existing client during Expo Snack refreshes.
const globalObject = globalThis;

if (!globalObject.__ABANTU_FIDES_SUPABASE__) {
  globalObject.__ABANTU_FIDES_SUPABASE__ = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        storage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    }
  );
}

export const supabase =
  globalObject.__ABANTU_FIDES_SUPABASE__;