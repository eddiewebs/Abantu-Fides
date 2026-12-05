import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { COLORS, DARK_COLORS } from "./colors";

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = "ABANTU_FIDES_THEME";

export function ThemeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(
          THEME_STORAGE_KEY
        );

        if (savedTheme !== null) {
          setIsDarkMode(savedTheme === "dark");
        }
      } catch (error) {
        console.log("Theme loading error:", error);
      } finally {
        setIsThemeLoaded(true);
      }
    }

    loadTheme();
  }, []);

  async function toggleTheme() {
    const newMode = !isDarkMode;

    setIsDarkMode(newMode);

    try {
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        newMode ? "dark" : "light"
      );
    } catch (error) {
      console.log("Theme saving error:", error);
    }
  }

  const colors = isDarkMode ? DARK_COLORS : COLORS;

  if (!isThemeLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        colors,
        isDarkMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}