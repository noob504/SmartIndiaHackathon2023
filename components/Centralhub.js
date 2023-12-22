import { Text, StyleSheet, View } from "react-native";
import React, { Component, useContext, useEffect } from "react";
import AppContext from "../context/AppContext";
import { saveAs } from "file-saver";
import { WebSocketSubject } from "rxjs/webSocket";
import { Button } from "react-native-web";
import ReactTableComponent from "../util/Table";

const esp32IpAddress = "ws://192.168.4.1/ws"; // Replace with your ESP32'

const Centralhub = ({ navigation }) => {
  const { data, addToData } = useContext(AppContext);

  useEffect(() => {
    const socket = new WebSocketSubject({
      url: esp32IpAddress,
      deserializer: (message) => JSON.parse(message.data), // Parse JSON data
    });

    const subscription = socket.subscribe(
      (dataFromWebSocket) => {
        console.log(dataFromWebSocket);
        if (dataFromWebSocket["dumper_id"]) {
          addToData(dataFromWebSocket);
        } else {
          console.log("faaltu data");
        }
      },
      (error) => {
        console.error("WebSocket Error:", error);
      },
      () => {
        console.log("WebSocket connection closed");
      }
    );

    return () => {
      subscription.unsubscribe();
      socket.complete(); // Close the WebSocket connection when the component is unmounted
    };
  }, []);
  const generateCSV = () => {
    const csvContent = data
      .map((item) => Object.values(item).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    saveAs(blob, "data.csv");
  };

  return (
    <View>
      <>
        <Button onClick={generateCSV}>Generate CSV</Button>
        <ReactTableComponent data={data} />
      </>
    </View>
  );
};

const styles = StyleSheet.create({});
export default Centralhub;
