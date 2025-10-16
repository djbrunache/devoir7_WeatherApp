import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from "react-native";
import * as Location from "expo-location";

const API_KEY = "3bc9ec07f94c4413972224220250509";

const WeatherApp: React.FC = () => {
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [locationInfo, setLocationInfo] = useState({
    city: "",
    country: "",
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Récupérer la donnée de dew point en °C si disponible, sinon convertir depuis °F si besoin
  const getDewPointC = (current: any) => {
    if (!current) return "-";
    if (current.dewpoint_c !== undefined && current.dewpoint_c !== null) {
      return Math.round(current.dewpoint_c);
    }
    if (current.dewpoint_f !== undefined && current.dewpoint_f !== null) {
      // conversion F -> C
      return Math.round(((current.dewpoint_f - 32) * 5) / 9);
    }
    return "-";
  };

  const fetchWeather = async () => {
    try {
      setRefreshing(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permission de localisation refusée");
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const reverseGeo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      const city = reverseGeo[0]?.city || reverseGeo[0]?.region || "Unknown";
      const country = reverseGeo[0]?.countryCode || "??";
      setLocationInfo({ city, country });

      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${loc.coords.latitude},${loc.coords.longitude}&days=1&aqi=no&alerts=no`
      );

      if (!response.ok) {
        throw new Error("Impossible de récupérer les données météo");
      }

      const data = await response.json();
      setWeatherData(data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || "Erreur lors de la récupération météo");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#a78bfa" />
        <Text style={styles.loadingText}>Chargement des données météo...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={fetchWeather}>
          <Text style={styles.refreshButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const weather = weatherData.current;
  const forecast = weatherData.forecast.forecastday[0];
  const dewPointC = getDewPointC(weather);
  const moonPhase = forecast?.astro?.moon_phase || forecast?.astro?.moonphase || "—";

  return (
    <ScrollView style={styles.container}>
      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
        }}
        style={styles.header}
        imageStyle={{ opacity: 0.35 }}
      >
        <Text style={styles.locationText}>
          {locationInfo.city}, {locationInfo.country}
        </Text>

        <Text style={styles.timeText}>
          Mis à jour{" "}
          {lastUpdated ? `à ${lastUpdated.toLocaleTimeString()}` : `à ${new Date().toLocaleTimeString()}`}
        </Text>

        <View style={styles.tempRow}>
          <Text style={styles.mainTemp}>{Math.round(weather.temp_c)}°</Text>
          <Text style={styles.weatherIcon}>
            {/* icône simple basée sur la condition (ex: pluie/soleil) */}
            {weather.condition?.text?.toLowerCase().includes("sun") ||
            weather.condition?.text?.toLowerCase().includes("clear")
              ? "☀️"
              : weather.condition?.text?.toLowerCase().includes("cloud")
              ? "⛅"
              : weather.condition?.text?.toLowerCase().includes("rain")
              ? "🌧️"
              : "🌤️"}
          </Text>
        </View>

        <Text style={styles.conditionText}>{weather.condition.text}</Text>
        <Text style={styles.dayNightText}>
          Jour {Math.round(forecast.day.maxtemp_c)}° • Nuit {Math.round(forecast.day.mintemp_c)}°
        </Text>
      </ImageBackground>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          Météo aujourd'hui à {locationInfo.city}, {locationInfo.country}
        </Text>

        <View style={styles.feelsLikeBox}>
          <Text style={styles.label}>Température ressentie</Text>
          <Text style={styles.feelsLikeTemp}>{Math.round(weather.feelslike_c)}°</Text>
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Humidité</Text>
            <Text style={styles.infoValue}>{weather.humidity}%</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Vent</Text>
            <Text style={styles.infoValue}>{weather.wind_kph} km/h</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Pression</Text>
            <Text style={styles.infoValue}>{weather.pressure_mb} mb</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Visibilité</Text>
            <Text style={styles.infoValue}>{weather.vis_km} km</Text>
          </View>

          {/* Dew Point (ajouté) */}
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Point de rosée</Text>
            <Text style={styles.infoValue}>
              {dewPointC === "-" ? "-" : `${dewPointC}°C`}
            </Text>
          </View>

          {/* Moon Phase (ajouté) */}
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Moon Phase</Text>
            <Text style={styles.infoValue}>{moonPhase}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Indice UV</Text>
            <Text style={styles.infoValue}>{weather.uv ?? "—"}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Temp. Jour/Nuit</Text>
            <Text style={styles.infoValue}>
              {Math.round(forecast.day.maxtemp_c)}° / {Math.round(forecast.day.mintemp_c)}°
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchWeather}
          disabled={refreshing}
        >
          <Text style={styles.refreshButtonText}>
            {refreshing ? "Actualisation..." : "Actualiser"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default WeatherApp;

// -----------------------------
// 💅 Styles intégrés ici
// -----------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#7c3aed",
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  locationText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },
  timeText: {
    color: "#e0e0e0",
    marginTop: 4,
  },
  tempRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  mainTemp: {
    fontSize: 90,
    color: "#fff",
    fontWeight: "200",
  },
  weatherIcon: {
    fontSize: 48,
    marginLeft: 10,
  },
  conditionText: {
    color: "#fff",
    fontSize: 20,
    marginBottom: 8,
  },
  dayNightText: {
    color: "#e0e0e0",
    fontSize: 16,
  },
  content: {
    backgroundColor: "#fff",
    marginTop: -20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    paddingBottom: 60,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
    color: "#1e293b",
  },
  feelsLikeBox: {
    alignItems: "center",
    marginBottom: 20,
  },
  label: {
    color: "#64748b",
    fontSize: 16,
  },
  feelsLikeTemp: {
    fontSize: 40,
    fontWeight: "200",
    color: "#1e293b",
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: {
    width: "47%",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginTop: 6,
  },
  refreshButton: {
    marginTop: 20,
    alignSelf: "center",
    backgroundColor: "#8b5cf6",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 10,
    color: "#6b7280",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
});
