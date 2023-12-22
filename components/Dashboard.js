import React, { useState, useContext, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
} from "react-native";
import AppContext from "../context/AppContext";

const Dashboard = ({ navigation }) => {
  const { userType, updateUserType } = useContext(AppContext);

  const handleUserTypeRedirection = () => {
    if (userType === "shovel") {
      navigation.navigate("LoadingScreen");
    } else if (userType === "dumper") {
      navigation.navigate("DumperHome");
    } else {
      return;
    }
  };

  useEffect(() => {
    console.log("userType", userType);
    console.log("this is redirection function");
    handleUserTypeRedirection();
  }, [userType]);

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.dashboardTitle}>Choose</Text>
        <Text style={styles.dashboardTitle}>Operator Type</Text>
      </View>
      <View style={styles.navigationButtons}>
        <TouchableOpacity
          style={[styles.dashboardButton, styles.ButtonsStyle]}
          onPress={() => {
            updateUserType("dumper");
            navigation.navigate("DumperHome");
          }}
        >
          <Text style={styles.buttonText}>Dumper Truck</Text>
          <Image
            style={{ width: 150, height: 150 }}
            source={require("../assets/dumper.png")}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.dashboardButton, styles.ButtonsStyle]}
          onPress={() => {
            updateUserType("shovel");
            navigation.navigate("LoadingScreen");
          }}
        >
          <Text style={styles.buttonText}>Shovel Crane</Text>
          <Image
            style={{ width: 150, height: 150 }}
            source={require("../assets/crane.png")}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => {
          navigation.navigate("CentralHub");
        }}
      >
        <Text style={styles.buttonText}>Central Hub</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#ffffff",
  },
  dashboardTitle: {
    fontSize: "40px",
    textAlign: "center",
    fontWeight: "500",
  },
  navigationButtons: {
    flexDirection: "column",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
  },
  dashboardButton: {
    marginBottom: "20px",
    borderWidth: 2,
    borderColor: "#F75701",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FFF8ED",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    width: "100%",
    height: "50%",
    justifyContent: "center",
    alignItems: "center", // Adjusted width to fit better on smaller screens
  },
  buttonText: {
    fontSize: "20px",
    color: "#000000",
    textAlign: "center",
    fontWeight: "bold",
  },
  imageStyle: {
    width: "80%", // Adjusted width for better display on smaller screens
    height: 150, // Adjusted height for better display on smaller screens
    marginBottom: 20,
  },
});

export default Dashboard;
