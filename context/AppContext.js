import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { timestamp } from "rxjs";
const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [dumperId, setDumperId] = useState("");
  const [shovelId, setShovelId] = useState("");
  const [shovelOperatorId, setShovelOperatorId] = useState("");
  const [dumperOperatorId, setDumperOperatorId] = useState("");
  const [payloadType, setPayloadType] = useState("");
  const [loadHistory, setLoadHistory] = useState([]);
  const [sensorData, setSensorData] = useState(0);
  const [userType, setUserType] = useState("");
  const [shovelSocketData, setShovelSocketData] = useState({});
  const [loadingStatus, setLoadingStatus] = useState({
    connection_status: "inactive",
  });
  const [data, setData] = useState([]);

  const addToData = (dataItem) => {
    setData(...data, dataItem);
  };
  const updateLoadingState = (socketData) => {
    console.log("socket data for connection info==>", socketData);
    if (socketData != null) {
      setLoadingStatus(socketData);
    }
  };
  const updatePayloadType = (input) => {
    setPayloadType(input);
  };

  const updateSensorData = (sensorData) => {
    if (sensorData != null) {
      console.log("setting sensor data");
      setDumperId(sensorData["dumper_id"]);
      setSensorData(sensorData);
    }
  };
  const updateShovelData = (shovelData) => {
    console.log("setting shovel socket data");
    setShovelSocketData(shovelData);
  };
  const updateUserType = (userType) => {
    console.log("user type setting now");
    setUserType(userType);
  };

  const addLoadToHistory = (
    shovelId,
    dumperId,
    loadAdded,
    payloadType,
    cycleTimes,
    cycleCount,
    shovelOperatorId,
    dumperOperatorId
  ) => {
    const timestamp = new Date().toISOString();
    const gps_coordinates_x = 22.17752;
    const gps_coordinates_y = 78.17124;

    const newLoad = {
      shovelId,
      dumperId,
      loadAdded,
      payloadType,
      cycleTimes,
      cycleCount,
      shovelOperatorId,
      dumperOperatorId,
      gps_coordinates_x,
      gps_coordinates_y,
      timestamp,
    };

    setLoadHistory([...loadHistory, newLoad]);
    sendDataToServer(
      shovelId,
      dumperId,
      loadAdded,
      payloadType,
      cycleTimes,
      cycleCount,
      shovelOperatorId,
      dumperOperatorId,
      gps_coordinates_x,
      gps_coordinates_y,
      timestamp
    );
  };

  //   const sendDataToServer = async (
  //     shovelId,
  //     dumperId,
  //     loadAdded,
  //     payloadType,
  //     cycleTimes,
  //     cycleCount,
  //     shovelOperatorId,
  //     dumperOperatorId,
  //     gps_coordinates_x,
  //     gps_coordinates_y
  //   ) => {
  //     const url = "http://192.168.4.1/sendData";

  //     try {
  //       const response = await axios.post(
  //         url,
  //         {
  //           shovel_id: shovelId,
  //           dumper_id: dumperId,
  //           load_added: loadAdded,
  //           payload_type: payloadType,
  //           cycle_times: cycleTimes,
  //           cycle_count: cycleCount,
  //           shovel_operator_id: shovelOperatorId,
  //           dumper_operator_id: dumperOperatorId,
  //           gps_coordinates_x: gps_coordinates_x,
  //           gps_coordinates_y: gps_coordinates_y,
  //         },
  //         {
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //         }
  //       );

  //       console.log("Response:", response.data);
  //       // Handle the response as needed
  //     } catch (error) {
  //       console.error("Error:", error);
  //       // Handle errors here
  //     }
  //   };

  const sendDataToServer = async (
    shovelId,
    dumperId,
    loadAdded,
    payloadType,
    cycleTimes,
    cycleCount,
    shovelOperatorId,
    dumperOperatorId,
    gps_coordinates_x,
    gps_coordinates_y,
    timestamp
  ) => {
    const url = "http://192.168.4.1/sendData";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shovel_id: shovelId,
          dumper_id: dumperId,
          load_added: loadAdded,
          payload_type: payloadType,
          cycle_times: cycleTimes,
          cycle_count: cycleCount,
          shovel_operator_id: shovelOperatorId,
          dumper_operator_id: dumperOperatorId,
          gps_coordinates_x: gps_coordinates_x,
          gps_coordinates_y: gps_coordinates_y,
          timestamp: timestamp,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const responseData = await response.json();
      console.log("Response:", responseData);
      // Handle the response as needed
    } catch (error) {
      console.error("Error:", error.message);
      // Handle errors here
    }
  };

  const updateShovelId = (inputShovelId) => {
    setShovelId(inputShovelId);
  };

  const updateShovelOperatorId = (inputShovelOperatorId) => {
    setShovelOperatorId(inputShovelOperatorId);
  };

  const loadShovelIdFromStorage = async () => {
    try {
      const storedShovelId = await AsyncStorage.getItem("shovelId");
      if (storedShovelId) {
        setShovelId(storedShovelId);
      }
    } catch (error) {
      console.error("Error loading shovel id:", error);
    }
  };
  const loadPayloadFromStorage = async () => {
    try {
      const storedPayloadType = await AsyncStorage.getItem("payloadType");
      if (storedPayloadType) {
        setPayloadType(storedPayloadType);
      }
    } catch (error) {
      console.error("Error loading payload type", error);
    }
  };
  const loadUserTypeFromStorage = async () => {
    try {
      console.log("laoding user type from storage, user type: ", userType);
      const storedUserType = await AsyncStorage.getItem("userType");
      if (storedUserType) {
        setUserType(storedUserType);
      }
    } catch (error) {
      console.error("Error loading user type", error);
    }
  };
  const loadLoadHistoryFromStorage = async () => {
    try {
      const storedLoadHistory = await AsyncStorage.getItem("loadHistory");
      console.log(storedLoadHistory);
      if (storedLoadHistory !== null) {
        setLoadHistory(JSON.parse(storedLoadHistory));
      } else {
        console.log("no history here!");
      }
    } catch (error) {
      console.error("Error loading load history:", error);
    }
  };

  const loadShovelOperatorIdFromStorage = async () => {
    try {
      const storedShovelOperatorId = await AsyncStorage.getItem(
        "shovelOperatorId"
      );
      if (storedShovelOperatorId) {
        setShovelOperatorId(storedShovelOperatorId);
      }
    } catch (error) {
      console.error("Error loading shovel operator id:", error);
    }
  };

  useEffect(() => {
    loadUserTypeFromStorage();
    console.log(userType);
  }, []);

  useEffect(() => {
    loadLoadHistoryFromStorage();
    console.log(AsyncStorage.getItem("loadHistory"));
  }, []);

  useEffect(() => {
    loadShovelIdFromStorage();
    console.log(shovelId);
  }, []);

  useEffect(() => {
    loadShovelOperatorIdFromStorage();
    console.log(shovelOperatorId);
  }, []);

  useEffect(() => {
    loadPayloadFromStorage();
    console.log(payloadType);
  }, []);

  //

  useEffect(() => {
    console.log("user type changed");
    console.log(userType);
    // Save User Type to AsyncStorage whenever it changes
    const saveUserType = async () => {
      try {
        console.log("setting user id and saving in storage");
        await AsyncStorage.setItem("userType", userType);
      } catch (error) {
        console.error("Error saving user type:", error);
      }
    };
    saveUserType();
  }, [userType]);

  useEffect(() => {
    // Save load history to AsyncStorage whenever it changes
    const saveLoadHistory = async () => {
      try {
        await AsyncStorage.setItem("loadHistory", JSON.stringify(loadHistory));
      } catch (error) {
        console.error("Error saving load history:", error);
      }
    };
    saveLoadHistory();
  }, [loadHistory]);

  useEffect(() => {
    // Save the shovel ID to AsyncStorage whenever it changes
    const saveShovelId = async () => {
      try {
        await AsyncStorage.setItem("shovelId", shovelId);
      } catch (error) {
        console.error("Error saving shovel id:", error);
      }
    };
    saveShovelId();
  }, [shovelId]);

  useEffect(() => {
    // Save the shovel ID to AsyncStorage whenever it changes
    const savePayloadType = async () => {
      try {
        await AsyncStorage.setItem("payloadType", payloadType);
      } catch (error) {
        console.error("Error saving payload type:", error);
      }
    };
    savePayloadType();
  }, [payloadType]);
  useEffect(() => {
    // Save the shovel operator ID to AsyncStorage whenever it changes
    const saveShovelOperatorId = async () => {
      try {
        await AsyncStorage.setItem("shovelOperatorId", shovelOperatorId);
      } catch (error) {
        console.error("Error saving shovel operator id:", error);
      }
    };
    saveShovelOperatorId();
  }, [shovelOperatorId]);

  const updateDumperId = (newDumperId) => {
    setDumperId(newDumperId);
  };

  return (
    <AppContext.Provider
      value={{
        dumperId,
        updateDumperId,
        shovelId,
        loadHistory,
        addLoadToHistory,
        updateShovelId,
        updateSensorData,
        sensorData,
        shovelSocketData,
        updateShovelData,
        setDumperId,
        userType,
        updateUserType,
        loadingStatus,
        updateLoadingState,
        payloadType,
        updatePayloadType,
        shovelOperatorId,
        updateShovelOperatorId,
        dumperOperatorId,
        setDumperOperatorId,
        data,
        addToData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
