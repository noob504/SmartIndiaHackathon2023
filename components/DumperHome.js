import React, { useContext, useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";
import AppContext from "../context/AppContext";
import { WebSocketSubject } from "rxjs/webSocket";

const esp32IpAddress = "ws://192.168.4.1/ws"; // Replace with your ESP32'

const DumperHome = () => {
	const { updateSensorData, updateLoadingState, sensorData, loadingStatus } =
		useContext(AppContext);
	const [dumperLoadStatus, setDumperLoadStatus] = useState(0);
	useEffect(() => {
		const socket = new WebSocketSubject({
			url: esp32IpAddress,
			deserializer: (message) => JSON.parse(message.data), // Parse JSON data
		});

		const subscription = socket.subscribe(
			(dataFromWebSocket) => {
				// console.log(dataFromWebSocket);
				if (dataFromWebSocket["connection_status"]) {
					updateLoadingState(dataFromWebSocket);
				} else if (dataFromWebSocket["dumper_id"]) {
					console.log("sensor data");
					updateSensorData(dataFromWebSocket);
				} else {
					console.log("garbage value");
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
			socket.complete(); // Close theWebSocket connection when the component is unmounted
		};
	}, []);

	useEffect(() => {
		handleUpdateDumperLoadStatus();
	}, [sensorData]);
	const handleUpdateDumperLoadStatus = () => {
		setDumperLoadStatus(sensorData["sensor_data"]>0?sensorData["sensor_data"]:0);
	};

	return (
		<View style={styles.container}>
			<View style={styles.orangeBox}>
				<Text style={styles.shovelHeading}>Loading Status</Text>
				<Text style={styles.shovelIdText}>
					{loadingStatus["connection_status"]}
				</Text>
				<View
					style={{
						display: "flex",
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<View
						style={[
							styles.circle,
							{
								backgroundColor:
									loadingStatus["connection_status"] == "active"
										? "red"
										: "green",
							},
						]}
					/>
					<View
						style={[
							styles.circle,
							{
								backgroundColor:
									loadingStatus["connection_status"] == "active"
										? "red"
										: "green",
							},
						]}
					/>
					<View
						style={[
							styles.circle,
							{
								backgroundColor:
									loadingStatus["connection_status"] == "active"
										? "red"
										: "green",
							},
						]}
					/>
				</View>
				<Text style={styles.shovelHeading}>
					{loadingStatus["connection_status"] == "active"
						? "Loading in Progress"
						: "Loading not in progress"}
				</Text>
			</View>

			<View style={styles.orangeBox}>
				<Text style={styles.shovelHeading}>Dumper Load Status</Text>
				<Text style={styles.shovelIdText}>
					{dumperLoadStatus ? `${Number(dumperLoadStatus).toFixed(2)}` : 0} KG
				</Text>
				<View style={styles.progressBarContainer}>
					<View
						style={[
							styles.progressBar,
							{ width: dumperLoadStatus ? `${(dumperLoadStatus /2000)* 100}%` : 0 },
						]}
					/>
				</View>
				<View style={styles.scale}>
					<Text>0kg</Text>
					<Text>2000kg</Text>
				</View>
			</View>
		</View>
	);
};
const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 16,
		backgroundColor: "white",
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
		height: "30%",
		marginBottom: "20px",
	},
	scale: {
		width: "80%",
		display: "flex",
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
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
	title: {
		fontSize: 20,
		marginBottom: 16,
	},
	statusContainer: {
		flexDirection: "cloumn",
	},
	circle: {
		width: 50,
		height: 50,
		borderRadius: 25,
		margin: 10,
	},
	progressBar: {
		marginBottom: 10,
	},
	progressBarContainer: {
		overflow: "hidden",
		width: "80%",
		height: 40,
		backgroundColor: "#ffffff", // Background color for the progress bar container
		marginBottom: 10,
		borderRadius: "10px",
		borderColor: "#000000",
		borderWidth: "2px",
	},
	progressBar: {
		height: "100%",
		backgroundColor: "#3A488B", // Color for the progress bar
	},
});
export default DumperHome;
