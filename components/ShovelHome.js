import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Image,
} from "react-native";
import AppContext from "../context/AppContext";
import axios from "axios";

const ShovelHome = ({ navigation }) => {
  const {
    dumperId,
    shovelId,
    setDumperId,
    setDumperOperatorId,
    addLoadToHistory,
    sensorData,
    shovelSocketData,
    payloadType,
    shovelOperatorId,
    dumperOperatorId,
  } = useContext(AppContext);
  const [bucketWeight, setBucketWeight] = useState(0);
  const [dumperLoadStatus, setDumperLoadStatus] = useState(0);
  const [initialLoadStatus, setInitialLoadStatus] = useState(0);
  const [isOverloadModalVisible, setOverloadModalVisible] = useState(false);
  const [isUnderloadModalVisible, setUnderloadModalVisible] = useState(false);

  const handleBucketWeightChange = () => {
    setBucketWeight(
      shovelSocketData["bucket_load"] > 0 ? shovelSocketData["bucket_load"] : 0
    );
  };

  useEffect(() => {
    handleUpdateDumperLoadStatus();
  }, [sensorData]);
  useEffect(() => {
    handleBucketWeightChange();
  }, [shovelSocketData]);

  const handleUpdateDumperLoadStatus = () => {
    setDumperLoadStatus(
      sensorData["sensor_data"] > 0 ? sensorData["sensor_data"] : 0
      // 1950
    );
  };

  const handleFinishLoading = () => {
    // Logic to handle finishing loading
    // For example, you can reset states or perform other actions

    const weightAdded = dumperLoadStatus - initialLoadStatus;

    if (dumperLoadStatus > 2000) {
      setOverloadModalVisible(true);
      return;
    } else if (dumperLoadStatus < 1800) {
      setUnderloadModalVisible(true);
      return;
    }
    handleCycleEnd();
    addLoadToHistory(
      shovelId,
      dumperId,
      weightAdded,
      payloadType,
      cycleTimes,
      cycleTimes.length,
      shovelOperatorId,
      dumperOperatorId
    );
    // Call the function whenever you want to send data
    // sendDataToServer(shovelId, dumperId, weightAdded);
    navigation.navigate("LoadingScreen");

    resetMacAddress();
    setDumperId("");
    setDumperOperatorId("");
  };

  const closeModal = () => {
    setOverloadModalVisible(false);
    setUnderloadModalVisible(false);
    // Reset states or perform other actions
  };

  const resetMacAddress = async () => {
    try {
      const apiUrl = "http://192.168.4.1/resetMacAddress";

      const response = await axios.post(apiUrl);

      //   if (response.status === 200) {
      // 	Alert.alert('Success', 'MAC address and broadcast address reset successfully');
      //   } else {
      // 	Alert.alert('Error', 'Failed to reset MAC address and broadcast address');
      //   }
    } catch (error) {
      console.error("Error:", error.message);
      Alert.alert(
        "Error",
        "An error occurred while communicating with the server"
      );
    }
  };

  ///cycle times loggging///

  // State to track whether the cycle is currently active
  const [isCycleActive, setIsCycleActive] = useState(false);
  const [cycleTimesLogged, setCycleTimesLogged] = useState(false);
  const [cycleStartTime, setCycleStartTime] = useState(null);
  const [cycleTimes, setCycleTimes] = useState([]);
  // ... (existing code)

  // Function to update cycle start time when bucket starts filling up
  const handleCycleStart = () => {
    console.log("cycle started");
    setCycleStartTime(new Date());
    setIsCycleActive(true);
  };

  // Function to update cycle end when bucket reaches back to zero
  const handleCycleEnd = () => {
    if (cycleStartTime && !cycleTimesLogged) {
      const cycleEndTime = new Date();
      const cycleTime = cycleEndTime - cycleStartTime;
      console.log(cycleTime);
      setCycleTimes((prevCycleTimes) => [...prevCycleTimes, cycleTime]);
      setCycleStartTime(null);
      setCycleTimesLogged(true);
      console.log(cycleTimes);
      setIsCycleActive(false); // Set cycle to inactive after it ends
    }
  };

  useEffect(() => {
    // Reset cycleTimesLogged when the bucket weight starts increasing
    if (bucketWeight >= 60) {
      setCycleTimesLogged(false);
    }

    // Check for the start of the cycle when bucket weight increases
    if (bucketWeight >= 60 && !isCycleActive) {
      console.log("handle cycle start");
      handleCycleStart();
    }

    // Check for the end of the cycle when bucket weight reaches back to zero
    if (bucketWeight < 60 && isCycleActive) {
      console.log("handle cycle end");
      handleCycleEnd();
    }
  }, [bucketWeight, isCycleActive]);

  ///////////////////////

  return (
    <View style={styles.container}>
      <View style={styles.orangeBox1}>
        {/* Bucket Weight Progress Bar */}
        <Text style={styles.shovelHeading}>Bucket Weight</Text>
        <Text style={styles.shovelIdText}>
          {bucketWeight ? `${Number(bucketWeight).toFixed(2)}` : 0} KG{" "}
        </Text>
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: bucketWeight ? `${(bucketWeight / 1000) * 100}%` : 0,
                backgroundColor: "blue",
              },
            ]}
          />
        </View>
        <View style={styles.scale}>
          <Text>0kg</Text>
          <Text>1000kg</Text>
        </View>
      </View>

      <View style={styles.orangeBox}>
        {/* Dumper Load Status Progress Bar */}
        <Text style={styles.shovelHeading}>Dumper Load Status</Text>
        <Text style={styles.shovelIdText}>
          {dumperLoadStatus ? `${Number(dumperLoadStatus).toFixed(2)} ` : 0} KG
        </Text>

        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: dumperLoadStatus
                  ? `${(dumperLoadStatus / 2000) * 100}%`
                  : 0,
                backgroundColor:
                  dumperLoadStatus > 1800 && dumperLoadStatus < 2000
                    ? "#44883C"
                    : "#3A488B",
              },
            ]}
          />
        </View>
        <View style={styles.scale}>
          <Text>0kg</Text>
          <Text>2000kg</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={handleFinishLoading}
        style={styles.reconnectButton}
      >
        <Text style={styles.reconnectButtonText}>Finish Loading</Text>
      </TouchableOpacity>

      {/* Overload Modal */}
      <Modal
        visible={isOverloadModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalContainer}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                {/* Image area */}
                <View style={styles.imageContainer}>
                  {/* Replace 'yourImageSource' with the actual source of your image */}
                  <Image
                    source={require("../assets/danger.png")}
                    style={styles.image}
                    resizeMode="contain"
                  />
                </View>
                {/* Overload text */}
                <Text style={styles.modalText}>Overload</Text>
                {/* OK button */}
                <TouchableOpacity
                  onPress={closeModal}
                  style={styles.modalButton}
                >
                  <Text style={styles.modalButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Underload Modal */}
      <Modal
        visible={isUnderloadModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalContainer}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                {/* Image area */}
                <View style={styles.imageContainer}>
                  {/* Replace 'yourImageSource' with the actual source of your image */}
                  <Image
                    source={require("../assets/danger.png")}
                    style={styles.image}
                    resizeMode="contain"
                  />
                </View>
                {/* Underload text */}
                <Text style={styles.modalText}>Underload</Text>
                {/* OK button */}
                <TouchableOpacity
                  onPress={closeModal}
                  style={styles.modalButton}
                >
                  <Text style={styles.modalButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
  },
  image: {
    width: 100, // Adjust as needed
    height: 100, // Adjust as needed
  },

  orangeBox1: {
    backgroundColor: "#FFF8ED",
    width: "90%",
    borderRadius: 10,
    borderColor: "#F75701",
    borderWidth: 2,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 30,
    height: "40%",
    marginBottom: 20,
  },
  orangeBox: {
    backgroundColor: "#FFF8ED",
    width: "90%",
    borderRadius: 10,
    borderColor: "#F75701",
    borderWidth: 2,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 30,
    height: "30%",
    marginBottom: 20,
  },
  scale: {
    width: "80%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  shovelHeading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#3A488B",
  },
  shovelIdText: {
    textAlign: "center",
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 10,
  },
  progressBarContainer: {
    overflow: "hidden",
    width: "80%",
    height: 40,
    backgroundColor: "#ffffff",
    marginBottom: 10,
    borderRadius: 10,
    borderColor: "#000000",
    borderWidth: 2,
  },
  progressBar: {
    zIndex: 9999,
    height: "100%",
  },

  reconnectButton: {
    justifyContent: "center",
    alignItems: "center",
    width: "80%",
    height: 50,
    backgroundColor: "#F75701",
    borderRadius: 10,
  },
  reconnectButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    alignItems: "center",
  },
  modalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalButton: {
    backgroundColor: "#3498db",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 10,
  },
  modalButtonText: {
    color: "#ffffff",
    fontSize: 16,
  },
});

export default ShovelHome;
