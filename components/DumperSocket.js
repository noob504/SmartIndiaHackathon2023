

// import React, { useEffect, useContext } from "react";
// import { View, Text } from "react-native";
// import AppContext from "../context/AppContext";
// import { WebSocketSubject } from "rxjs/webSocket";

// const esp32IpAddress = "ws://192.168.4.1/ws"; // Replace with your ESP32'

// const DumperSocket = () => {
// 	const { updateSensorData, updateLoadingState } = useContext(AppContext);

// 	useEffect(() => {
// 		const socket = new WebSocketSubject({
// 			url: esp32IpAddress,
// 			deserializer: (message) => JSON.parse(message.data), // Parse JSON data
// 		});

// 		const subscription = socket.subscribe(
			
// 			(dataFromWebSocket) => {
// 				console.log(dataFromWebSocket);
// 				if (dataFromWebSocket["connection_status"]) {
// console.log("connected!")
// updateLoadingState(dataFromWebSocket);
// 				} 
//               else if(dataFromWebSocket["dumper_id"])
//                 {
// 					console.log("sensor data");                    
// 					updateSensorData(dataFromWebSocket);
// 				}
//                 else{
//                     console.log("garbage value")
//                 }

				
// 			},
// 			(error) => {
// 				console.error("WebSocket Error:", error);
// 			},
// 			() => {
// 				console.log("WebSocket connection closed");
// 			}
// 		);

// 		return () => {
// 			subscription.unsubscribe();
// 			socket.complete(); // Close the WebSocket connection when the component is unmounted
// 		};
// 	}, []);

// 	return <View></View>;
// };

// export default DumperSocket;
