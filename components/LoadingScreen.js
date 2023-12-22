// LoadingScreen.js
import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Button,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Picker,
} from "react-native";
import AppContext from "../context/AppContext";
import SensorComponent from "./SensorComponent";
const LoadingScreen = ({ navigation }) => {
  const {
    shovelId,
    dumperId,
    shovelOperatorId,
    dumperOperatorId,
    updateDumperId,
    updateShovelId,
    updateShovelOperatorId,
    payloadType,
    updatePayloadType,
  } = useContext(AppContext);
  const [inputShovelId, setInputShovelId] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [inputShovelOperatorId, setInputShovelOperatorId] = useState("");
  const handleSetOption = () => {
    // Add your logic for handling the selected option
    console.log("Selected option:", selectedOption);
    updatePayloadType(selectedOption);
  };
  const handleStartLoading = () => {
    console.log("shovel if");
    console.log(shovelId);
    if (shovelId === "") {
      return alert("Shovel Id not found!");
    } else {
      navigation.navigate("ShovelHome");
    }
  };
  const handleSetShovelId = () => {
    updateShovelId(inputShovelId);
  };

  const handleSeeLoadingHistory = () => {
    navigation.navigate("LoadHistoryScreen");
  };

  const handleSetShovelOperatorId = () => {
    console.log(inputShovelOperatorId);
    updateShovelOperatorId(inputShovelOperatorId);
  };

  return (
    <View style={styles.container}>
      <SensorComponent />
      <View style={styles.orangeBox}>
        <Text style={styles.shovelHeading}>Shovel Id</Text>
        <Text style={styles.shovelIdText}>
          {shovelId ? shovelId : "Enter shovel ID"}
        </Text>
        <Text>{shovelOperatorId ? shovelOperatorId : ""}</Text>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Shovel ID"
            onChangeText={setInputShovelId}
            value={inputShovelId}
          />

          {/* Button to Set Shovel ID */}
          <TouchableOpacity
            style={[styles.updateButton]}
            onPress={handleSetShovelId}
          >
            <Text style={styles.buttonText}>Update</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Shovel Operator ID"
            onChangeText={setInputShovelOperatorId}
            value={inputShovelOperatorId}
          />

          {/* Button to Set Shovel ID */}
          <TouchableOpacity
            style={[styles.updateButton]}
            onPress={handleSetShovelOperatorId}
          >
            <Text style={styles.buttonText}>Update</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputBoxOption}>
          {/* Dropdown for Options */}
          <Picker
            selectedValue={payloadType ? payloadType : selectedOption}
            style={styles.input}
            onValueChange={(itemValue, itemIndex) => {
              setSelectedOption(itemValue);
            }}
          >
            <Picker.Item label="OB" value="OB" />
            <Picker.Item label="Coal" value="Coal" />
            <Picker.Item label="Parting" value="Parting" />
          </Picker>

          {/* Button to Set Option */}
          <TouchableOpacity
            style={[styles.buttonTextOption]}
            onPress={handleSetOption}
          >
            <Text style={styles.buttonText}>Set</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.orangeBox}>
        <Text style={styles.shovelHeading}>Dumper Id</Text>
        <Text style={styles.shovelIdText}>
          {dumperId ? dumperId : "Dumper Not Connected"}
        </Text>
        <Text>{dumperOperatorId ? dumperOperatorId : ""}</Text>
        {/* <TouchableOpacity style={styles.reconnectButton}>
          <Text style={styles.reconnectButtonText}>Reconnect</Text>
        </TouchableOpacity> */}
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.reconnectButton]}
          onPress={handleStartLoading}
        >
          <Text style={styles.reconnectButtonText}>Start Loading</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.reconnectButton]}
          onPress={handleSeeLoadingHistory}
        >
          <Text style={styles.reconnectButtonText}>See Loading History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  orangeBox: {
    backgroundColor: "#FFF8ED",
    width: "90%",
    borderRadius: "10px",
    borderColor: "#F75701",
    borderWidth: "2px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: "30px",
    paddingBottom: "30px",
    height: "36%",
    marginBottom: "20px",
  },
  shovelHeading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: "10px",
    color: "#3A488B",
  },
  shovelIdText: {
    textAlign: "center",
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: "10px",
  },
  inputBox: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
  },
  inputBoxOption: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
  },

  buttonContainer: {
    flexDirection: "column",
    justifyContent: "space-around",
    alignItems: "center",
    width: "80%",
    alignItems: "center",
    height: "160px",
  },
  reconnectButton: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "80%",
    height: "50px",
    backgroundColor: "#F75701",
    borderRadius: "10px",
  },
  reconnectButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: "24px",
    fontWeight: "bold",
  },

  input: {
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "center",
    height: 40,
    borderRadius: 5,
    borderColor: "gray",
    borderWidth: 1,
    marginBottom: 20,
    padding: 10,
    width: "65%",
    backgroundColor: "#ffffff",
  },

  updateButton: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F75701",
    borderRadius: 5,
    marginBottom: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: "gray",
    height: 40,
    width: "30%",
    marginTop: "0 !important",
  },
  buttonText: {
    color: "#ffffff",
    textAlign: "center",
  },
  buttonTextOption: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F75701",
    borderRadius: 5,
    marginBottom: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: "gray",
    height: 40,
    width: "30%",
    marginTop: "0 !important",
  },
});

export default LoadingScreen;
