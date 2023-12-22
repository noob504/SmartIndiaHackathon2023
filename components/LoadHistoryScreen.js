// LoadHistoryScreen.js
import React, { useContext } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView } from "react-native";
import AppContext from "../context/AppContext";

const LoadHistoryScreen = () => {
  const { loadHistory } = useContext(AppContext);
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are zero-based
    const year = date.getFullYear();

    return `${hours}:${minutes} ${day}/${month}/${year}`;
  };
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Load History</Text>

      <View style={styles.tableHeader}>
        <Text style={styles.columnHeader}>Shovel ID</Text>
        <Text style={styles.columnHeader}>Dumper ID</Text>
        <Text style={styles.columnHeader}>Load Added</Text>
        <Text style={styles.columnHeader}>Time</Text>
      </View>
      <FlatList
        data={loadHistory}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.tableRow}>
            <Text style={styles.tableData}>{item.shovelId}</Text>
            <Text style={styles.tableData}>{item.dumperId}</Text>
            <Text style={styles.tableData}>{item.loadAdded * 5000}</Text>
            <Text style={styles.tableData}>
              {item.timestamp ? formatTimestamp(item.timestamp) : "none"}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingVertical: 10,
  },
  columnHeader: {
    flex: 1,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 8,
  },
  tableData: {
    flex: 1,
    textAlign: "center", // Add this if you want to center the text in each cell
  },
  borderRight: {
    borderRightWidth: 1,
    borderRightColor: "#ccc",
  },
});

export default LoadHistoryScreen;
